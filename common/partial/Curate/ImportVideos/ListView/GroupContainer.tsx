import React, { useCallback, useMemo, useState } from 'react';
import { createUseStyles } from 'react-jss';
import classNames from 'classnames';
import { useBrandRouter } from '@hooks/useBrandRouter';
import { getMoreVideosAPI } from '@common/partial/OnboardSteps/BuildCommunities/api';
import RejectLoopModalNew from '@common/partial/Curate/ImportVideos/ListView/RejectLoopModalNew';
import MoveLoopVideoModal from '@common/partial/OnboardSteps/BuildCommunities/MoveLoopVideoModal';
import SchedulePostModal from '@common/partial/SocialImport/Scheduler/SchedulePostModal';
import Card from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';
import Checks from '@components/bootstrap/forms/Checks';
import { PostTileWrapper, CompactCuratePostTileOverlay } from '@common/partial/PostTile';
import GenericModal from '@components/GenericModal';
import showNotification from '@components/extras/showNotification';
import { modalConfigs } from '@common/data/modalConfigs';
import schedulerMessages from '@common/partial/SocialImport/Scheduler/toastMsg';
import { bulkPatchSchedulerAPI } from '@lib/api/scheduler';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import GroupHeader from './GroupHeader';
import { useCuratePostStore } from '../../Context';
import { TGroupDetails, useCurateActivity } from '../../Context/Activity';
import { getFilterStatusForEvent } from '../helpers';

const useStyles = createUseStyles({
	groupContainer: {
		position: 'relative',
		'&::before': {
			content: '""',
			position: 'absolute',
			top: '30px',
			left: '-31px',
			width: '30px',
			height: '30px',
			backgroundColor: 'transparent',
			borderBottom: '1px solid #DEE2E6',
			borderLeft: '1px solid #DEE2E6',
			borderBottomLeftRadius: '12px',
			transform: 'translateY(-50%)',
			marginTop: '-15px',
		},
	},
});

interface ICurateCommunityView {
	group: TGroupDetails;
	editGroupId: (id: string) => void;
}

const GroupContainer: React.FC<ICurateCommunityView> = ({ group, editGroupId }) => {
	const { track } = useRudderEvents();
	const classes = useStyles();
	const router = useBrandRouter();
	const { setPostPaginationConfig, postPaginationConfig } = useCuratePostStore();
	const [isLoadingNewVideos, setIsLoadingNewVideos] = useState(false);
	const [isMoveLoopVideoModalOpen, setIsMoveLoopVideoModalOpen] = useState(false);
	const [openSchedulePost, setOpenSchedulePost] = useState(false);

	const [isRejectModal, setIsRejectModal] = useState(false);
	const [capturedSelectedVideos, setCapturedSelectedVideos] = useState<string[]>([]);

	const [openPostNow, setOpenPostNow] = useState(false);
	const [openCancelScheduledPost, setOpenCancelScheduledPost] = useState(false);
	const [isLoadingCancelScheduled, setIsLoadinCancelScheduled] = useState(false);

	const {
		filterConfig,
		appendVideosToGroup,
		handleVideoReview,
		deletePendingVideosFromGroup,
		handleSchedulePost,
		handleCancelSchedulePost,
		groupActionLoading,
		toggleVideoSelection,
		getGroupSelection,
		clearGroupSelection,
		selectAllInGroup,
		deselectAllInGroup,
		updateCommunityIfNeeded,
		isMaxSelectionReached,
	} = useCurateActivity();

	const selectedForGroup = getGroupSelection(group.id); // Set of selected post_ids

	const validStatusFilter = [
		'approved',
		'rejected',
		'scheduled',
		'pending',
		'processing',
	].includes(filterConfig.statusFilter);

	const videoCount = validStatusFilter
		? group.no_of_videos[filterConfig.statusFilter as keyof typeof group.no_of_videos]
		: 0;

	const videos = useMemo(
		() =>
			validStatusFilter
				? // For now we not handling 'processing' videos in detail view
					group.videos[filterConfig.statusFilter as keyof typeof group.videos] || []
				: [],
		[validStatusFilter, filterConfig.statusFilter, group],
	);

	// Check if all videos are selected in the group
	const isAllSelected = videos.every((video) => selectedForGroup.has(video.id));

	const getPostSourceType = (source: string) => {
		switch (source) {
			case 'Social Import':
				return 'social_import';
			case 'Uploads':
				return 'upload';
			case 'Clipit':
				return 'clipit';
			default:
				return null;
		}
	};

	const postSelectEvent = (status: string, videoIdsOrId: string | string[], checked: boolean) => {
		return {
			screen_name: 'Activity',
			status_type: getFilterStatusForEvent(status),
			view_type: 'Community View',
			selection_count: Array.isArray(videoIdsOrId) ? videoIdsOrId.length : 1,
			...(videoIdsOrId && Array.isArray(videoIdsOrId)
				? { video_ids: videoIdsOrId }
				: { video_id: videoIdsOrId }),
			check_type: checked,
		};
	};

	const videoViewEvent = (video: Record<string, any>) => {
		track('VideoDetailViewed', {
			status_type: getFilterStatusForEvent(filterConfig.statusFilter),
			source_type: getPostSourceType(video.source),
			view_type: 'Community View',
			scheduler_attached: video.scheduled,
			video_id: video.id,
		});
	};

	const genericPostEvent = (
		eventName: string,
		videoIds: string[],
		rest?: Record<string, any>,
	) => {
		track(eventName, {
			status_type: getFilterStatusForEvent(filterConfig.statusFilter),
			source_type: 'Community View',
			screen_name: 'Activity',
			view_type: 'Community View',
			action_mode: videoIds.length > 1 ? 'bulk' : 'single',
			selection_count: videoIds.length,
			video_ids: videoIds,
			...rest,
		});
	};

	const handleSelectAllToggle = useCallback(() => {
		let checked = false;

		if (isAllSelected || isMaxSelectionReached(group.id)) {
			deselectAllInGroup(group.id); // Deselect all if all are selected
			checked = false;
		} else {
			selectAllInGroup(group.id, videos); // Select all if not all are selected
			checked = true;
		}

		track(
			'VideoSelected',
			postSelectEvent(
				filterConfig.statusFilter,
				videos.map(({ id }: { id: string }) => id),
				checked,
			),
		);
	}, [
		isAllSelected,
		isMaxSelectionReached,
		group.id,
		track,
		filterConfig.statusFilter,
		videos,
		deselectAllInGroup,
		selectAllInGroup,
	]);

	const statusAlerts: any = {
		approved: {
			message: (
				<>
					{videoCount} Videos <span className='fw-medium'>have been posted.</span>
				</>
			),
			className: 'bg-l10-success border-success-subtle',
			icon: <Icon icon='CheckCircleOutline' color='success' className='flex-shrink-0 fs-4' />,
		},
		rejected: {
			message: (
				<>
					{videoCount} Videos<span className='fw-medium'> have been rejected.</span>
				</>
			),
			className: 'bg-l10-danger border-danger-subtle',
			icon: null,
		},
		processing: {
			message: (
				<>
					{videoCount} Videos <span className='fw-medium'>are being processed</span>
				</>
			),
			className: 'bg-l10-warning border-warning-subtle',
			icon: null,
		},
	};

	// Check if any of the selected videos are scheduled posts
	const isAnySelectedVideoScheduled = useMemo(() => {
		return videos.some((video) => selectedForGroup.has(video.id) && video.scheduled);
	}, [videos, selectedForGroup]);

	const handleView = (videoId: string) => {
		const { statusFilter } = filterConfig;

		// Guard clause - only handle valid statuses
		if (!['approved', 'rejected', 'pending', 'scheduled'].includes(statusFilter)) {
			return;
		}

		setPostPaginationConfig({
			...postPaginationConfig,
			video_uuid: videoId,
			status_filter: statusFilter as any,
		});

		router.push(
			`/curate/activity/view-post-details?id=${videoId}&status=${statusFilter}&from_view=community_view`,
		);
	};

	return (
		<Card
			className={classNames(
				'border p-3 mb-4 bg-gray-100 border-radius-12 shadow-none',
				classes.groupContainer,
			)}
			style={{ marginLeft: 50 }}>
			<RejectLoopModalNew
				loopId={group.id}
				isOpen={isRejectModal}
				setIsOpen={setIsRejectModal}
				selectedVideos={capturedSelectedVideos}
				isLoading={
					groupActionLoading[group.id]?.loading &&
					groupActionLoading[group.id]?.status === 'reject'
				}
				trackingEventData={{
					statusType: getFilterStatusForEvent(filterConfig.statusFilter),
				}}
				onSuccess={() => {
					clearGroupSelection(group.id);
					setCapturedSelectedVideos([]); // Clear captured videos after success
					setIsRejectModal(false); // Close the modal
				}}
			/>

			<MoveLoopVideoModal
				videoId={capturedSelectedVideos}
				modalStatus={isMoveLoopVideoModalOpen}
				setModalStatus={setIsMoveLoopVideoModalOpen}
				onSuccess={(arg) => {
					genericPostEvent('VideoMoved', Array.from(selectedForGroup), {
						moved_to: arg.groupId,
					});

					deletePendingVideosFromGroup(group.id, capturedSelectedVideos);
					// Refetch community details
					updateCommunityIfNeeded(capturedSelectedVideos);
				}}
				onFailure={(arg) => {
					genericPostEvent('MoveVideoFailed', Array.from(selectedForGroup), {
						moved_to: arg.groupId,
					});
				}}
				handleLastStepCompletion={() => {
					clearGroupSelection(group.id);
					setCapturedSelectedVideos([]); // Clear captured videos after completion
				}}
			/>

			<SchedulePostModal
				source='activity'
				open={openSchedulePost}
				setOpen={setOpenSchedulePost}
				selectedVideoIds={Array.from(selectedForGroup)}
				onResponse={() => {
					handleSchedulePost(group.id, Array.from(selectedForGroup));
					clearGroupSelection(group.id);
					setCapturedSelectedVideos([]);
				}}
				handleCancel={() => setOpenSchedulePost(false)}
				isAnySelectedVideoScheduled={isAnySelectedVideoScheduled}
			/>

			{/* Implement post now modal */}
			<GenericModal
				config={modalConfigs.postNow}
				isOpen={openPostNow}
				onClose={() => {
					setOpenPostNow(false);
				}}
				isLoading={
					groupActionLoading[group.id]?.loading &&
					groupActionLoading[group.id]?.status === 'approve'
				}
				onProceed={() => {
					handleVideoReview(
						{
							loopId: group.id,
							status: 'approve',
							videos: Array.from(selectedForGroup),
						},
						{ status: getFilterStatusForEvent(filterConfig.statusFilter) },
					);
					setOpenPostNow(false);
				}}
			/>

			{/* Todo: Implement cancel schedule post pending flow */}
			<GenericModal
				config={modalConfigs.cancelScheduledPost}
				isOpen={openCancelScheduledPost}
				onClose={() => {
					setOpenCancelScheduledPost(false);
				}}
				isLoading={isLoadingCancelScheduled}
				onProceed={() => {
					const payload = {
						videos: Array.from(selectedForGroup),
						posting: null,
					};
					setIsLoadinCancelScheduled(true);
					bulkPatchSchedulerAPI(payload)
						.then((res) => {
							if (res.code === 200) {
								showNotification(
									<>
										<Icon
											icon='check'
											color='success'
											size='lg'
											className='me-2'
										/>{' '}
										{
											schedulerMessages.postScheduling.cancelScheduledPost
												.success
										}
									</>,
									schedulerMessages.postScheduling.cancelScheduledPost
										.description,
								);
								setOpenCancelScheduledPost(false);
								handleCancelSchedulePost(group.id, Array.from(selectedForGroup));
							}
						})
						.catch((err) => {
							console.log('err', err);
							showNotification(
								schedulerMessages.postScheduling.cancelScheduledPost.failed,
								'',
							);
						})
						.finally(() => {
							setIsLoadinCancelScheduled(false);
						});
				}}
			/>

			<GroupHeader
				title={group.name}
				slug={group.slug ?? ''}
				count={videoCount}
				subTitle={group.description}
				isNew={group.is_new}
				aiGenerated={group.ai_generated}
				status={filterConfig.statusFilter}
				openEditGroup={() => {
					if (group.id) editGroupId(group.id);
				}}
			/>

			<div className='align-items-center d-flex justify-content-between w-100'>
				{filterConfig.statusFilter === 'pending' ||
				filterConfig.statusFilter === 'rejected' ||
				filterConfig.statusFilter === 'scheduled' ? (
					<div className='d-flex gap-1 mt-4 mb-2'>
						<Checks
							type='checkbox'
							checked={isAllSelected || isMaxSelectionReached(group.id)}
							onChange={handleSelectAllToggle} // Disable bulk select if max limit reached
							className='w-16px h-16px cursor-pointer'
							id={group.id}
						/>
						<label
							htmlFor={group.id}
							className='cursor-pointer'
							style={{ lineHeight: '21px' }}>
							Select All
						</label>
					</div>
				) : (
					<div className='w-2' />
				)}

				{videos.length - videoCount !== 0 &&
					filterConfig.statusFilter !== 'processing' &&
					(!isLoadingNewVideos ? (
						<Button
							type='button'
							color='info'
							className='p-0 small bg-transparent fw-medium'
							isLink
							onClick={() => {
								setIsLoadingNewVideos(true);
								getMoreVideosAPI({
									communityId: filterConfig.communityId ?? '',
									limit: 16,
									loopId: group.id,
									skip: videos.length,
									status: filterConfig.statusFilter,
								})
									.then((res) => {
										if (
											res.length !== 0 &&
											filterConfig.statusFilter !== 'processing'
										)
											appendVideosToGroup(
												group.id,
												// @ts-ignore
												filterConfig.statusFilter,
												res,
											);
									})
									.finally(() => {
										setIsLoadingNewVideos(false);
									});
							}}>
							View More
						</Button>
					) : (
						<Button
							type='button'
							color='info'
							isLink
							className='p-0 small bg-transparent fw-medium'>
							<Spinner color='info' isSmall className='me-2' />
							Loading...
						</Button>
					))}
			</div>

			{(filterConfig.statusFilter === 'approved' ||
				filterConfig.statusFilter === 'rejected') && (
				<div className='d-flex justify-content-start'>
					<Alert
						className={classNames(
							'w-full border-radius-8 small d-flex align-items-start gap-2 flex-lg-nowrap border border-1 fw-medium text-gray-700 py-2 mb-0 mt-3 mb-2',
							statusAlerts[filterConfig.statusFilter]?.className,
						)}>
						{statusAlerts[filterConfig.statusFilter]?.icon}
						<b>{statusAlerts[filterConfig.statusFilter]?.message}</b>
					</Alert>
				</div>
			)}
			{filterConfig.statusFilter === 'processing' ? (
				<Alert
					className={classNames(
						'w-25 border-radius-8 small d-flex align-items-start gap-2 flex-lg-nowrap border border-1 fw-medium text-gray-700 py-2 mb-0 mt-3 mb-2',
						statusAlerts[filterConfig.statusFilter]?.className,
					)}>
					<b>{statusAlerts[filterConfig.statusFilter]?.message}</b>
				</Alert>
			) : (
				<div className='d-flex flex-wrap gap-2 mt-3'>
					{videos.map((video) => {
						return (
							<PostTileWrapper
								key={video.id}
								thumbnail={video.thumbnail}
								variant='CompactCuratePost'>
								<CompactCuratePostTileOverlay
									checkbox={{
										showCheckbox:
											filterConfig.statusFilter === 'pending' ||
											filterConfig.statusFilter === 'rejected' ||
											filterConfig.statusFilter === 'scheduled',
										id: video.id,
										checked: selectedForGroup.has(video?.id),
										disabled:
											isMaxSelectionReached(group.id) &&
											!selectedForGroup.has(video.id),
										onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
											toggleVideoSelection(group.id, video.id);
											track(
												'VideoSelected',
												postSelectEvent(
													filterConfig.statusFilter,
													video.id,
													e.target.checked,
												),
											);
										},
									}}
									actionButton={{
										onClick: () => {
											videoViewEvent(video);
											handleView(video.id);
										},
									}}
									postDetails={{
										restored: video.restored,
										status: video.status,
										scheduled: video.scheduled,
									}}
								/>
							</PostTileWrapper>
						);
					})}
				</div>
			)}

			{filterConfig.statusFilter === 'pending' && (
				<div className='d-flex gap-2 mt-3'>
					<Button
						type='button'
						color='info'
						isDisable={
							selectedForGroup.size === 0 || groupActionLoading[group.id]?.loading
						}
						onClick={() => {
							// Capture selection before API call to prevent race conditions
							const captured = Array.from(selectedForGroup);
							handleVideoReview(
								{
									loopId: group.id,
									status: 'approve',
									videos: captured,
								},
								{ status: getFilterStatusForEvent(filterConfig.statusFilter) },
							);
							genericPostEvent('PostVideoClicked', captured);
						}}>
						{groupActionLoading[group.id]?.loading &&
							groupActionLoading[group.id]?.status === 'approve' && (
								<Spinner isSmall inButton className='me-1' />
							)}
						Approve
					</Button>

					<Button
						type='button'
						color='info'
						isLight
						onClick={() => {
							const captured = Array.from(selectedForGroup);
							setCapturedSelectedVideos(captured);
							setIsMoveLoopVideoModalOpen(true);
							genericPostEvent('MoveVideoClicked', captured);
						}}
						isDisable={selectedForGroup.size === 0}>
						Move
					</Button>

					<Button
						type='button'
						color='info'
						isLight
						onClick={() => setOpenSchedulePost(true)}
						isDisable={selectedForGroup.size === 0}>
						Schedule
					</Button>

					<Button
						type='button'
						color='danger'
						isLink
						onClick={() => {
							const captured = Array.from(selectedForGroup);
							setCapturedSelectedVideos(captured);
							setIsRejectModal(true);
							genericPostEvent('RejectVideoClicked', captured);
						}}
						isDisable={selectedForGroup.size === 0}>
						Reject
					</Button>
				</div>
			)}

			{filterConfig.statusFilter === 'scheduled' && (
				<div className='d-flex gap-2 mt-3'>
					<Button
						type='button'
						color='primary'
						onClick={() => {
							genericPostEvent('PostVideoClicked', Array.from(selectedForGroup));
							setOpenPostNow(true);
						}}
						isDisable={selectedForGroup.size === 0}>
						Post Now
					</Button>
					<Button
						type='button'
						color='danger'
						isLink
						onClick={() => setOpenCancelScheduledPost(true)}
						isDisable={selectedForGroup.size === 0}>
						Cancel Scheduled Post
					</Button>
				</div>
			)}

			{filterConfig.statusFilter === 'rejected' && (
				<div className='d-flex gap-2 mt-3'>
					<Button
						type='button'
						color='info'
						isDisable={
							selectedForGroup.size === 0 || groupActionLoading[group.id]?.loading
						}
						onClick={() => {
							// Capture selection before API call to prevent race conditions
							const captured = Array.from(selectedForGroup);
							handleVideoReview({
								loopId: group.id,
								status: 'restore',
								videos: captured,
							});
							genericPostEvent('RestoreVideoClicked', captured);
						}}>
						{groupActionLoading[group.id]?.loading &&
							groupActionLoading[group.id]?.status === 'restore' && (
								<Spinner isSmall inButton className='me-1' />
							)}
						Restore
					</Button>
				</div>
			)}
		</Card>
	);
};

export default GroupContainer;
