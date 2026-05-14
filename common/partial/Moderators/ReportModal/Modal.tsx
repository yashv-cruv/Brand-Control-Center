import React, { FC, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import dayjs from 'dayjs';
import classNames from 'classnames';
import Modal from '@components/bootstrap/CustomModal';
import Button from '@components/bootstrap/Button';
import { CustomModalBody } from '@components/bootstrap/CustomModal';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
} from '@components/bootstrap/Card';
import { Close } from '@components/icon/material-icons';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';
import { reportedContentsActionAPI } from '@lib/api/moderation';
import showNotification from '@components/extras/showNotification';
import { CustomThumbDown, CustomThumbUp } from '@components/icon/svg-icons';
import VIdeoPlayer from './VideoPlayer';
import PostDeleteModal from '../PostDeleteModal';
import AIFlagged from './AIFlagged';
import UserFlagged from './UserFlagged';
import VideoDetails from './VideoDetails';
import CommentReports from './CommentReports';
import { TTab } from '../type';

interface IDeactivateProps {
	postId?: string[];
	videoDetails?: any;
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	isVIdeoModalLoader: boolean;
	paginationConfig: any;
	setPaginationConfig: (arg: any) => void;
	onResponse: () => void;
	onResponseComment: () => void;
	videoDetailsData?: any;
	onReportsTabs: (tabId: string) => void;
	onSetCommentTab: (tabId: string) => void;
	setCommentPaginationConfig: (arg: any) => void;
	reportedComments: any;
	reportedCommentsLoading: boolean;
	hasMore: boolean;
	reportsTabs: string;
	commentTabs: string;
	REPORTS_TABS: { title: string; id: string }[];
	COMMENT_TABS: { title: string; id: string }[];
	permissionStatuses: {
		videoPost: boolean;
		videoDelete: boolean;
		commentApprove: boolean;
		commentDelete: boolean;
	};
}

const VIdeoModal: FC<IDeactivateProps> = ({
	postId,
	videoDetails,
	isOpen,
	setIsOpen,
	isVIdeoModalLoader,
	paginationConfig,
	setPaginationConfig,
	onResponse,
	onResponseComment,
	videoDetailsData,
	onReportsTabs,
	onSetCommentTab,
	setCommentPaginationConfig,
	reportedComments,
	reportedCommentsLoading,
	hasMore,
	reportsTabs,
	commentTabs,
	REPORTS_TABS,
	COMMENT_TABS,
	permissionStatuses,
}) => {
	const [sizeBox, setSizeBox] = useState<{ height: number; width: number } | null>(null);
	const [currentAdIndex, setCurrentAdIndex] = useState<number | null>(null);
	const [duration, setDuration] = useState<any>(null);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const adSlots =
		videoDetails?.feedback?.ai?.[0]?.feedback?.[0]?.content?.result?.[0]?.source?.[0]?.details;
	const sentiment =
		videoDetails?.feedback?.ai?.[0]?.feedback?.[0]?.content?.result?.[0]?.sentiment;
	const videoSentiment =
		// eslint-disable-next-line no-nested-ternary
		sentiment === 1 ? true : sentiment === 0 || sentiment === undefined ? null : false;
	const violationType =
		videoDetails?.feedback?.ai?.[0]?.feedback?.[0]?.content?.result?.[0]?.type ?? '';

	const USER_FLAGGED = videoDetails?.feedback?.users;

	useEffect(() => {
		const windowHeight = window.innerHeight;
		const playerHeight = windowHeight * 0.9;
		const playerWidth = playerHeight * (9 / 16);
		setSizeBox({ height: playerHeight, width: playerWidth * 2.3 });
	}, []);

	useEffect(() => {
		const getVideoDuration = async (url: string) => {
			return new Promise((resolve, reject) => {
				const video = document.createElement('video');

				video.preload = 'metadata';
				video.src = url;

				video.onloadedmetadata = () => {
					resolve(video.duration); // Duration in seconds
				};

				video.onerror = () => {
					reject(new Error('Failed to load video metadata.'));
				};
			});
		};

		getVideoDuration(videoDetails?.video_metadata?.message?.media_url)
			.then((res: any) => {
				setDuration(res); // Set the duration in state
			})
			.catch((error) => {
				console.error(error.message);
			});
	}, [videoDetails?.video_metadata?.message?.media_url]);

	const [startSlot, setStartSlot] = useState(0);
	const [clickSlot, setClickSlot] = useState(false);

	const [activeIndices, setActiveIndices] = useState<number[]>(
		Array.from({ length: 2 }, (_, i) => i), // Adjust `2` to match the number of accordionItems
	);

	const handleToggle = (index: number) => {
		setActiveIndices(
			(prevIndices) =>
				prevIndices.includes(index)
					? prevIndices.filter((i) => i !== index) // Close if already open
					: [...prevIndices, index], // Open if closed
		);
	};

	const accordionItems = [];

	if (adSlots?.length > 0) {
		accordionItems.push({
			title: 'AI flagged this video',
			subTitle:
				dayjs(videoDetails?.feedback?.ai?.[0]?.created_at).format('MMM D YYYY, hh:mm A') ??
				'-',
			accordion: 'AI',
		});
	}

	if (USER_FLAGGED?.length > 0) {
		// @ts-ignore
		accordionItems.push({
			title: `User flagged this video (${USER_FLAGGED.length})`,
			accordion: 'User',
		});
	}

	const [isApprove, setIsApprove] = useState(false);
	const handleApprovePost = (approveIds: any[], type: string) => {
		const payload = {
			ids: approveIds,
			action: 'approve',
		};
		if (type === 'post') {
			setIsApprove(true);
		}
		reportedContentsActionAPI(payload)
			.then(() => {
				const commentTitle = payload?.ids?.length === 1 ? 'Comment' : 'Comments';
				if (type === 'post') {
					showNotification(
						<>
							<Icon icon='Check' color='success' size='lg' className='me-2' /> Post
							approved
						</>,
						'Post has been approved and all reports of the post have been resolved',
					);
					setPaginationConfig({
						...paginationConfig,
						pageNo: paginationConfig.pageNo,
					});
					onResponse();
				}
				if (type === 'comment') {
					showNotification(
						<>
							<Icon icon='Check' color='success' size='lg' className='me-2' />{' '}
							{commentTitle} Approved,
						</>,
						`${commentTitle} have been approved and report have been resolved. ${commentTitle} will remain on the post.`,
					);
				}
				onResponseComment();
			})
			.catch((error) => {
				console.log('ERROR IN APPROVE POST::', error);
			})
			.finally(() => {
				if (type === 'post') {
					setIsApprove(false);
					setIsOpen(false);
				}
			});
	};

	const videoResolution =
		videoDetails?.video_metadata?.message?.resolution?.split('x')[1] ?? null;

	return (
		<>
			<PostDeleteModal
				isOpen={isModalOpen}
				setIsOpen={setIsModalOpen}
				onSuccess={() => {
					setPaginationConfig({
						...paginationConfig,
						pageNo: paginationConfig.pageNo,
					});
					setIsModalOpen(false);
					onResponse();
				}}
				onSuccessComment={() => {
					setPaginationConfig({
						...paginationConfig,
						pageNo: paginationConfig.pageNo,
					});
					onResponseComment();
				}}
				postId={postId}
			/>
			<Modal
				titleId='moderators-modal'
				sizeBox={sizeBox}
				isCentered
				isOpen={isOpen}
				setIsOpen={setIsOpen}
				isStaticBackdrop
				isAnimation={false}
				controller={undefined}>
				<CustomModalBody className='p-0'>
					{sizeBox ? (
						<div className='d-flex' style={{ ...sizeBox }}>
							{isVIdeoModalLoader ? (
								<Card stretch className='h-100 w-100 rounded-0'>
									<Button
										className='position-absolute end-0'
										style={{
											top: 8,
											border: 'none',
										}}
										onClick={() => {
											setIsOpen(false);
										}}>
										<Close className='w-24px h-24px' />
									</Button>
									{/* VIDEO REPORT SECTION */}
									<CardBody className='align-items-center card-body d-flex justify-content-center'>
										<Spinner />
									</CardBody>
								</Card>
							) : (
								<>
									{/* VIDEO PLAYER SECTION */}
									<div
										className='bg-black flex-shrink-0'
										style={{
											width: sizeBox.width / 2.3,
											height: sizeBox.height,
										}}>
										<VIdeoPlayer
											videoUrl={
												videoDetails?.video_metadata?.message?.media_url
											}
											videoDuration={duration}
											adSlots={adSlots}
											onSetCurrentAdIndex={(index: number | null) => {
												setCurrentAdIndex(index);
											}}
											startSlot={startSlot}
											clickSlot={clickSlot}
											resolution={videoResolution}
											videoPoster={
												videoDetails?.video_metadata?.message?.thumbnail_url
											}
										/>
									</div>
									<Card stretch className='h-100 w-100 rounded-0'>
										<CardHeader className='pb-0'>
											<Button
												className='position-absolute end-0'
												style={{
													top: 8,
													border: 'none',
												}}
												onClick={() => {
													setIsOpen(false);
												}}>
												<Close className='h-24px w-24px' />
											</Button>
											<div className='d-flex overflow-y-scroll gap-2 border-bottom mt-2 mb-3 sdk-tabs w-100'>
												{REPORTS_TABS.filter(
													(tab: TTab) => tab.count && tab.count > 0,
												).map((tab) => (
													<Button
														key={tab.id}
														className={`p-1 px-2 rounded-0 d-flex align-items-center text-gray-700 fw-medium border-2 ${
															reportsTabs === tab.id
																? 'active text-primary'
																: ''
														}`}
														style={{ whiteSpace: 'nowrap' }}
														onClick={() => onReportsTabs(tab.id)}>
														{tab.title}
													</Button>
												))}
											</div>
										</CardHeader>
										{/* VIDEO REPORT SECTION */}
										<CardBody isScrollable className='pt-0 pb-0'>
											{reportsTabs === 'post_reports' && (
												<>
													{typeof videoSentiment === 'boolean' &&
														violationType && (
															<div className='d-flex align-items-center gap-2 pt-2 pb-3'>
																<h6 className='text-black fw-semibold m-0'>
																	Video Sentiment
																</h6>

																<div className='d-flex align-items-center flex-shrink-1 position-relative rounded-circle'>
																	<span
																		className='opacity-25 w-26px h-26px'
																		style={{
																			background:
																				videoSentiment
																					? '#77CE1A'
																					: '#F2545B',
																		}}
																	/>
																	<span
																		className='position-absolute'
																		style={{
																			right: `${26 - 21}px`,
																		}}>
																		{videoSentiment ? (
																			<CustomThumbUp />
																		) : (
																			<CustomThumbDown />
																		)}
																	</span>
																</div>
															</div>
														)}

													<div className='accordion'>
														{accordionItems.map((item, index) => (
															<div className='accordion-item mb-4 border-gray-300 border-radius-12 cursor-pointer'>
																<div
																	className='accordion-header align-items-center d-flex justify-content-between'
																	onClick={() =>
																		handleToggle(index)
																	}
																	style={{ padding: '12px' }}
																	onKeyDown={(e) => {
																		if (
																			e.key === 'Enter' ||
																			e.key === ' '
																		) {
																			handleToggle(index);
																		}
																	}}
																	tabIndex={0}
																	role='button'>
																	<div>
																		<p className='text-gray-900 fw-semibold mb-0'>
																			{item.title}
																		</p>
																		{item.subTitle && (
																			<p className='text-gray-600 fw-normal small mb-0 mt-1'>
																				{item.subTitle}
																			</p>
																		)}
																	</div>
																	<span className='icon'>
																		{activeIndices.includes(
																			index,
																		) ? (
																			<Icon
																				icon='KeyboardArrowUp'
																				size='2x'
																			/>
																		) : (
																			<Icon
																				icon='KeyboardArrowDown'
																				size='2x'
																			/>
																		)}
																	</span>
																</div>
																{activeIndices.includes(index) && (
																	<div
																		className={classNames(
																			'accordion-content',
																			{
																				'px-3':
																					item.accordion ===
																					'User',
																			},
																		)}>
																		{item.accordion ===
																			'AI' && (
																			<AIFlagged
																				adSlots={adSlots}
																				currentAdIndex={
																					currentAdIndex
																				}
																				setStartSlot={
																					setStartSlot
																				}
																				setClickSlot={
																					setClickSlot
																				}
																				type={
																					videoDetails
																						?.feedback
																						?.ai?.[0]
																						?.feedback?.[0]
																						?.content
																						?.result?.[0]
																						?.source?.[0]
																						?.type
																				}
																				violationType={
																					violationType
																				}
																				isOpen={isOpen}
																			/>
																		)}
																		{item.accordion ===
																			'User' && (
																			<UserFlagged
																				users={USER_FLAGGED}
																			/>
																		)}
																	</div>
																)}
															</div>
														))}
													</div>
												</>
											)}
											{reportsTabs === 'comment_report' && (
												<CommentReports
													activeTab={commentTabs}
													onTabClick={(id) => onSetCommentTab(id)}
													reportedComments={reportedComments}
													COMMENT_TABS={COMMENT_TABS}
													onResponse={() => onResponse()}
													onResponseComment={() => onResponseComment()}
													onSelectedIds={(commentIds: any[]) =>
														handleApprovePost(commentIds, 'comment')
													}
													reportedCommentsLoading={
														reportedCommentsLoading
													}
													setCommentPaginationConfig={
														setCommentPaginationConfig
													}
													hasMore={hasMore}
													permissionStatuses={{
														commentApprove:
															permissionStatuses.commentApprove,
														commentDelete:
															permissionStatuses.commentDelete,
													}}
												/>
											)}
											{reportsTabs === 'video_details' && (
												<VideoDetails videoDetails={videoDetailsData} />
											)}
										</CardBody>

										{/* VIDEO MODAL ACTIONS */}
										{reportsTabs === 'post_reports' && (
											<CardFooter className='p-2 px-3'>
												<CardFooterRight>
													<Button
														isLink
														color='primary'
														isDisable={permissionStatuses.videoPost}
														onClick={() => {
															if (postId)
																handleApprovePost(postId, 'post');
														}}>
														{isApprove && (
															<Spinner isSmall className='me-2' />
														)}
														Keep Post
													</Button>
													<Button
														isLight
														color='danger'
														isDisable={permissionStatuses.videoDelete}
														onClick={() => setIsModalOpen(true)}>
														Delete Post
													</Button>
												</CardFooterRight>
											</CardFooter>
										)}
									</Card>
								</>
							)}
						</div>
					) : (
						<div />
					)}
				</CustomModalBody>
			</Modal>
		</>
	);
};

VIdeoModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};

export default VIdeoModal;
