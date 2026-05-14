'use client';

import React, { useCallback, useContext, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useBrandRouter } from '@hooks/useBrandRouter';
import {
	postReviewVideosAPI,
	ReviewVideosParaType,
} from '@common/partial/OnboardSteps/BuildCommunities/api';
import showNotification from '@components/extras/showNotification';
import Icon from '@components/icon/Icon';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { fetchCommunities, fetchCommunityDetails, fetchStats } from './helpers';
import type {
	TCommunity,
	TCommunityDetails,
	TCurateContext,
	TFilterConfig,
	TGroupActionLoading,
	TSelectedVideos,
	TStatItem,
	TVideo,
	TVideoStatus,
} from './types';
import { dashboardPagesMenu } from '../../../../../menu';
import { DEFAULT_FILTER_CONFIG } from './constant';

const MAX_SELECTION_LIMIT = process.env.NEXT_PUBLIC_CURATE_POST_SELECTION_LIMIT || 10;

const CurateContext = React.createContext<TCurateContext | undefined>(undefined);

export const CurateActivityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
	const router = useBrandRouter();
	const { track } = useRudderEvents();
	const { id } = router.query;
	const searchParams = useSearchParams();
	const [stats, setStats] = useState<TStatItem[]>([]);
	const [communities, setCommunities] = useState<TCommunity[]>([]);
	const [communityDetails, setCommunityDetails] = useState<TCommunityDetails | null>(null);
	const [filterConfig, setFilterConfig] = useState<TFilterConfig>(DEFAULT_FILTER_CONFIG);
	const [fetchingCommunityDetails, setFetchingCommunityDetails] = useState<boolean>(false);
	const [groupActionLoading, setGroupActionLoading] = useState<TGroupActionLoading>({});
	const [isRejectModal, setIsRejectModal] = useState(false);
	const [selectedReasons, setSelectedReasons] = useState<Set<string>>(new Set());
	const [selectedVideos, setSelectedVideos] = useState<TSelectedVideos>({});

	// Centralized abort controller management
	const communityDetailsControllerRef = React.useRef<AbortController | null>(null);
	const communitiesControllerRef = React.useRef<AbortController | null>(null);

	// Request tracking to prevent race conditions
	const communityDetailsRequestIdRef = React.useRef(0);
	// const communitiesRequestIdRef = React.useRef(0);

	// Helper to get a new controller and abort any previous request
	const getNewController = React.useCallback(
		(ref: React.MutableRefObject<AbortController | null>) => {
			if (ref.current) {
				ref.current.abort();
			}
			const controller = new AbortController();
			ref.current = controller;
			return controller;
		},
		[],
	);

	// Cleanup on unmount
	React.useEffect(() => {
		const communityDetailsController = communityDetailsControllerRef.current;
		const communitiesController = communitiesControllerRef.current;

		return () => {
			if (communityDetailsController) {
				communityDetailsController.abort();
			}
			if (communitiesController) {
				communitiesController.abort();
			}
		};
	}, []);

	/* ----- APIs ----- */
	const updateStats = useCallback(async () => {
		try {
			const response = await fetchStats();
			const { inprogress, pending, approved, rejected, scheduled } = response;
			setStats([
				{ label: 'Awaiting approval', count: pending ?? 0 },
				{ label: 'Processing', count: inprogress ?? 0 },
				{ label: 'Scheduled', count: scheduled ?? 0 },
				{ label: 'Approved', count: approved ?? 0 },
				{ label: 'Rejected', count: rejected ?? 0 },
			]);
		} catch (error) {
			setStats([
				{ label: 'Awaiting approval', count: 0 },
				{ label: 'Processing', count: 0 },
				{ label: 'Scheduled', count: 0 },
				{ label: 'Approved', count: 0 },
				{ label: 'Rejected', count: 0 },
			]);
		}
	}, []);

	const updateCommunitiesList = useCallback(
		async (payload: Partial<TFilterConfig> & Pick<TFilterConfig, 'statusFilter'>) => {
			try {
				const controller = getNewController(communitiesControllerRef);
				const response = await fetchCommunities(
					{
						statusFilter: payload.statusFilter,
						appFilter: payload.appFilter ?? null,
					},
					{ signal: controller.signal },
				);
				setCommunities(response);
				return response;
			} catch (error: any) {
				if (error.name === 'AbortError' || error.name === 'CanceledError') {
					return [];
				}
				console.error('[updateCommunitiesList] Error:', error);
				setCommunities([]);
				return [];
			}
		},
		[getNewController],
	);

	const updateCommunityDetails = useCallback(
		async (payload: TFilterConfig) => {
			// Increment request ID to track this as the latest request
			communityDetailsRequestIdRef.current += 1;
			const currentRequestId = communityDetailsRequestIdRef.current;

			try {
				if (!payload.communityId) {
					setCommunityDetails(null);
					return;
				}
				const controller = getNewController(communityDetailsControllerRef);
				const response = await fetchCommunityDetails(payload, {
					signal: controller.signal,
				});

				// Only update state if this is still the latest request
				if (currentRequestId === communityDetailsRequestIdRef.current) {
					setCommunityDetails(response);
				}
			} catch (error: any) {
				if (error.name === 'AbortError' || error.name === 'CanceledError') {
					return;
				}
				// Only clear details if this is the latest request
				if (currentRequestId === communityDetailsRequestIdRef.current) {
					setCommunityDetails(null);
				}
				console.error(
					`[updateCommunityDetails] Error in request #${currentRequestId}:`,
					error,
				);
			}
		},
		[getNewController],
	);

	/* ----- HELPERS ----- */

	// Function to toggle video selection within a group using Set
	const toggleVideoSelection = useCallback((groupId: string, postId: string) => {
		setSelectedVideos((prevSelected) => {
			const group = prevSelected[groupId] || new Set();
			const newGroup = new Set(group); // Copy the current Set to avoid mutation

			if (newGroup.has(postId)) {
				newGroup.delete(postId); // Remove if already selected
			} else {
				newGroup.add(postId); // Add if not selected
			}

			return { ...prevSelected, [groupId]: newGroup };
		});
	}, []);

	// Function to clear selections for a specific group
	const clearGroupSelection = useCallback((groupId: string) => {
		setSelectedVideos((prevSelected) => {
			const newSelected = { ...prevSelected };
			delete newSelected[groupId]; // Clear selected videos for this group
			return newSelected;
		});
	}, []);

	// Function to select all posts in a group
	const selectAllInGroup = useCallback((groupId: string, videos: TVideo[]) => {
		setSelectedVideos((prevSelected) => {
			const newGroup = new Set(prevSelected[groupId] || []);
			const selectedCount = newGroup.size;

			// Calculate how many videos can be selected within the limit
			const remainingSelectionCapacity = MAX_SELECTION_LIMIT - selectedCount;

			// If there's no room for more, do nothing
			if (remainingSelectionCapacity <= 0) return prevSelected;

			// Get the videos that haven't been selected yet
			const unselectedVideos = videos.filter((video) => !newGroup.has(video.id));

			// Select the remaining videos within the limit
			const videosToSelect = unselectedVideos.slice(0, remainingSelectionCapacity);

			// Add the videos to the selection set
			videosToSelect.forEach((video) => newGroup.add(video.id));

			return { ...prevSelected, [groupId]: newGroup };
		});
	}, []);

	// Function to deselect all posts in a group
	const deselectAllInGroup = useCallback((groupId: string) => {
		setSelectedVideos((prevSelected) => {
			const newSelected = { ...prevSelected };
			delete newSelected[groupId]; // Clear all selected posts in this group
			return newSelected;
		});
	}, []);

	// Function to get the selected videos for a specific group
	const getGroupSelection = useCallback(
		(groupId: string): Set<string> => {
			return selectedVideos[groupId] || new Set(); // Return a Set of selected post_ids for this group
		},
		[selectedVideos],
	);

	// Function to check if the maximum selection limit is reached
	const isMaxSelectionReached = useCallback(
		(groupId: string): boolean => {
			const selectedCount = (selectedVideos[groupId] || new Set()).size;
			return selectedCount >= MAX_SELECTION_LIMIT;
		},
		[selectedVideos],
	);

	const navigateCommunity = useCallback(
		(direction: 'next' | 'previous') => {
			const communityId = filterConfig ? filterConfig.communityId : null;
			if (!communityId || communities.length === 0) return communityId;

			const currentIndex = communities.findIndex((community) => community.id === communityId);

			if (currentIndex === -1) return communityId;

			const targetIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;

			if (targetIndex < 0 || targetIndex >= communities.length) return communityId;

			return communities[targetIndex].id || null;
		},
		[filterConfig, communities],
	);

	const appendVideosToGroup = useCallback(
		(targetGroupId: string, videoStatus: TVideoStatus, newVideos: TVideo[]) => {
			setCommunityDetails((previousDetails) => {
				if (!previousDetails) return previousDetails;

				const updatedGroup = previousDetails.loops.map((existingGroup) => {
					if (existingGroup.id !== targetGroupId) return existingGroup;

					const mergedVideosByStatus = {
						...existingGroup.videos,
						[videoStatus]: [...existingGroup.videos[videoStatus], ...newVideos],
					};

					return {
						...existingGroup,
						videos: mergedVideosByStatus,
					};
				});

				return {
					...previousDetails,
					loops: updatedGroup,
				};
			});
		},
		[],
	);

	const deletePendingVideosFromGroup = useCallback(
		(targetGroupId: string, videoIdsToDelete: string[]) => {
			setCommunityDetails((previousDetails) => {
				if (!previousDetails) return previousDetails;

				const updatedLoops = previousDetails.loops.map((existingGroup) => {
					if (existingGroup.id !== targetGroupId) return existingGroup;

					const deleteCount = videoIdsToDelete.length;

					// ✅ Remove videos from pending AND rejected
					const remainingPending = existingGroup.videos.pending.filter(
						(video) => !videoIdsToDelete.includes(video.id),
					);

					const remainingRejected = existingGroup.videos.rejected.filter(
						(video) => !videoIdsToDelete.includes(video.id),
					);

					return {
						...existingGroup,
						videos: {
							...existingGroup.videos,
							pending: remainingPending,
							rejected: remainingRejected,
						},
						no_of_videos: {
							...existingGroup.no_of_videos,
							pending: Math.max(existingGroup.no_of_videos.pending - deleteCount, 0),
							rejected: Math.max(
								existingGroup.no_of_videos.rejected - deleteCount,
								0,
							),
						},
					};
				});

				return {
					...previousDetails,
					loops: updatedLoops,
				};
			});
		},
		[],
	);

	const handleSchedulePost = useCallback(
		async (targetGroupId: string, videoIds: string[]) => {
			setCommunityDetails((prev) => {
				if (!prev) return prev;

				return {
					...prev,
					loops: prev.loops.map((group) => {
						if (group.id !== targetGroupId) return group;

						// how many pending videos are being scheduled
						const scheduledCount = group.videos.pending.filter((video) =>
							videoIds.includes(video.id),
						).length;

						return {
							...group,
							videos: {
								...group.videos,
								pending: group.videos.pending.map((video) =>
									videoIds.includes(video.id)
										? { ...video, scheduled: true }
										: video,
								),
							},
							no_of_videos: {
								...group.no_of_videos,
								scheduled: (group.no_of_videos.scheduled ?? 0) + scheduledCount,
							},
						};
					}),
				};
			});
			await updateStats();
		},
		[updateStats],
	);

	const handleCancelSchedulePost = useCallback(
		async (targetGroupId: string, videoIds: string[]) => {
			setCommunityDetails((prev) => {
				if (!prev) return prev;

				return {
					...prev,
					loops: prev.loops.map((group) => {
						if (group.id !== targetGroupId) return group;

						// videos currently scheduled that we are cancelling
						const videosToCancel = group.videos.scheduled.filter((video) =>
							videoIds.includes(video.id),
						);

						if (videosToCancel.length === 0) return group;

						return {
							...group,
							videos: {
								...group.videos,
								// ❌ remove from scheduled
								scheduled: group.videos.scheduled.filter(
									(video) => !videoIds.includes(video.id),
								),

								// ✅ add back to pending (unscheduled state)
								pending: [
									...group.videos.pending,
									...videosToCancel.map((video) => ({
										...video,
										scheduled: false,
										posting: null,
									})),
								],
							},
							no_of_videos: {
								...group.no_of_videos,
								scheduled: Math.max(
									(group.no_of_videos.scheduled ?? 0) - videosToCancel.length,
									0,
								),
								// pending:
								// 	(group.no_of_videos.pending ?? 0) + videosToCancel.length,
							},
						};
					}),
				};
			});

			// refresh top stats
			await updateStats();
			// eslint-disable-next-line @typescript-eslint/no-use-before-define
			await updateCommunityIfNeeded(videoIds);
		},
		[updateStats],
	);

	const handleVideoReviewFailed = (groupId: string) => {
		// Todo: Add proper error message from API response
		showNotification(
			<>
				<Icon icon='ErrorOutline' color='danger' size='lg' className='me-2' /> An error
				occurred
			</>,
			'Please try again later.',
		);

		setGroupActionLoading((prev) => ({
			...prev,
			[groupId]: { loading: false, status: null },
		}));
	};

	const isGroupReadyForReview = useCallback(
		(targetReviewCount: number): boolean => {
			// Return false if `communityDetails` or `statusFilter` are not defined
			if (!communityDetails || !filterConfig?.statusFilter) return false;

			// Extract the first group in `loops` (only relevant if there is exactly one group)
			const [firstGroup] = communityDetails.loops;

			// Return false if there is more than one group (only process single group scenario)
			if (communityDetails.loops.length !== 1) return false;

			// Get the number of posts based on the current status filter
			// @ts-ignore
			const availablePosts = firstGroup?.no_of_videos[filterConfig?.statusFilter] || 0;

			// Return true if the available posts match the target review count, otherwise false
			return availablePosts <= targetReviewCount;
		},
		[communityDetails, filterConfig],
	);

	const updateCommunityIfNeeded = useCallback(
		async (videoIds: string[]) => {
			// Check if `reviewData.videos` is an array and the group is ready for review
			if (Array.isArray(videoIds) && isGroupReadyForReview(videoIds.length || 0)) {
				// Attempt to update the communities list using the current filter configuration
				const communitiesRes = await updateCommunitiesList(filterConfig);

				// If communities are found, set the community ID in the payload and update the community details
				if (communitiesRes.length > 0) {
					const payload = { ...filterConfig, communityId: communitiesRes[0].id };
					await updateCommunityDetails(payload);
					// Update community_id in the filter configuration to avoid breaking next/previous functionality
					setFilterConfig(payload);
				} else {
					// If no communities are found, clear the community details
					setCommunityDetails(null);
					setFilterConfig((previous) => ({ ...previous, communityId: null }));
				}
			} else {
				// If the group isn't ready for review or `videos` is not an array, update community details directly
				await updateCommunityDetails(filterConfig);
			}
		},
		[filterConfig, isGroupReadyForReview, updateCommunitiesList, updateCommunityDetails],
	);

	const genericPostEvent = useCallback(
		(eventName: string, reviewData: Record<string, any>, trackEventData?: any) => {
			track(eventName, {
				source_type: 'Community View', // Static source type
				status_type: trackEventData?.status,
				action_mode: 'bulk',
				selection_count: reviewData.videos.length,
				screen_name: 'Activity',
				view_type: 'Community View',
				video_ids: reviewData.videos,
			});
		},
		[track],
	);

	const postReviewVideos = useCallback(
		async (
			reviewData: ReviewVideosParaType<'approve' | 'reject' | 'restore'>,
			trackEventData?: { status: string },
		) => {
			const errorEventMap = {
				approve: 'VideoFailed',
				reject: 'RejectVideoFailed',
				restore: 'RestoreVideoFailed',
			};

			const countKeyMap = {
				approve: 'approved_count' as const,
				reject: 'rejected_count' as const,
				restore: 'restored_count' as const,
			};

			const successEventMap = {
				approve: 'VideoPosted',
				reject: 'VideoRejected',
				restore: 'VideoRestored',
			};

			const trackErrorEvent = () => {
				genericPostEvent(errorEventMap[reviewData.status], reviewData, trackEventData);
			};

			try {
				const response = await postReviewVideosAPI(reviewData);

				if (response?.code !== 200) {
					trackErrorEvent();
					return { success: false, ...response };
				}

				const countKey = countKeyMap[reviewData.status];
				const count = response?.data?.[countKey] ?? 0;

				if (count > 0) {
					genericPostEvent(
						successEventMap[reviewData.status],
						reviewData,
						trackEventData,
					);
				} else if (reviewData.status === 'approve') {
					genericPostEvent(errorEventMap.approve, reviewData, trackEventData);
				}

				return { success: true, ...response };
			} catch (error: any) {
				trackErrorEvent();
				return { success: false };
			}
		},
		[genericPostEvent],
	);

	const handleVideoReview = useCallback(
		async (
			reviewData: ReviewVideosParaType<'approve' | 'reject' | 'restore'>,
			trackEventData?: { status: string },
			callback?: ({ success }: { success: boolean }) => void,
		) => {
			const groupId = reviewData.loopId;

			try {
				setGroupActionLoading((prev) => ({
					...prev,
					[groupId]: {
						loading: true,
						status: reviewData.status,
					},
				}));

				const response = await postReviewVideos(reviewData, trackEventData);

				// Invoke the callback with the success status of the review action
				callback?.({ success: response.success });

				if (response?.code !== 200) {
					handleVideoReviewFailed(groupId);
					return;
				}

				// Update stats counts and community details once happen any action on video (e.g. Approve, Restore, Reject)
				await updateStats();
				await updateCommunityIfNeeded(reviewData.videos);

				if (reviewData.status === 'approve' && response?.data?.approved_count > 0) {
					showNotification(
						<>
							<Icon icon='Check' color='success' size='lg' className='me-2' /> Video
							has been posted!
						</>,
						<>
							Your video has been posted{' '}
							<Link
								href={router.generatePath(dashboardPagesMenu.curate.path)}
								className='text-white ms-1'>
								Go to Activity
							</Link>
						</>,
					);
				}
				if (reviewData.status === 'approve' && response?.data?.approved_count === 0) {
					showNotification(
						'Failed to approve video.',
						'Your video is not approved, please try again later',
					);
				}
				if (reviewData.status === 'restore' && response?.data?.restored_count > 0) {
					showNotification(
						<>
							<Icon icon='Check' color='success' size='lg' className='me-2' /> Videos
							have been restored
						</>,
						<>
							Selected videos have been restored, to approve posts{' '}
							<Link
								href={router.generatePath(dashboardPagesMenu.curate.path)}
								className='text-white'>
								Go to Activity
							</Link>
						</>,
					);
				}
				if (reviewData.status === 'reject' && response?.data?.rejected_count > 0) {
					showNotification(
						<>
							<Icon icon='Check' color='success' size='lg' className='me-2' /> Video
							has been rejected
						</>,
						<>
							Video has been rejected and your feedback has been submitted{' '}
							<Link
								href={router.generatePath(dashboardPagesMenu.curate.path)}
								className='text-white'>
								Go to Activity
							</Link>
						</>,
					);
					if (id) {
						const currentParams = new URLSearchParams(searchParams.toString());
						currentParams.set('status', 'rejected');
						router.replace(`?${currentParams.toString()}`);
					}
				}
			} catch (error) {
				console.error('Error during video review:', error);
				handleVideoReviewFailed(groupId);
			} finally {
				setGroupActionLoading((prev) => ({
					...prev,
					[groupId]: {
						loading: false,
						status: reviewData.status,
					},
				}));
				setSelectedReasons(new Set());
				setIsRejectModal(false);
				clearGroupSelection(groupId);
			}
		},
		[
			postReviewVideos,
			updateStats,
			updateCommunityIfNeeded,
			id,
			searchParams,
			router,
			clearGroupSelection,
		],
	);

	const updateGroupInfo = useCallback(
		(updatedData: Partial<{ name: string; description: string }> & { id: string }) => {
			const { id: groupId, name, description } = updatedData;

			setCommunityDetails((prevDetails) => {
				if (!prevDetails) return prevDetails;

				return {
					...prevDetails,
					loops: prevDetails.loops.map((loop) =>
						loop.id === groupId
							? {
									...loop,
									name: name ?? loop.name,
									description: description ?? loop.description,
								}
							: loop,
					),
				};
			});
		},
		[],
	);

	const resetStore = useCallback(() => {
		setStats([]);
		setSelectedVideos({});
		setCommunities([]);
		setFilterConfig({ ...DEFAULT_FILTER_CONFIG });
		setCommunityDetails(null);
	}, []);

	/* ----- VALUES ----- */
	const value = useMemo(
		() => ({
			/* States */
			stats,
			setStats,
			communities,
			setCommunities,
			filterConfig,
			setFilterConfig,
			communityDetails,
			setCommunityDetails,
			fetchingCommunityDetails,
			setFetchingCommunityDetails,
			selectedVideos,
			setSelectedVideos,

			/* Group Action */
			groupActionLoading,
			setGroupActionLoading,

			/* Reject Modal State */
			isRejectModal,
			setIsRejectModal,

			/* selected rejected reason */
			selectedReasons,
			setSelectedReasons,

			/* Helpers */
			navigateCommunity,
			appendVideosToGroup,
			deletePendingVideosFromGroup,
			handleSchedulePost,
			handleCancelSchedulePost,
			handleVideoReview,
			updateGroupInfo,
			toggleVideoSelection,
			clearGroupSelection,
			selectAllInGroup,
			deselectAllInGroup,
			getGroupSelection,
			isMaxSelectionReached,
			resetStore,

			/* APIs */
			updateStats,
			updateCommunitiesList,
			updateCommunityDetails,
			updateCommunityIfNeeded,
		}),
		[
			stats,
			communities,
			filterConfig,
			communityDetails,
			fetchingCommunityDetails,
			selectedVideos,
			groupActionLoading,
			isRejectModal,
			selectedReasons,
			navigateCommunity,
			appendVideosToGroup,
			deletePendingVideosFromGroup,
			handleSchedulePost,
			handleCancelSchedulePost,
			handleVideoReview,
			updateGroupInfo,
			toggleVideoSelection,
			clearGroupSelection,
			selectAllInGroup,
			deselectAllInGroup,
			getGroupSelection,
			isMaxSelectionReached,
			updateStats,
			updateCommunitiesList,
			updateCommunityDetails,
			updateCommunityIfNeeded,
			resetStore,
		],
	);

	return <CurateContext.Provider value={value}>{children}</CurateContext.Provider>;
};

export function useCurateActivity() {
	const context = useContext(CurateContext);
	if (!context) {
		throw new Error('useTheme must be used within a ThemeProvider');
	}
	return context;
}
