import React, { memo, useMemo, useState } from 'react';
import { createUseStyles } from 'react-jss';
import dayjs from 'dayjs';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import MoveLoopVideoModal from '@common/partial/OnboardSteps/BuildCommunities/MoveLoopVideoModal';
import { TClipItVideo } from '@type/common/generated-videos-type';
import Checks, { IChecksProps } from '@components/bootstrap/forms/Checks';
import { CuratePostOverlay, PostTileWrapper } from '@common/partial/PostTile';
import SchedulePostModal from '@common/partial/SocialImport/Scheduler/SchedulePostModal';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { bulkPatchSchedulerAPI } from '@lib/api/scheduler';
import showNotification from '@components/extras/showNotification';
import schedulerMessages from '@common/partial/SocialImport/Scheduler/toastMsg';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { useCurateActivityTimeline, useCuratePostStore } from '../../Context';
import RejectLoopModalNew from '../ListView/RejectLoopModalNew';
import { useCurateActivity } from '../../Context/Activity';
import { VideoActionButtons } from '../VideoActionButtons';
import { dashboardPagesMenu } from '../../../../../menu';
import { getFilterStatusForEvent } from '../helpers';

const useStyles = createUseStyles({
	postContainer: {
		display: 'flex',
		// gridTemplateColumns: 'repeat(5, auto)',
		// gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
		gap: '20px',
		flexWrap: 'wrap',
	},
});

interface ComponentProps {
	status: string;
	onViewMore?: (taskId: string, pageNo: number, limit?: number) => void;
	hasMore: boolean;
	isVideosFetching: boolean;
}

const MAX_SELECTION_LIMIT = process.env.NEXT_PUBLIC_CURATE_POST_SELECTION_LIMIT || 10;

const SelectAllCheckbox = memo(({ className, id, ...rest }: IChecksProps) => (
	<div className='d-flex gap-1 flex-shrink-0 user-select-none'>
		<Checks
			id={id}
			type='checkbox'
			className={`w-16px h-16px cursor-pointer ${className}`}
			{...rest}
		/>
		<label htmlFor={id} className='cursor-pointer' style={{ lineHeight: '24px' }}>
			Select All
		</label>
	</div>
));

const selectAllInTask = (prevSelected: string[], videos: TClipItVideo[]) => {
	const newGroup = prevSelected || [];
	const selectedCount = newGroup.length;

	// Calculate how many videos can be selected within the limit
	const remainingSelectionCapacity = MAX_SELECTION_LIMIT - selectedCount;

	// If there's no room for more, do nothing
	if (remainingSelectionCapacity <= 0) return [...prevSelected];

	// Get the videos that haven't been selected yet
	const unselectedVideos = videos.filter((video) => !newGroup.includes(video.id));

	// Select the remaining videos within the limit
	const videosToSelect = unselectedVideos.slice(0, remainingSelectionCapacity);

	// Add the videos to the selection set
	videosToSelect.forEach((video) => newGroup.push(video.id));

	return [...newGroup];
};

const postSelectEvent = (status: string, videoIdsOrId: string | string[], checked: boolean) => {
	return {
		screen_name: 'Activity',
		status_type: getFilterStatusForEvent(status),
		view_type: 'Task View',
		selection_count: Array.isArray(videoIdsOrId) ? videoIdsOrId.length : 1,
		...(videoIdsOrId && Array.isArray(videoIdsOrId)
			? { video_ids: videoIdsOrId }
			: { video_id: videoIdsOrId }),
		check_type: checked,
	};
};

const genericPostEvent = (
	status: string,
	videoIds: string[],
	source: 'social_import' | 'upload' | 'clipit',
) => {
	return {
		status_type: getFilterStatusForEvent(status),
		source_type: source,
		screen_name: 'Activity',
		view_type: 'Task View',
		action_mode: videoIds.length > 1 ? 'bulk' : 'single',
		selection_count: videoIds.length,
		video_ids: videoIds,
	};
};

const toggleVideoSelection = (list: string[], id: string): string[] => {
	return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
};

export const SocialImportComponent = ({
	status,
	onViewMore,
	hasMore,
	isVideosFetching,
}: ComponentProps) => {
	const { track } = useRudderEvents();
	const classes = useStyles();
	const {
		videoDetailList,
		videosPaginationConfig,
		setVideoDetailList,
		reviewVideosGridView,
		reviewLoading,
		setIsRejectModal,
		isRejectModal,
		refetchData,
	} = useCurateActivityTimeline();
	const { setSelectedReasons, updateStats } = useCurateActivity();
	const router = useBrandRouter();
	const { setPostPaginationConfig, postPaginationConfig } = useCuratePostStore();
	const [selectedVideoIds, setSelectedVideoIds] = useState<string[]>([]);
	const [isMoveLoopVideoModalOpen, setIsMoveLoopVideoModalOpen] = useState(false);
	const [openSchedulePost, setOpenSchedulePost] = useState(false);
	const [openCancelScheduledPost, setOpenCancelScheduledPost] = useState(false);
	const [openPostNow, setOpenPostNow] = useState(false);
	const [isLoading, setIsLoading] = useState(false);

	const groupDetails = videoDetailList[0]?.loop || {};
	const selectedVideosCount = selectedVideoIds?.length || 0;
	const isMaxLimitReached = selectedVideosCount >= MAX_SELECTION_LIMIT;
	const isAllSelect = isMaxLimitReached || selectedVideosCount === videoDetailList.length;

	// Check if any of the selected videos are scheduled posts
	const isAnySelectedVideoScheduled = useMemo(() => {
		const selectedSet = new Set(selectedVideoIds);
		return videoDetailList.some((video) => selectedSet.has(video.id) && video.scheduled);
	}, [videoDetailList, selectedVideoIds]);

	if (isVideosFetching && videosPaginationConfig.pageNo === 0)
		return (
			<div className='text-center py-3'>
				<Spinner color='info' />
			</div>
		);

	return (
		<>
			<RejectLoopModalNew
				loopId={groupDetails?.id}
				isOpen={isRejectModal}
				setIsOpen={setIsRejectModal}
				selectedVideos={selectedVideoIds}
				isLoading={reviewLoading}
				onSuccess={() => {
					setSelectedVideoIds([]);
					track(
						'VideoRejected',
						genericPostEvent(status, selectedVideoIds, 'social_import'),
					);
				}}
				onFailure={() => {
					track(
						'RejectVideoFailed',
						genericPostEvent(status, selectedVideoIds, 'social_import'),
					);
				}}
			/>

			<SchedulePostModal
				source='activity'
				open={openSchedulePost}
				setOpen={setOpenSchedulePost}
				selectedVideoIds={selectedVideoIds}
				onResponse={async () => {
					await updateStats();
					await refetchData();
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
				isLoading={reviewLoading}
				onProceed={() => {
					reviewVideosGridView({
						loops: [{ loop_id: groupDetails?.id, videos: selectedVideoIds }],
						status: 'approve',
					});
				}}
			/>

			{/* Todo: Implement cancel schedule post pending flow */}
			<GenericModal
				config={modalConfigs.cancelScheduledPost}
				isOpen={openCancelScheduledPost}
				onClose={() => {
					setOpenCancelScheduledPost(false);
				}}
				isLoading={isLoading}
				onProceed={async () => {
					const payload = {
						videos: selectedVideoIds,
						posting: null,
					};

					try {
						setIsLoading(true);

						const res = await bulkPatchSchedulerAPI(payload);

						if (res.code === 200) {
							showNotification(
								<>
									<Icon icon='check' color='success' size='lg' className='me-2' />
									{schedulerMessages.postScheduling.cancelScheduledPost.success}
								</>,
								schedulerMessages.postScheduling.cancelScheduledPost.description,
							);

							setOpenCancelScheduledPost(false);

							await updateStats();
							await refetchData();
						}
					} catch (err) {
						console.log('err', err);
						showNotification(
							schedulerMessages.postScheduling.cancelScheduledPost.failed,
							'',
						);
					} finally {
						setIsLoading(false);
					}
				}}
			/>

			<div className='mb-3 d-flex justify-content-between'>
				{(status === 'pending' || status === 'rejected' || status === 'scheduled') && (
					<>
						{videoDetailList.length >= 1 && (
							<SelectAllCheckbox
								id={`${groupDetails?.id}-selectAll`}
								checked={isAllSelect}
								onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
									if (event.target.checked) {
										setSelectedVideoIds(
											selectAllInTask(selectedVideoIds, videoDetailList),
										);
									} else {
										setSelectedVideoIds([]);
									}
									track(
										'VideoSelected',
										postSelectEvent(
											status,
											selectAllInTask(selectedVideoIds, videoDetailList),
											event.target.checked,
										),
									);
								}}
							/>
						)}
						<MoveLoopVideoModal
							videoId={selectedVideoIds}
							modalStatus={isMoveLoopVideoModalOpen}
							setModalStatus={setIsMoveLoopVideoModalOpen}
							onSuccess={(arg) => {
								track('VideoMoved', {
									...genericPostEvent(status, selectedVideoIds, 'social_import'),
									moved_to: arg.groupId,
								});
								// Remove selected videos from the list
								setVideoDetailList((prevVideos) =>
									prevVideos.filter(
										(video) => !selectedVideoIds.includes(video.id),
									),
								);
							}}
							onFailure={(arg) => {
								track('MoveVideoFailed', {
									...genericPostEvent(status, selectedVideoIds, 'social_import'),
									moved_to: arg.groupId,
								});
							}}
							handleLastStepCompletion={() => {
								refetchData();
								setSelectedVideoIds([]);
							}}
						/>
					</>
				)}
				{hasMore && (
					<Button
						color='info'
						isLink
						className='fw-medium p-0 border-0 bg-transparent shadow-none d-flex justify-content-end w-100'
						isDisable={isVideosFetching}
						onClick={() => {
							onViewMore?.(
								videosPaginationConfig.taskId,
								(videosPaginationConfig.pageNo || 0) + 1,
								videosPaginationConfig.limit,
							);
						}}>
						{isVideosFetching ? 'Loading...' : 'View More'}
					</Button>
				)}
			</div>

			<div className={classes.postContainer}>
				{videoDetailList.map((video) => {
					const disabled = isMaxLimitReached && !selectedVideoIds.includes(video.id);
					return (
						<PostTileWrapper
							key={video.id}
							thumbnail={video.thumbnail}
							variant='CuratePost'>
							<CuratePostOverlay
								importSource='social-import'
								checkbox={{
									id: video.id,
									checked: selectedVideoIds.includes(video.id),
									onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
										setSelectedVideoIds(
											toggleVideoSelection(selectedVideoIds, video.id),
										);
										track(
											'VideoSelected',
											postSelectEvent(status, video.id, e.target.checked),
										);
									},
									disabled,
									showCheckbox:
										status === 'pending' ||
										status === 'rejected' ||
										status === 'scheduled',
								}}
								actionButton={{
									onClick: () => {
										setPostPaginationConfig({
											...postPaginationConfig,
											video_uuid: video.id,
											status_filter: status as
												| 'pending'
												| 'approved'
												| 'rejected'
												| 'scheduled',
										});

										track('VideoDetailViewed', {
											status_type: getFilterStatusForEvent(status),
											source_type: 'social_import',
											view_type: 'Task View',
											scheduler_attached: video.scheduled,
											video_id: video.id,
										});

										router.push(
											`${dashboardPagesMenu.curate.subMenu.viewPostDetails.path}?id=${video.id}&status=${status}&from_view=task_view`,
										);
									},
								}}
								postDetails={{
									status: video.status,
									restored: video.restored,
									scheduled: video.scheduled,
									community: video.community as any,
									group: video.loop as any,
									metadata: {
										avatar: video.source_brand.logo,
										description: video.description,
										isAvatar: false,
										title:
											video.destination_brand.nickname ||
											video.source_brand.name,
										subtitle: dayjs(video.created_at).format('DD MMM, YYYY'),
									},
								}}
							/>
						</PostTileWrapper>
					);
				})}
			</div>
			<VideoActionButtons
				status={status}
				selectedVideosCount={selectedVideosCount}
				reviewLoading={reviewLoading}
				onApprove={async () => {
					track(
						'PostVideoClicked',
						genericPostEvent(status, selectedVideoIds, 'social_import'),
					);
					reviewVideosGridView({
						loops: [{ loop_id: groupDetails?.id, videos: selectedVideoIds }],
						status: 'approve',
					});
				}}
				onMove={() => {
					track(
						'MoveVideoClicked',
						genericPostEvent(status, selectedVideoIds, 'social_import'),
					);
					setIsMoveLoopVideoModalOpen(true);
				}}
				onPostNow={() => {
					track(
						'PostVideoClicked',
						genericPostEvent(status, selectedVideoIds, 'social_import'),
					);
					setOpenPostNow(true);
				}}
				onSchedule={() => {
					setOpenSchedulePost(true);
				}}
				onCancelSchedule={() => {
					setOpenCancelScheduledPost(true);
				}}
				onReject={() => {
					track(
						'RejectVideoClicked',
						genericPostEvent(status, selectedVideoIds, 'social_import'),
					);
					setIsRejectModal(true);
					setSelectedReasons(new Set());
				}}
				onRestore={async () => {
					track(
						'RestoreVideoClicked',
						genericPostEvent(status, selectedVideoIds, 'social_import'),
					);
					reviewVideosGridView(
						{
							loops: [{ loop_id: groupDetails?.id, videos: selectedVideoIds }],
							status: 'restore',
						},
						(res) => {
							if (!res.success) {
								track(
									'VideoRestored',
									genericPostEvent(status, selectedVideoIds, 'social_import'),
								);
								return;
							}
							track(
								'RestoreVideoFailed',
								genericPostEvent(status, selectedVideoIds, 'social_import'),
							);
						},
					);
				}}
			/>
		</>
	);
};

export const UploadComponent = ({
	status,
	onViewMore,
	hasMore,
	isVideosFetching,
}: ComponentProps) => {
	const { track } = useRudderEvents();
	const classes = useStyles();
	const {
		videoDetailList,
		videosPaginationConfig,
		setVideoDetailList,
		reviewVideosGridView,
		reviewLoading,
		setIsRejectModal,
		isRejectModal,
		refetchData,
	} = useCurateActivityTimeline();
	const { setSelectedReasons, updateStats } = useCurateActivity();
	const { setPostPaginationConfig, postPaginationConfig } = useCuratePostStore();
	const router = useBrandRouter();
	const [selectedVideoIds, setSelectedVideoIds] = useState<string[]>([]);
	const [isMoveLoopVideoModalOpen, setIsMoveLoopVideoModalOpen] = useState(false);
	const [openSchedulePost, setOpenSchedulePost] = useState(false);
	const [openCancelScheduledPost, setOpenCancelScheduledPost] = useState(false);
	const [openPostNow, setOpenPostNow] = useState(false);
	const [isLoading, setIsLoading] = useState(false);

	const groupDetails = videoDetailList[0]?.loop || {};
	const selectedVideosCount = selectedVideoIds?.length || 0;
	const isMaxLimitReached = selectedVideosCount >= MAX_SELECTION_LIMIT;
	const isAllSelect = isMaxLimitReached || selectedVideosCount === videoDetailList.length;

	// Check if any of the selected videos are scheduled posts
	const isAnySelectedVideoScheduled = useMemo(() => {
		const selectedSet = new Set(selectedVideoIds);
		return videoDetailList.some((video) => selectedSet.has(video.id) && video.scheduled);
	}, [videoDetailList, selectedVideoIds]);

	if (isVideosFetching && videosPaginationConfig.pageNo === 0)
		return (
			<div className='text-center py-3'>
				<Spinner color='info' />
			</div>
		);

	return (
		<>
			<RejectLoopModalNew
				loopId={groupDetails?.id}
				isOpen={isRejectModal}
				setIsOpen={setIsRejectModal}
				selectedVideos={selectedVideoIds}
				isLoading={reviewLoading}
				onSuccess={() => {
					setSelectedVideoIds([]);
					track('VideoRejected', genericPostEvent(status, selectedVideoIds, 'upload'));
				}}
				onFailure={() => {
					track(
						'RejectVideoFailed',
						genericPostEvent(status, selectedVideoIds, 'upload'),
					);
				}}
			/>
			<SchedulePostModal
				source='activity'
				open={openSchedulePost}
				setOpen={setOpenSchedulePost}
				selectedVideoIds={selectedVideoIds}
				onResponse={async () => {
					await updateStats();
					await refetchData();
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
				isLoading={reviewLoading}
				onProceed={() => {
					reviewVideosGridView({
						loops: [{ loop_id: groupDetails?.id, videos: selectedVideoIds }],
						status: 'approve',
					});
				}}
			/>

			{/* Todo: Implement cancel schedule post pending flow */}
			<GenericModal
				config={modalConfigs.cancelScheduledPost}
				isOpen={openCancelScheduledPost}
				onClose={() => {
					setOpenCancelScheduledPost(false);
				}}
				isLoading={isLoading}
				onProceed={async () => {
					const payload = {
						videos: selectedVideoIds,
						posting: null,
					};

					try {
						setIsLoading(true);

						const res = await bulkPatchSchedulerAPI(payload);

						if (res.code === 200) {
							showNotification(
								<>
									<Icon icon='check' color='success' size='lg' className='me-2' />
									{schedulerMessages.postScheduling.cancelScheduledPost.success}
								</>,
								schedulerMessages.postScheduling.cancelScheduledPost.description,
							);

							setOpenCancelScheduledPost(false);

							await updateStats();
							await refetchData();
						}
					} catch (err) {
						console.log('err', err);
						showNotification(
							schedulerMessages.postScheduling.cancelScheduledPost.failed,
							'',
						);
					} finally {
						setIsLoading(false);
					}
				}}
			/>

			<div className='mb-3 d-flex justify-content-between'>
				{(status === 'pending' || status === 'rejected' || status === 'scheduled') && (
					<>
						{videoDetailList.length >= 1 && (
							<SelectAllCheckbox
								id={`${groupDetails?.id}-selectAll`}
								checked={isAllSelect}
								onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
									if (event.target.checked) {
										setSelectedVideoIds(
											selectAllInTask(selectedVideoIds, videoDetailList),
										);
									} else {
										setSelectedVideoIds([]);
									}
									track(
										'VideoSelected',
										postSelectEvent(
											status,
											selectAllInTask(selectedVideoIds, videoDetailList),
											event.target.checked,
										),
									);
								}}
							/>
						)}
						<MoveLoopVideoModal
							videoId={selectedVideoIds}
							// selectedVideosSize={selectedVideosCount}
							modalStatus={isMoveLoopVideoModalOpen}
							setModalStatus={setIsMoveLoopVideoModalOpen}
							onSuccess={(arg) => {
								track('VideoMoved', {
									...genericPostEvent(status, selectedVideoIds, 'upload'),
									moved_to: arg.groupId,
								});
								// Remove selected videos from the list
								setVideoDetailList((prevVideos) =>
									prevVideos.filter(
										(video) => !selectedVideoIds.includes(video.id),
									),
								);
							}}
							onFailure={(arg) => {
								track('MoveVideoFailed', {
									...genericPostEvent(status, selectedVideoIds, 'upload'),
									moved_to: arg.groupId,
								});
							}}
							handleLastStepCompletion={() => {
								refetchData();
								setSelectedVideoIds([]);
							}}
						/>
					</>
				)}
				{hasMore && (
					<Button
						color='info'
						isLink
						className='fw-medium p-0 border-0 bg-transparent shadow-none d-flex justify-content-end w-100'
						isDisable={isVideosFetching}
						onClick={() => {
							onViewMore?.(
								videosPaginationConfig.taskId,
								(videosPaginationConfig.pageNo || 0) + 1,
								videosPaginationConfig.limit,
							);
						}}>
						{isVideosFetching ? 'Loading...' : 'View More'}
					</Button>
				)}
			</div>
			<div className={classes.postContainer}>
				{videoDetailList.map((video) => {
					const disabled = isMaxLimitReached && !selectedVideoIds.includes(video.id);
					return (
						<PostTileWrapper variant='CuratePost' thumbnail={video.thumbnail}>
							<CuratePostOverlay
								importSource='uploads'
								checkbox={{
									id: video.id,
									checked: selectedVideoIds.includes(video.id),
									onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
										setSelectedVideoIds(
											toggleVideoSelection(selectedVideoIds, video.id),
										);
										track(
											'VideoSelected',
											postSelectEvent(status, video.id, e.target.checked),
										);
									},
									disabled,
									showCheckbox:
										status === 'pending' ||
										status === 'rejected' ||
										status === 'scheduled',
								}}
								actionButton={{
									onClick: () => {
										setPostPaginationConfig({
											...postPaginationConfig,
											video_uuid: video.id,
											status_filter: status as
												| 'pending'
												| 'approved'
												| 'rejected',
										});

										track('VideoDetailViewed', {
											status_type: getFilterStatusForEvent(status),
											source_type: 'upload',
											view_type: 'Task View',
											scheduler_attached: video.scheduled,
											video_id: video.id,
										});

										router.push(
											`${dashboardPagesMenu.curate.subMenu.viewPostDetails.path}?id=${video.id}&status=${status}&from_view=task_view`,
										);
									},
								}}
								postDetails={{
									status: video.status,
									restored: video.restored,
									scheduled: video.scheduled,
									community: {
										dp: video.community.profile_image,
										handle: video.community.handle,
										name: video.community.name,
										type: video.community.type,
									},
									group: {
										actions: video.loop.actions,
										name: video.loop.name,
									},
									metadata: {
										description: video.description,
										avatar: video.source_brand.logo,
										isAvatar: false,
										title:
											video.destination_brand.nickname ||
											video.source_brand.name,
										subtitle: dayjs(video.created_at).format('DD MMM, YYYY'),
									},
								}}
							/>
						</PostTileWrapper>
					);
				})}
			</div>
			<VideoActionButtons
				status={status}
				selectedVideosCount={selectedVideosCount}
				reviewLoading={reviewLoading}
				onApprove={async () => {
					track('PostVideoClicked', genericPostEvent(status, selectedVideoIds, 'upload'));
					reviewVideosGridView({
						loops: [{ loop_id: groupDetails?.id, videos: selectedVideoIds }],
						status: 'approve',
					});
				}}
				onMove={() => {
					track('MoveVideoClicked', genericPostEvent(status, selectedVideoIds, 'upload'));
					setIsMoveLoopVideoModalOpen(true);
				}}
				onSchedule={() => {
					setOpenSchedulePost(true);
				}}
				onPostNow={() => {
					track('PostVideoClicked', genericPostEvent(status, selectedVideoIds, 'upload'));
					setOpenPostNow(true);
				}}
				onCancelSchedule={() => {
					setOpenCancelScheduledPost(true);
				}}
				onReject={() => {
					track(
						'RejectVideoClicked',
						genericPostEvent(status, selectedVideoIds, 'upload'),
					);
					setIsRejectModal(true);
					setSelectedReasons(new Set());
				}}
				onRestore={async () => {
					track(
						'RestoreVideoClicked',
						genericPostEvent(status, selectedVideoIds, 'upload'),
					);
					reviewVideosGridView(
						{
							loops: [{ loop_id: groupDetails?.id, videos: selectedVideoIds }],
							status: 'restore',
						},
						(res) => {
							if (!res.success) {
								track(
									'VideoRestored',
									genericPostEvent(status, selectedVideoIds, 'upload'),
								);
								return;
							}
							track(
								'RestoreVideoFailed',
								genericPostEvent(status, selectedVideoIds, 'upload'),
							);
						},
					);
				}}
			/>
		</>
	);
};

export const ClipItComponent = ({
	status,
	onViewMore,
	hasMore,
	isVideosFetching,
}: ComponentProps) => {
	const { track } = useRudderEvents();
	const classes = useStyles();
	const {
		videoDetailList,
		videosPaginationConfig,
		setVideoDetailList,
		reviewVideosGridView,
		reviewLoading,
		setIsRejectModal,
		isRejectModal,
		refetchData,
	} = useCurateActivityTimeline();
	const { setSelectedReasons, updateStats } = useCurateActivity();
	const router = useBrandRouter();
	const { setPostPaginationConfig, postPaginationConfig } = useCuratePostStore();
	const [selectedVideoIds, setSelectedVideoIds] = useState<string[]>([]);
	const [isMoveLoopVideoModalOpen, setIsMoveLoopVideoModalOpen] = useState(false);
	const [openSchedulePost, setOpenSchedulePost] = useState(false);
	const [openCancelScheduledPost, setOpenCancelScheduledPost] = useState(false);
	const [openPostNow, setOpenPostNow] = useState(false);
	const [isLoading, setIsLoading] = useState(false);

	const groupDetails = videoDetailList[0]?.loop || {};
	const selectedVideosCount = selectedVideoIds?.length || 0;
	const isMaxLimitReached = selectedVideosCount >= MAX_SELECTION_LIMIT;
	const isAllSelect = isMaxLimitReached || selectedVideosCount === videoDetailList.length;

	// Check if any of the selected videos are scheduled posts
	const isAnySelectedVideoScheduled = useMemo(() => {
		const selectedSet = new Set(selectedVideoIds);
		return videoDetailList.some((video) => selectedSet.has(video.id) && video.scheduled);
	}, [videoDetailList, selectedVideoIds]);

	if (isVideosFetching && videosPaginationConfig.pageNo === 0)
		return (
			<div className='text-center py-3'>
				<Spinner color='info' />
			</div>
		);

	return (
		<>
			<RejectLoopModalNew
				loopId={groupDetails?.id}
				isOpen={isRejectModal}
				setIsOpen={setIsRejectModal}
				selectedVideos={selectedVideoIds}
				isLoading={reviewLoading}
				onSuccess={() => {
					setSelectedVideoIds([]);
					track('VideoRejected', genericPostEvent(status, selectedVideoIds, 'clipit'));
				}}
				onFailure={() => {
					track(
						'RejectVideoFailed',
						genericPostEvent(status, selectedVideoIds, 'clipit'),
					);
				}}
			/>

			<SchedulePostModal
				source='activity'
				open={openSchedulePost}
				setOpen={setOpenSchedulePost}
				selectedVideoIds={selectedVideoIds}
				onResponse={async () => {
					await updateStats();
					await refetchData();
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
				isLoading={reviewLoading}
				onProceed={() => {
					reviewVideosGridView({
						loops: [{ loop_id: groupDetails?.id, videos: selectedVideoIds }],
						status: 'approve',
					});
				}}
			/>

			{/* Todo: Implement cancel schedule post pending flow */}
			<GenericModal
				config={modalConfigs.cancelScheduledPost}
				isOpen={openCancelScheduledPost}
				onClose={() => {
					setOpenCancelScheduledPost(false);
				}}
				isLoading={isLoading}
				onProceed={async () => {
					const payload = {
						videos: selectedVideoIds,
						posting: null,
					};

					try {
						setIsLoading(true);

						const res = await bulkPatchSchedulerAPI(payload);

						if (res.code === 200) {
							showNotification(
								<>
									<Icon icon='check' color='success' size='lg' className='me-2' />
									{schedulerMessages.postScheduling.cancelScheduledPost.success}
								</>,
								schedulerMessages.postScheduling.cancelScheduledPost.description,
							);

							setOpenCancelScheduledPost(false);

							await updateStats();
							await refetchData();
						}
					} catch (err) {
						console.log('err', err);
						showNotification(
							schedulerMessages.postScheduling.cancelScheduledPost.failed,
							'',
						);
					} finally {
						setIsLoading(false);
					}
				}}
			/>

			{(status === 'pending' || status === 'rejected' || status === 'scheduled') && (
				<div className='mb-3 d-flex justify-content-between'>
					{videoDetailList.length >= 1 && (
						<SelectAllCheckbox
							id={`${groupDetails?.id}-selectAll`}
							checked={isAllSelect}
							onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
								if (event.target.checked) {
									setSelectedVideoIds(
										selectAllInTask(selectedVideoIds, videoDetailList),
									);
								} else {
									setSelectedVideoIds([]);
								}
								track(
									'VideoSelected',
									postSelectEvent(
										status,
										selectAllInTask(selectedVideoIds, videoDetailList),
										event.target.checked,
									),
								);
							}}
						/>
					)}
					<MoveLoopVideoModal
						videoId={selectedVideoIds}
						modalStatus={isMoveLoopVideoModalOpen}
						setModalStatus={setIsMoveLoopVideoModalOpen}
						onSuccess={(arg) => {
							track('VideoMoved', {
								...genericPostEvent(status, selectedVideoIds, 'clipit'),
								moved_to: arg.groupId,
							});
							// Remove selected videos from the list
							setVideoDetailList((prevVideos) =>
								prevVideos.filter((video) => !selectedVideoIds.includes(video.id)),
							);
						}}
						onFailure={(arg) => {
							track('MoveVideoFailed', {
								...genericPostEvent(status, selectedVideoIds, 'clipit'),
								moved_to: arg.groupId,
							});
						}}
						handleLastStepCompletion={() => {
							refetchData();
							setSelectedVideoIds([]);
						}}
					/>
					{hasMore && (
						<Button
							color='info'
							isLink
							className='fw-medium p-0'
							isDisable={isVideosFetching}
							onClick={() => {
								onViewMore?.(
									videosPaginationConfig.taskId,
									(videosPaginationConfig.pageNo || 0) + 1,
									videosPaginationConfig.limit,
								);
							}}>
							{isVideosFetching ? 'Loading...' : 'View More'}
						</Button>
					)}
				</div>
			)}
			<div className={classes.postContainer}>
				{videoDetailList.map((video) => {
					const disabled = isMaxLimitReached && !selectedVideoIds.includes(video.id);

					return (
						<PostTileWrapper
							key={video.id}
							thumbnail={video.thumbnail}
							variant='CuratePost'>
							<CuratePostOverlay
								importSource='clipit'
								checkbox={{
									id: video.id,
									checked: selectedVideoIds.includes(video.id),
									onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
										setSelectedVideoIds(
											toggleVideoSelection(selectedVideoIds, video.id),
										);
										track(
											'VideoSelected',
											postSelectEvent(status, video.id, e.target.checked),
										);
									},
									disabled,
									showCheckbox:
										status === 'pending' ||
										status === 'rejected' ||
										status === 'scheduled',
								}}
								actionButton={{
									onClick: () => {
										setPostPaginationConfig({
											...postPaginationConfig,
											video_uuid: video.id,
											status_filter: status as
												| 'pending'
												| 'approved'
												| 'rejected'
												| 'scheduled',
										});

										track('VideoDetailViewed', {
											status_type: getFilterStatusForEvent(status),
											source_type: 'clipit',
											view_type: 'Task View',
											scheduler_attached: video.scheduled,
											video_id: video.id,
										});

										router.push(
											`${dashboardPagesMenu.curate.subMenu.viewPostDetails.path}?id=${video.id}&status=${status}&from_view=task_view`,
										);
									},
								}}
								postDetails={{
									status: video.status,
									duration: video.duration,
									restored: video.restored,
									scheduled: video.scheduled,
									viralScore: video.viral_score,
									community: {
										dp: video.community.profile_image,
										handle: video.community.handle,
										name: video.community.name,
										type: video.community.type,
									},
									group: {
										actions: video.loop.actions,
										name: video.loop.name,
									},
								}}
							/>
						</PostTileWrapper>
					);
				})}
			</div>
			<VideoActionButtons
				status={status}
				selectedVideosCount={selectedVideosCount}
				reviewLoading={reviewLoading}
				onApprove={async () => {
					track('PostVideoClicked', genericPostEvent(status, selectedVideoIds, 'clipit'));
					reviewVideosGridView({
						loops: [{ loop_id: groupDetails?.id, videos: selectedVideoIds }],
						status: 'approve',
					});
				}}
				onMove={() => {
					track('MoveVideoClicked', genericPostEvent(status, selectedVideoIds, 'clipit'));
					setIsMoveLoopVideoModalOpen(true);
				}}
				onSchedule={() => {
					setOpenSchedulePost(true);
				}}
				onPostNow={() => {
					track('PostVideoClicked', genericPostEvent(status, selectedVideoIds, 'clipit'));
					setOpenPostNow(true);
				}}
				onCancelSchedule={() => {
					setOpenCancelScheduledPost(true);
				}}
				onReject={() => {
					track(
						'RejectVideoClicked',
						genericPostEvent(status, selectedVideoIds, 'clipit'),
					);
					setIsRejectModal(true);
					setSelectedReasons(new Set());
				}}
				onRestore={async () => {
					track(
						'RestoreVideoClicked',
						genericPostEvent(status, selectedVideoIds, 'clipit'),
					);
					reviewVideosGridView(
						{
							loops: [{ loop_id: groupDetails?.id, videos: selectedVideoIds }],
							status: 'restore',
						},
						(res) => {
							if (!res.success) {
								track(
									'VideoRestored',
									genericPostEvent(status, selectedVideoIds, 'clipit'),
								);
								return;
							}
							track(
								'RestoreVideoFailed',
								genericPostEvent(status, selectedVideoIds, 'clipit'),
							);
						},
					);
				}}
			/>
		</>
	);
};
