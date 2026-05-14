/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable react/no-array-index-key */
/* eslint-disable jsx-a11y/control-has-associated-label */
import React, { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import classNames from 'classnames';
import Button from '@components/bootstrap/Button';
import Avatar from '@components/Avatar';
import Icon from '@components/icon/Icon';
import VIdeoModal from '@common/partial/Moderators/ReportModal/Modal';
import { defaultImg, onImageError } from '@common/function/onImageError';
import AudioPlayer from '@assets/images/audio-player.png';
import SvgCustomSort from '@components/icon/svg-icons/CustomSort';
import Tooltips from '@components/bootstrap/Tooltips';
import {
	moderationReportedCommentsAPI,
	moderationVideoDetailsAPI,
	reportedContentsDataAPI,
	reportedCountsAPI,
} from '@lib/api/moderation';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { hasPermission } from '@common/function/permissionUtils';
import { getContentTypeDetails, getStyleByGuideline, renderFlaggedBy } from '../functions';
import { TTab } from '../type';

type Column = {
	key: string;
	label: string;
	isSort: boolean;
	style: React.CSSProperties;
	checkbox?: boolean;
	tooltipText?: string;
};

type TableProps = {
	data: any;
	columns: Column[];
	paginationConfig: any;
	setPaginationConfig: (arg: any) => void;
	onSelectedRows: any;
	onSetIsDeleteModalOpen: (status: boolean) => void;
	onSetItemIntoAction: (data: any[], type: number, kind: string) => void;
	onResponse: () => void;
};

const QueuedDataTable: React.FC<TableProps> = ({
	data,
	columns,
	paginationConfig,
	setPaginationConfig,
	onSelectedRows,
	onSetIsDeleteModalOpen,
	onSetItemIntoAction,
	onResponse,
}) => {
	const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
	const [selectedRows, setSelectedRows] = useState<number[]>([]);
	const [videoDetails, setVideoDetails] = useState({});
	const [isVIdeoModalLoader, setIsVIdeoModalLoader] = useState<boolean>(false);
	const [postId, setPostId] = useState(['']);
	const [hasPaginationChanged, setHasPaginationChanged] = React.useState(false);
	const [contentId, setContentId] = useState<number>(0);
	const [reportsTabs, setReportsTabs] = useState<string>('post_reports');
	const [commentTabs, setCommentTabs] = useState<string>('text');

	const allSelected = data?.result?.length > 0 && selectedRows.length === data?.result?.length;
	const isIndeterminate = selectedRows.length > 0 && selectedRows.length < data.result.length;

	const toggleSelectAll = () => {
		if (allSelected) {
			setSelectedRows([]);
			onSelectedRows([]);
		} else {
			setSelectedRows(data.result.map((brand: any) => brand.ids));
			onSelectedRows(data.result.map((brand: any) => brand.ids));
		}
	};

	const toggleRowSelection = (id: number) => {
		setHasPaginationChanged(false);
		setSelectedRows((prev) =>
			prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id],
		);
		onSelectedRows((prev: any) =>
			prev.includes(id) ? prev.filter((rowId: any) => rowId !== id) : [...prev, id],
		);
	};

	const handleOnRemove = (item: any, type: number) => {
		onSetItemIntoAction(item?.ids, type, 'delete');
		onSetIsDeleteModalOpen(true);
	};

	const handleOnApprove = (item: any, type: number) => {
		onSetItemIntoAction(item?.ids, type, 'approve');
	};

	const headerToSortKeyMap: Record<string, string | null> = {
		Reports: 'reports',
		'': null,
	};

	const handleSortClick = (header: string) => {
		setPaginationConfig((prevConfig: any) => {
			let newSortBy = headerToSortKeyMap[header];
			let newSortDir;

			switch (prevConfig.sort_dir) {
				case null:
					newSortDir = 'asc';
					break;
				case 'asc':
					newSortDir = 'desc';
					break;
				case 'desc':
					newSortBy = null;
					newSortDir = null;
					break;
				default:
					newSortDir = null;
					break;
			}

			return {
				...prevConfig,
				sort_by: newSortBy,
				sort_dir: newSortDir,
			};
		});
	};

	const handlePostModal = (id: number, type: number) => {
		const payload = {
			content_id: id,
			content_type: type,
		};
		setIsVIdeoModalLoader(true);
		setIsModalOpen(true);
		reportedContentsDataAPI(payload)
			.then((res: any) => {
				setVideoDetails(res?.data);
			})
			.catch((err: any) => {
				console.log('err', err);
			})
			.finally(() => setIsVIdeoModalLoader(false));
	};

	useEffect(() => {
		if (paginationConfig.pageNo || paginationConfig.limit) {
			setHasPaginationChanged(true);
		}
	}, [paginationConfig]);

	const [videoDetailsData, setVideoDetailsData] = useState<{ video_metadata: any } | null>(null);
	const handleVideoDetails = async (id: number) => {
		if (!id) return;
		try {
			setVideoDetailsData(null);
			const payload = { conversation_video_id: id };
			const response = await moderationVideoDetailsAPI(payload);
			setVideoDetailsData({ video_metadata: response?.data });
		} catch (error) {
			console.error('Error fetching video details:', error);
		}
	};

	const [reportCounts, setReportCounts] = useState({
		audio_comments_reports: 0,
		text_comment_reports: 0,
		total_comment_reports: 0,
		video_reports: 0,
	});

	const REPORTS_TABS: TTab[] = [
		{
			title: `Post Reports (${reportCounts.video_reports})`,
			id: 'post_reports',
			count: reportCounts.video_reports,
		},
		{
			title: `Comment Report (${reportCounts.total_comment_reports})`,
			id: 'comment_report',
			count: reportCounts.total_comment_reports,
		},
		{ title: 'Video Details', id: 'video_details', count: 1 },
	];

	const COMMENT_TABS: TTab[] = [
		{
			title: `Text (${reportCounts.text_comment_reports})`,
			id: 'text',
			count: reportCounts.text_comment_reports,
		},
		{
			title: `Audio (${reportCounts.audio_comments_reports})`,
			id: 'audio',
			count: reportCounts.audio_comments_reports,
		},
		{ title: 'Video (coming soon) ', id: 'video', count: 1 },
	];

	const handleReportedCounts = async (id: number) => {
		try {
			const payload = { video_id: id };
			const res: any = await reportedCountsAPI(payload);
			if (res.data) {
				setReportCounts(res.data);
			}
		} catch (error) {
			console.error('ERROR IN REPORTED COUNTS:', error);
		}
	};

	const [reportedComments, setReportedComments] = useState<any[]>([]);
	const [reportedCommentsLoading, setReportedCommentsLoading] = useState<boolean>(false);
	const [commentPaginationConfig, setCommentPaginationConfig] = useState({
		pageNo: 1,
		limit: 40,
	});
	const [hasMore, setHasMore] = useState(true);
	const handleCommentReported = async (id: number, type?: number) => {
		setReportedCommentsLoading(true);
		try {
			const payload = {
				page_no: commentPaginationConfig.pageNo,
				limit: commentPaginationConfig.limit,
				...(type && { type }), // type 3 text and type 2 audio
				...(id && { video_id: id }),
			};
			const response: any = await moderationReportedCommentsAPI(payload);
			if (response) {
				setReportedComments(response.data.comments);
				setCommentPaginationConfig({
					...commentPaginationConfig,
					pageNo: commentPaginationConfig.pageNo,
				});
				setHasMore(commentPaginationConfig.limit <= response.data.no_of_comments);
			}
		} catch (error) {
			console.error('Error fetching video details:', error);
		} finally {
			setReportedCommentsLoading(false);
		}
	};

	return (
		<>
			<VIdeoModal
				postId={postId}
				isOpen={isModalOpen}
				setIsOpen={setIsModalOpen}
				videoDetails={videoDetails}
				isVIdeoModalLoader={isVIdeoModalLoader}
				paginationConfig={paginationConfig}
				setPaginationConfig={setPaginationConfig}
				onResponse={() => {
					setIsModalOpen(false);
					onResponse();
				}}
				onResponseComment={() => {
					handleReportedCounts(contentId);
					onResponse();
					if (reportedComments.length === 1 && commentTabs === 'text') {
						handleCommentReported(contentId, 2);
						setCommentTabs('audio');
					} else if (reportedComments.length === 1 && commentTabs === 'audio') {
						handleCommentReported(contentId, 3);
						setCommentTabs('text');
					} else {
						handleCommentReported(contentId, commentTabs === 'text' ? 3 : 2);
					}

					if (
						reportCounts.total_comment_reports === 0 &&
						reportCounts.video_reports === 0
					) {
						setIsModalOpen(false);
					} else if (reportCounts.total_comment_reports === 0) {
						setReportsTabs('post_reports');
					}
				}}
				videoDetailsData={videoDetailsData}
				onReportsTabs={(id) => {
					setReportsTabs(id);
				}}
				onSetCommentTab={(tabId) => {
					handleCommentReported(contentId, tabId === 'text' ? 3 : 2);
					setCommentTabs(tabId);
					handleReportedCounts(contentId);
				}}
				setCommentPaginationConfig={setCommentPaginationConfig}
				reportedComments={reportedComments}
				reportedCommentsLoading={reportedCommentsLoading}
				hasMore={hasMore}
				reportsTabs={reportsTabs}
				commentTabs={commentTabs}
				REPORTS_TABS={REPORTS_TABS}
				COMMENT_TABS={COMMENT_TABS}
				permissionStatuses={{
					videoPost: !hasPermission('content', ['create', 'edit'], true),
					videoDelete: !hasPermission('content', 'delete'),
					commentApprove: !hasPermission('content', ['create', 'edit'], true),
					commentDelete: !hasPermission('content', 'delete'),
				}}
			/>
			<div className='border border-radius-12'>
				<table className='table table-custom'>
					<thead>
						<tr>
							{columns.map((column) => (
								<th
									key={column.key}
									style={{
										...column.style,
										minWidth: '8px',
									}}
									className={classNames('p-3 text-gray-800 bg-gray-200', {
										'cursor-pointer': column.isSort,
									})}
									scope='col'
									onClick={() => {
										handleSortClick(column.label);
									}}>
									<div className='d-flex gap-1 align-items-center fw-semibold'>
										{column.checkbox ? (
											<input
												onClick={(e) => e.stopPropagation()}
												className='w-15px h-15px margin-left-2'
												type='checkbox'
												checked={allSelected}
												disabled={
													!hasPermission(
														'content',
														['create', 'edit', 'delete'],
														true,
													)
												}
												ref={(el) => {
													if (el && !hasPaginationChanged) {
														el.indeterminate = isIndeterminate;
													}
												}}
												onChange={toggleSelectAll}
											/>
										) : (
											<span>
												{column?.tooltipText ? (
													<Tooltips
														title={column?.tooltipText}
														placement='top'
														className='mb-3'>
														{column.label}
													</Tooltips>
												) : (
													column.label
												)}
												{column.label === 'Reports' &&
													(paginationConfig?.sort_by ===
													headerToSortKeyMap[column.label] ? (
														<SvgCustomSort
															sortDir={
																paginationConfig.sort_dir ?? ''
															}
														/>
													) : (
														<SvgCustomSort />
													))}
											</span>
										)}
									</div>
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{data.result.length > 0 &&
							data.result.map((brand: any, index: number) => (
								<tr
									onClick={() => {
										setPostId(brand?.ids);

										if (brand.content_type === 2) {
											setReportsTabs('post_reports');
											handleVideoDetails(brand?.content_id);
											handleReportedCounts(brand?.content_id);
											setContentId(brand?.content_id);
											handlePostModal(brand?.content_id, 2);
										}
										if (brand.content_type === 3) {
											setReportsTabs('comment_report');
											handleVideoDetails(brand?.content_parent_id);
											handleReportedCounts(brand?.content_parent_id);
											setContentId(brand?.content_parent_id);
											handlePostModal(brand?.content_parent_id, 2);
										}

										if (brand.comment_type === 2) {
											setCommentTabs('audio');
											handleCommentReported(brand?.content_parent_id, 2);
										}

										if (brand.comment_type === 3) {
											setCommentTabs('text');
											handleCommentReported(brand?.content_parent_id, 3);
										}
									}}
									key={index}>
									<td onClick={(e) => e.stopPropagation()}>
										<input
											className='w-15px h-15px'
											type='checkbox'
											checked={selectedRows.includes(brand.ids)}
											disabled={
												!hasPermission(
													'content',
													['create', 'edit', 'delete'],
													true,
												)
											}
											onChange={(e) => {
												e.stopPropagation();
												toggleRowSelection(brand.ids);
											}}
										/>
									</td>
									<td>
										<span className='text-gray-900 text-nowrap fw-medium'>
											{dayjs(brand.created_at).format(
												'MMM D YYYY, hh:mm A',
											) ?? '-'}
										</span>
									</td>
									<td>
										<span
											className='text-gray-700 fw-medium'
											style={{
												whiteSpace: 'pre-wrap',
											}}>
											{renderFlaggedBy(brand.flagged_by)}
										</span>
									</td>
									<td>
										<span
											className='align-items-center border border-radius-8 d-inline-flex fw-medium gap-2 text-gray-600 fw-medium bg-gray-100 border-gray-200'
											style={{
												padding: '4px 8px',
											}}>
											{(() => {
												const { iconName, label } = getContentTypeDetails(
													brand.content_type,
												);
												return (
													<>
														{iconName && (
															<Icon icon={iconName} size='lg' />
														)}
														{label}
													</>
												);
											})()}
										</span>
									</td>
									<td>
										<span className='text-gray-700 fw-medium'>
											{brand.flag_count}
										</span>
									</td>
									<td>
										{brand.content_type === 2 && (
											<div className='align-items-center text- d-flex gap-2'>
												<img
													src={
														getWebpUrlForImage(
															brand.content.thumbail_url,
														) || defaultImg('communityBanner')
													}
													alt='post'
													height={60}
													width={40}
													onError={(e) =>
														onImageError(e, 'communityBanner')
													}
												/>
												<div className='d-flex flex-column'>
													<small className='text-gray-600 text-overflow-clamp-1 fw-normal fs-10px'>
														{dayjs(brand.content.created_at).format(
															'MMM D YYYY, hh:mm A',
														) ?? '-'}
													</small>
													<span className='text-gray-900 fw-normal me-1 text-overflow-clamp-1'>
														{brand.content.description_text ?? '-'}
													</span>
													<small className='text-gray-600 fw-normal text-overflow-clamp-1 fs-10px'>
														{brand.content.group_name ?? '-'} |{' '}
														{brand.content.community_name ?? '-'}
													</small>
												</div>
											</div>
										)}
										{brand.content_type === 3 && (
											<>
												{brand.content.type === 1 && (
													<img
														src={
															brand.content.thumbail_url ||
															defaultImg('communityBanner')
														}
														alt='post'
														height={60}
														width={40}
														onError={(e) =>
															onImageError(e, 'communityBanner')
														}
													/>
												)}
												{brand.content.type === 2 && (
													<img
														src={AudioPlayer}
														alt='audio'
														height={40}
														width={212}
													/>
												)}
												{brand.content.type === 3 && (
													<span className='text-gray-900 fw-normal me-1 text-overflow-clamp-2'>
														{brand.content.text ?? '-'}
													</span>
												)}
											</>
										)}
										{brand.content_type === 4 && (
											<div className='align-items-center text- d-flex gap-2'>
												<Avatar
													src={
														brand.content.dp || defaultImg('community')
													}
													size={40}
													placeholder={defaultImg('community')}
													onError={(e) => onImageError(e, 'user')}
												/>
												<div className='d-flex flex-column'>
													<span className='text-gray-900 fw-normal me-1 text-overflow-clamp-1'>
														{brand.content.name ?? '-'}
													</span>
													<small className='text-gray-600 fw-normal text-overflow-clamp-1 fs-10px'>
														@{brand.content.handle ?? '-'}
													</small>
												</div>
											</div>
										)}
										{brand.content_type === 5 && (
											<>
												<span className='text-gray-900 fw-normal me-1 text-overflow-clamp-1'>
													{brand.content.name ?? '-'}
												</span>
												<small className='text-gray-600 fw-normal text-overflow-clamp-1 fs-10px'>
													{brand.content.community_name ?? '-'}
												</small>
											</>
										)}
										{brand.content_type === 6 && (
											<div className='align-items-center text- d-flex gap-2'>
												<Avatar
													src={
														brand.content.dp || defaultImg('community')
													}
													size={40}
													placeholder={defaultImg('community')}
													onError={(e) => onImageError(e, 'user')}
												/>
												<div className='d-flex flex-column'>
													<span className='text-gray-900 fw-normal me-1 text-overflow-clamp-1'>
														{brand.content.name ?? '-'}
													</span>
													<small className='text-gray-600 fw-normal text-overflow-clamp-1 fs-10px'>
														@{brand.content.handle ?? '-'}
													</small>
												</div>
											</div>
										)}
									</td>
									<td>
										{brand.owner ? (
											<span className='text-gray-900 fw-normal text-nowrap'>
												@{brand.owner ?? '-'}
											</span>
										) : (
											'-'
										)}
									</td>
									<td>
										{brand?.guideline?.length ? (
											<div>
												{brand.guideline.map(
													(item: 'brand' | 'platform' | 'community') => {
														const itemStyles =
															getStyleByGuideline(item);

														return (
															<Tooltips
																title={brand?.guideline_titles}
																placement='top'
																className={classNames('mb-3', {
																	'd-none':
																		typeof brand?.guideline_titles !==
																		'string',
																})}>
																<span
																	key={item}
																	className='align-items-center border-radius-8 d-inline-flex fw-medium gap-2 text-capitalize mb-2'
																	style={{
																		padding: '4px 8px',
																		...itemStyles,
																	}}>
																	{item}
																</span>
															</Tooltips>
														);
													},
												)}
											</div>
										) : (
											'-'
										)}
									</td>
									<td>
										<span className='text-gray-900 fw-normal text-overflow-clamp-3'>
											{brand?.all_violation_list ?? '-'}
										</span>
									</td>
									<td onClick={(e) => e.stopPropagation()}>
										<div className='float-end d-flex gap-3'>
											<Button
												onClick={() => {
													handleOnApprove(brand, brand.content_type);
												}}
												isDisable={
													!hasPermission(
														'content',
														['create', 'edit'],
														true,
													)
												}
												color='dark'
												isLight
												className='padding-top-5 padding-bottom-5 padding-left-8 padding-right-8'>
												<Icon icon='Check' size='lg' />
											</Button>
											<Button
												onClick={() => {
													handleOnRemove(brand, brand.content_type);
												}}
												isDisable={!hasPermission('content', 'delete')}
												color='dark'
												isLight
												className='padding-top-5 padding-bottom-5 padding-left-8 padding-right-8'>
												<Icon icon='Delete' size='lg' />
											</Button>
										</div>
									</td>
								</tr>
							))}
					</tbody>
				</table>
			</div>
		</>
	);
};

export default QueuedDataTable;
