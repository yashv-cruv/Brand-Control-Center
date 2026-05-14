import dayjs from 'dayjs';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Button from '@components/bootstrap/Button';
import Avatar from '@components/Avatar';
import PlaceholderImg from '@assets/images/user-placeholder.png';
import { onImageError } from '@common/function/onImageError';
import { AudioPlayer } from '@components/AudioPlayer';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import Spinner from '@components/bootstrap/Spinner';
import GuidelinesViolationList from './GuidelinesViolationList';
import PostDeleteModal from '../PostDeleteModal';
import { TAI, TComment, TTab, TUser, TViolation } from '../type';
import { AccordionHeader, AIComments, UserComments } from './Reports';
import ExpandableText from '../../ExpandableText';
import { extractFeedbackIds, getFeedbackIds } from '../functions';

interface CommentReportsProps {
	activeTab: string;
	onTabClick: (tabId: string) => void;
	reportedComments: any[];
	COMMENT_TABS: { title: string; id: string }[];
	onResponse: () => void;
	onResponseComment: () => void;
	onSelectedIds: (ids: any[]) => void;
	reportedCommentsLoading: boolean;
	setCommentPaginationConfig: (arg: any) => void;
	hasMore: boolean;
	permissionStatuses: {
		commentApprove: boolean;
		commentDelete: boolean;
	};
}

const CommentReports: React.FC<CommentReportsProps> = ({
	activeTab,
	onTabClick,
	reportedComments,
	COMMENT_TABS,
	onResponse,
	onResponseComment,
	onSelectedIds,
	reportedCommentsLoading,
	setCommentPaginationConfig,
	hasMore,
	permissionStatuses,
}) => {
	const selectAllRef = useRef<HTMLInputElement>(null);
	const [accordionStates, setAccordionStates] = useState<Record<number, boolean>>({});
	const [isExpanded, setIsExpanded] = React.useState<number | null>(null);
	const [selectedComments, setSelectedComments] = useState<number[]>([]);
	const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

	useEffect(() => {
		const initialState = reportedComments.reduce((acc, comment) => {
			acc[comment.comment_id] = true;
			return acc;
		}, {});
		setAccordionStates(initialState);
	}, [reportedComments]);

	const toggleAccordion = (commentId: number) => {
		setAccordionStates((prevStates) => ({
			...prevStates,
			[commentId]: !prevStates[commentId],
		}));
	};

	// Handle individual checkbox selection
	const handleCheckboxChange = (commentId: number) => {
		setSelectedComments((prevSelected) =>
			prevSelected.includes(commentId)
				? prevSelected.filter((id) => id !== commentId)
				: [...prevSelected, commentId],
		);
	};

	// Handle select all logic
	const handleSelectAll = () => {
		if (selectedComments.length === reportedComments.length) {
			setSelectedComments([]); // Deselect all
		} else {
			setSelectedComments(reportedComments.map((comment) => comment.comment_id)); // Select all
		}
	};

	// Set indeterminate state
	useEffect(() => {
		if (selectAllRef.current) {
			selectAllRef.current.indeterminate =
				selectedComments.length > 0 && selectedComments.length < reportedComments.length;
		}
	}, [selectedComments, reportedComments]);

	// Function to get selected IDs for a comment
	const getSelectedIds = (comment_id: number) => {
		const comment = reportedComments.find((c) => c.comment_id === comment_id);
		if (!comment) return [];
		const aiIds = comment.feedback.ai?.map((item: TAI) => item.id) || [];
		const userIds = comment.feedback.users?.map((item: TUser) => item.id) || [];
		return [...aiIds, ...userIds];
	};

	// Filtered comments based on selected checkboxes
	const filteredComments = reportedComments.filter((comment) =>
		selectedComments.includes(comment.comment_id),
	);

	const [selectedIds, setSelectedIds] = useState<string[]>([]);

	// handle multi selected comment and filter ids
	const handleAllIds = (type: string) => {
		const { aiIds, userIds } = extractFeedbackIds(filteredComments);
		const mergedIds = [...aiIds, ...userIds].map(String);
		if (type === 'delete') {
			setSelectedIds(mergedIds);
		} else if (type === 'approve') {
			onSelectedIds(mergedIds);
		}
	};

	// handle single selected comment and filter id
	const handleSingleIds = (comment: TComment, type: string) => {
		const { aiIds, userIds } = getFeedbackIds(reportedComments, comment.comment_id);
		const mergedIds = [...aiIds, ...userIds].map(String);
		if (type === 'delete') {
			setSelectedIds(mergedIds);
			setIsModalOpen(true);
		} else if (type === 'approve') {
			onSelectedIds(mergedIds);
		}
	};

	// handle audio play and pause
	const [playingId, setPlayingId] = useState<string | null>(null);
	const handlePlay = (id: string) => {
		setPlayingId((prevId) => (prevId === id ? null : id));
	};

	// handle pagination
	const observer = useRef<IntersectionObserver | null>(null);
	const lastReportElementRef = useCallback(
		(node: HTMLLIElement) => {
			if (reportedCommentsLoading) return;
			if (observer.current) observer.current.disconnect();
			observer.current = new IntersectionObserver((entries) => {
				if (entries[0].isIntersecting && hasMore) {
					setCommentPaginationConfig((prevState: any) => ({
						...prevState,
						pageNo: prevState.pageNo + 1,
					}));
				}
			});
			if (node) observer.current.observe(node);
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[reportedCommentsLoading, hasMore],
	);

	return (
		<>
			<PostDeleteModal
				isOpen={isModalOpen}
				setIsOpen={setIsModalOpen}
				onSuccess={() => {
					setIsModalOpen(false);
					onResponse();
				}}
				onSuccessComment={() => {
					onResponseComment();
				}}
				postId={selectedIds}
				type='comment'
			/>
			<div className='d-flex gap-2 mb-2 position-sticky top-0 bg-white pb-2 z-1'>
				{COMMENT_TABS.filter((tab: TTab) => tab.count && tab.count > 0).map((tab) => (
					<Button
						isDisable={tab.id === 'video'}
						key={tab.id}
						className={`fw-medium white-space-nowrap ${
							activeTab === tab.id
								? 'active text-white bg-primary'
								: 'bg-primary-subtle text-primary'
						}`}
						style={{
							border: tab.id === 'video' ? 'none' : undefined,
						}}
						onClick={() => onTabClick(tab.id)}>
						{tab.title}
					</Button>
				))}
			</div>

			{reportedCommentsLoading ? (
				<div className='d-flex align-items-center d-flex justify-content-center h-100'>
					<Spinner color='primary' />
				</div>
			) : (
				<>
					{reportedComments.length > 1 && (
						<div className='align-items-center d-flex justify-content-between mb-3'>
							<div className='align-items-center d-flex'>
								<input
									type='checkbox'
									ref={selectAllRef}
									checked={
										selectedComments.length === reportedComments.length &&
										reportedComments.length > 0
									}
									onChange={handleSelectAll}
									className='w-15px h-15px margin-left-10'
								/>
								<label htmlFor='select-all'>
									Select all{' '}
									{filteredComments.length > 0 && `(${filteredComments.length})`}
								</label>
							</div>
							<div className='d-flex gap-2'>
								<Button
									icon='Check'
									color='primary'
									isLight
									isDisable={
										permissionStatuses.commentApprove ||
										selectedComments.length === 0
									}
									onClick={() => handleAllIds('approve')}
								/>
								<Button
									icon='Delete'
									color='danger'
									isLight
									isDisable={
										permissionStatuses.commentDelete ||
										selectedComments.length === 0
									}
									onClick={() => {
										handleAllIds('delete');
										setIsModalOpen(true);
									}}
								/>
							</div>
						</div>
					)}
					<div className='report-body'>
						{reportedComments.map((comment, index) => (
							<div
								// @ts-ignore
								ref={
									reportedComments.length === index + 1
										? lastReportElementRef
										: undefined
								}
								key={comment.comment_id}
								className='border-radius-12 p-4 margin-bottom-15 border'>
								<div className='d-flex gap-2 justify-content-between mb-3'>
									<div className='d-flex gap-2'>
										<div className='d-flex'>
											<input
												type='checkbox'
												checked={selectedComments.includes(
													comment.comment_id,
												)}
												onChange={() => {
													handleCheckboxChange(comment.comment_id);
													getSelectedIds(comment.comment_id);
												}}
												className='w-15px h-15px margin-left-10 margin-top-5'
											/>
											<Avatar
												src={validateAvatar(
													comment.sender_is_avatar,
													comment.sender_profile_image,
												)}
												size={32}
												placeholder={PlaceholderImg}
												onError={(e) => onImageError(e, 'user')}
											/>
										</div>
										<div>
											<p className='text-gray-600 fw-medium small mb-0'>
												@{comment.sender_nickname} &#8226;{' '}
												{dayjs(comment.created_at).format(
													'MMM D, YYYY, hh:mm A',
												) ?? '-'}
											</p>

											{activeTab === 'text' ? (
												<p className='text-gray-900 small fw-medium text-overflow-clamp-2 mb-0'>
													{comment.comment_text}
												</p>
											) : (
												<>
													<div className='my-2'>
														<AudioPlayer
															comment={null}
															key={comment.comment_id}
															url={comment?.s3_key}
															audioId={comment.comment_id}
															onPlay={handlePlay}
															isPlaying={
																playingId === comment.comment_id
															}
														/>
													</div>
													<div className='text-gray-900 small fw-medium mb-0'>
														<span className='text-gray-600'>
															Flagged Transcript:{' '}
														</span>
														<ExpandableText
															text={
																comment.feedback.ai?.[0]
																	?.feedback?.[0]?.content
																	?.result?.[0]?.source?.[0]
																	?.details?.[0]?.violations?.[0]
																	.text
															}
															buttonText={{
																collapse: 'more',
																expand: 'less',
															}}
															className='audio-report'
														/>
													</div>
												</>
											)}
										</div>
									</div>
									<div className='d-flex gap-2'>
										<Button
											icon='Check'
											color='primary'
											isLight
											isDisable={permissionStatuses.commentApprove}
											onClick={() => {
												handleSingleIds(comment, 'approve');
											}}
										/>
										<Button
											icon='Delete'
											color='danger'
											isLight
											isDisable={permissionStatuses.commentDelete}
											onClick={() => {
												handleSingleIds(comment, 'delete');
												setIsModalOpen(true);
											}}
										/>
									</div>
								</div>

								<div className='border-radius-12 bg-gray-100 padding-top-12px padding-left-12 padding-right-12'>
									{/* Report accordion header */}
									<AccordionHeader
										summary={comment.summary_text}
										isOpen={accordionStates[comment.comment_id] ?? false}
										onToggle={() => toggleAccordion(comment.comment_id)}
									/>
									{accordionStates[comment.comment_id] && (
										<div>
											{/* AI comment list */}
											<AIComments comment={comment} />
											{/* user comment list */}
											<UserComments users={comment.feedback.users} />
										</div>
									)}
								</div>

								{comment.feedback.ai?.[0]?.feedback?.[0]?.content?.result?.[0]?.source?.[0]?.details?.[0]?.violations.some(
									(violation: TViolation) =>
										Array.isArray(violation)
											? violation.some(
													(v) =>
														v.guideline_title &&
														v.guideline_description,
											  )
											: violation.guideline_title &&
											  violation.guideline_description,
								) && (
									<GuidelinesViolationList
										violationType={
											comment.feedback.ai?.[0]?.feedback?.[0]?.content
												?.result?.[0]?.type
										}
										violations={
											comment.feedback.ai?.[0]?.feedback?.[0]?.content
												?.result?.[0]?.source?.[0]?.details?.[0]?.violations
										}
										isExpanded={isExpanded === index}
										setIsExpanded={() => {
											setIsExpanded(isExpanded === index ? null : index);
										}}
									/>
								)}
							</div>
						))}
					</div>
				</>
			)}
		</>
	);
};

export default CommentReports;
