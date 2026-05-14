import { create } from 'zustand';
import showNotification from '@components/extras/showNotification';
import { updateImageLinks } from '@common/function/linkoutsUtils';
import { CommunityType, TActivityMatrix, TLinkouts, TSocialDetails, VideoType } from './types';
import {
	getMoreVideosAPI,
	postReviewVideosAPI,
	eeGetActivityStatsAPI,
	eeUpdateLinkoutsAPI,
	eeDeleteLinkoutsAPI,
} from './api';

type ReviewVideosParaType<T extends 'approve' | 'reject'> = (T extends 'approve'
	? { status: T }
	: { status: T; rejectReason: string }) & {
	loopId: string;
	videos: string[];
};

type CommunityListType = Array<
	Pick<CommunityType, 'id' | 'handle' | 'name' | 'profile_image'> & {
		status: boolean;
		is_new: boolean;
	}
>;
type States = {
	selectedVideos: Record<string, Set<string>>;
	isAllVideosSelected: Record<string, boolean>;
	communityList: CommunityListType;
	currentCommunityId: string;
	currentCommunityDetails: CommunityType | null;
	processingLoops: Set<string>;
	freezedCommunity: Record<string, string[]>;
	socialDetails: TSocialDetails | null;
	activityMatrix: TActivityMatrix[];
	isCommunityCreateError: boolean;
	communityListForSearch: CommunityListType;
};

type Actions = {
	setCommunityList: (communityList: CommunityListType) => void;
	setCurrentCommunityId: (id: string) => void;
	toggleSelectedVideo: (loopId: string, videoIds: string) => void;
	selectAll: (loopId: string, videoIds: string[]) => void;
	setCurrentCommunityDetails: (detail: CommunityType) => void;
	addMoreVideos: (
		loopId: string,
		status: 'pending' | 'approved' | 'rejected',
		videos: VideoType[],
	) => void;
	updateCurrentCommunityDetails: (details: Partial<CommunityType>) => void;
	updateLoopDetails: (
		details: Partial<{ name: string; description: string }> & { id: string },
	) => void;
	updateVideoLink: (loopId: string, videoId: string, link: string) => void;
	reviewVideos: (
		communityId: string,
		data: ReviewVideosParaType<'approve' | 'reject'>,
		kind?: 'ENGAGE_ENGINE' | 'DATA_LOGS',
		communityName?: string,
	) => Promise<void>;
	moveCurrentCommunity: (direction: 'backward' | 'forward') => void;
	addProcessingLoops: (id: string) => void;
	// resetVideos: (data: { communityId: string; loopId: string }) => Promise<void>;
	setFreezedCommunity: (communityId: string, loopIds: string[]) => void;
	setSocialDetails: (socialDetails: TSocialDetails | null) => void;
	setActivityMatrix: (matrix: TActivityMatrix[]) => void;
	updateVideoLinkouts: (videoId: string, loopId: string, linkoutDetails: TLinkouts) => void;
	deleteVideoLinkouts: (videoId: string, loopId: string) => void;
	updateVideoDescription: (
		videoId: string,
		loopId: string,
		{
			description,
			descriptionData,
		}: {
			description: VideoType['description'];
			descriptionData: VideoType['description_data'];
		},
	) => void;
	setCommunityListForSearch: (communities: CommunityListType) => void;
	resetSelection: () => void;
	reset: () => void;
};

const errorMessages: any = {
	'5044': 'Cannot find the group. It may have been deleted',
	'5158': 'Could not update the group.',
	'5216': 'Community handle already exists.',
	'5219': 'Could not update the community.',
};

function postNotifications(state: string, communityName?: string) {
	if (state === 'approve') {
		showNotification(
			'Posted successfully!',
			`Video has been posted to ${communityName} community`,
		);
	} else if (state === 'reject') {
		showNotification('Rejected successfully!', `Video has been rejected`);
	}
}

export const useBuildCommunitiesStore = create<States & Actions>((set) => {
	return {
		selectedVideos: {},
		isAllVideosSelected: {},
		currentCommunityId: '',
		communityList: [],
		currentCommunityDetails: null,
		processingLoops: new Set(),
		freezedCommunity: {},
		socialDetails: null,
		activityMatrix: [],
		isCommunityCreateError: false,
		communityListForSearch: [],
		setFreezedCommunity(communityId, loopIds) {
			set((state) => {
				const oldFreezedCommunity = state.freezedCommunity;
				if (oldFreezedCommunity[communityId]) {
					oldFreezedCommunity[communityId] = [
						...oldFreezedCommunity[communityId],
						...loopIds,
					];
				} else {
					oldFreezedCommunity[communityId] = loopIds;
				}
				return { ...state };
			});
		},
		addProcessingLoops(id) {
			set((state) => {
				const old = state.processingLoops;
				old.add(id);
				state.processingLoops = old;
				return { ...state };
			});
		},
		async reviewVideos(communityId, data, kind, communityName) {
			try {
				set((state) => {
					const old = state.processingLoops;
					old.add(data.loopId);
					state.processingLoops = old;
					return { ...state };
				});
				const communityDetailsResp = await postReviewVideosAPI(data);
				if (communityDetailsResp.code === 200) {
					postNotifications(data.status, communityName);
					// IN CASE OF 'DATA_LOGS' WE ONLY NEED TO APPROVE | REJECT THE VIDEO, SO FURTHER PROCESS IS NOT NEEDED.
					if (kind === 'DATA_LOGS') return;
					const [pendingVideos, approvedVideos, rejectedVideos] = (await Promise.all([
						getMoreVideosAPI({
							communityId,
							limit: 8,
							loopId: data.loopId,
							skip: 0,
							status: 'pending',
						}),
						getMoreVideosAPI({
							communityId,
							limit: 8,
							loopId: data.loopId,
							skip: 0,
							status: 'approved',
						}),
						getMoreVideosAPI({
							communityId,
							limit: 8,
							loopId: data.loopId,
							skip: 0,
							status: 'rejected',
						}),
					])) as VideoType[][];
					const activityStats =
						kind === 'ENGAGE_ENGINE' &&
						(await Promise.resolve(eeGetActivityStatsAPI()));

					set((state) => {
						if (!state.currentCommunityDetails) return state;
						const communityDetails = state.currentCommunityDetails;
						const loopIndex = state.currentCommunityDetails.loops.findIndex(
							(item) => item.id === data.loopId,
						);
						communityDetails.loops[loopIndex].videos.pending = pendingVideos;
						communityDetails.loops[loopIndex].videos.approved = approvedVideos;
						communityDetails.loops[loopIndex].videos.rejected = rejectedVideos;

						communityDetails.loops[loopIndex].no_of_videos = {
							approved: communityDetailsResp?.data.approved_count
								? communityDetails.loops[loopIndex].no_of_videos.approved +
								  communityDetailsResp?.data.approved_count
								: communityDetails.loops[loopIndex].no_of_videos.approved,
							rejected: communityDetailsResp?.data.rejected_count
								? communityDetails.loops[loopIndex].no_of_videos.rejected +
								  communityDetailsResp?.data.rejected_count
								: communityDetails.loops[loopIndex].no_of_videos.rejected,
							pending:
								communityDetails.loops[loopIndex].no_of_videos.pending -
								((communityDetailsResp?.data?.approved_count ?? 0) ||
									(communityDetailsResp?.data?.rejected_count ?? 0)),
						};

						state.currentCommunityDetails = { ...communityDetails };

						if (approvedVideos.length > 0) {
							if (state.freezedCommunity[communityId]) {
								state.freezedCommunity[communityId].push(data.loopId);
							} else {
								state.freezedCommunity[communityId] = [data.loopId];
							}
						}
						const oldSet = state.processingLoops;
						oldSet.delete(data.loopId);
						state.processingLoops = oldSet;
						const oldSelectedVideos = state.selectedVideos;
						delete oldSelectedVideos[data.loopId];
						state.selectedVideos = oldSelectedVideos;
						if (state.isAllVideosSelected[data.loopId])
							state.isAllVideosSelected[data.loopId] = false;

						// USE ONLY FOR ENGAGE ENGINE DASHBOARD
						state.activityMatrix = [
							{
								label: 'Processing',
								count: activityStats?.data?.inprogress ?? 0,
							},
							{
								label: 'Awaiting approval',
								count: activityStats?.data?.pending ?? 0,
							},
							{ label: 'Approved', count: activityStats?.data?.approved ?? 0 },
							{ label: 'Rejected', count: activityStats?.data?.rejected ?? 0 },
						];
						return { ...state };
					});
				} else {
					if (errorMessages[communityDetailsResp.code]) {
						showNotification(
							'Video could not be approved',
							errorMessages[communityDetailsResp.code],
						);
					} else {
						showNotification('Error', 'An unknown error occurred.');
					}
					set((state) => {
						const oldSet = state.processingLoops;
						oldSet.delete(data.loopId);
						return { processingLoops: oldSet, isCommunityCreateError: true };
					});
				}
			} catch (e: any) {
				set((state) => {
					const oldSet = state.processingLoops;
					oldSet.delete(data.loopId);
					return { processingLoops: oldSet, isCommunityCreateError: true };
				});
				showNotification('Something went wrong!', 'Please try again after sometimes.');
			}
		},
		addMoreVideos(loopId, status, videos) {
			set((state) => {
				if (!state.currentCommunityDetails) return state;
				const loopIndex = state.currentCommunityDetails.loops.findIndex(
					(item) => item.id === loopId,
				);

				const oldPendingVideos =
					state.currentCommunityDetails.loops[loopIndex].videos[status];

				state.currentCommunityDetails.loops[loopIndex].videos[status] = [
					...oldPendingVideos,
					...videos,
				];
				return { ...state };
			});
		},
		setCurrentCommunityDetails(detail) {
			set((state) => {
				state.currentCommunityDetails = detail;
				state.isCommunityCreateError = false;
				detail.loops.forEach((item) => {
					if (item.videos.approved.length > 0) {
						if (state.freezedCommunity[detail.id]) {
							state.freezedCommunity[detail.id].push(item.id);
						} else {
							state.freezedCommunity[detail.id] = [item.id];
						}
					}
				});
				state.selectedVideos = {};
				return { ...state };
			});
		},
		moveCurrentCommunity(direction) {
			set((state) => {
				if (!state.currentCommunityId) return state;
				const communityId = state.currentCommunityId;
				const oldIndex = state.communityList.findIndex((item) => item.id === communityId);

				if (direction === 'backward') {
					if (oldIndex === 0) {
						return state;
					}
					state.currentCommunityId = state.communityList[oldIndex - 1].id;
					return { ...state };
				}
				if (oldIndex + 1 === state.communityList.length) {
					return state;
				}
				state.currentCommunityId = state.communityList[oldIndex + 1].id;
				return { ...state };
			});
		},
		updateCurrentCommunityDetails(details) {
			set((state) => {
				if (!state.currentCommunityDetails) return state;
				Object.assign(state.currentCommunityDetails, details);
				return { ...state };
			});
		},
		updateLoopDetails({ id, description, name }) {
			set((state) => {
				if (!state.currentCommunityDetails) return state;
				const loopIndex = state.currentCommunityDetails.loops.findIndex(
					(item) => item.id === id,
				);
				const loop = state.currentCommunityDetails.loops[loopIndex];
				if (description) loop.description = description;
				if (name) loop.name = name;
				state.currentCommunityDetails.loops[loopIndex] = loop;
				return { ...state };
			});
		},
		updateVideoLink(loopId, videoId, link) {
			set((state) => {
				if (!state.currentCommunityDetails) return state;
				const loopIndex = state.currentCommunityDetails.loops.findIndex(
					(item) => item.id === loopId,
				);
				const videoIndex = state.currentCommunityDetails.loops[
					loopIndex
				].videos.pending.findIndex((item) => item.id === videoId);
				state.currentCommunityDetails.loops[loopIndex].videos.pending[videoIndex].link =
					link;
				return { ...state };
			});
		},
		setCommunityList(communityList) {
			set({ communityList, currentCommunityId: communityList[0]?.id });
		},
		setCurrentCommunityId(id) {
			set({ currentCommunityId: id });
		},
		toggleSelectedVideo(loopId, videoId) {
			set((state) => {
				const existingVideoSet = state.selectedVideos[loopId];
				if (existingVideoSet) {
					if (existingVideoSet.has(videoId)) {
						existingVideoSet.delete(videoId);

						if (state.isAllVideosSelected[loopId])
							state.isAllVideosSelected[loopId] = false;
					} else {
						existingVideoSet.add(videoId);
					}
					state.selectedVideos[loopId] = existingVideoSet;
				} else {
					state.selectedVideos[loopId] = new Set([videoId]);
				}
				return { ...state };
			});
		},
		selectAll(loopId, videoIds) {
			set((state) => {
				if (!state.isAllVideosSelected[loopId]) {
					state.selectedVideos[loopId] = new Set(videoIds);
					state.isAllVideosSelected[loopId] = true;
				} else {
					state.selectedVideos[loopId].clear();
					state.isAllVideosSelected[loopId] = false;
				}
				return { ...state };
			});
		},
		setSocialDetails(socialdetails) {
			set((state) => {
				state.socialDetails = socialdetails;
				return { ...state };
			});
		},
		setActivityMatrix(matrix) {
			// ONLY FOR ENGAGE ENGINE
			set((state) => {
				state.activityMatrix = matrix;
				return { ...state };
			});
		},
		async updateVideoLinkouts(videoId, loopId, linkoutDetails) {
			try {
				const payload = {
					video_id: videoId,
					linkouts: linkoutDetails,
				};

				const linkouts = {
					...linkoutDetails,
					links: updateImageLinks(linkoutDetails?.links),
				};

				await eeUpdateLinkoutsAPI(payload);

				set((state) => {
					if (!state.currentCommunityDetails) return state;
					const loopIndex = state.currentCommunityDetails.loops.findIndex(
						(item) => item.id === loopId,
					);

					if (loopIndex === -1) return state;
					const videoIndex = state.currentCommunityDetails.loops[
						loopIndex
					].videos.pending.findIndex((item) => item.id === videoId);
					state.currentCommunityDetails.loops[loopIndex].videos.pending[
						videoIndex
					].linkouts = linkouts;
					return { ...state };
				});

				showNotification('Success!', 'Linkout details successfully updated.');
			} catch (error) {
				console.log('Error in upload linkout details api::', error);
				showNotification('Something went wrong!', 'Please try again after sometimes.');
			}
		},
		async deleteVideoLinkouts(videoId, loopId) {
			try {
				await eeDeleteLinkoutsAPI(videoId);

				set((state) => {
					if (!state.currentCommunityDetails) return state;
					const loopIndex = state.currentCommunityDetails.loops.findIndex(
						(item) => item.id === loopId,
					);
					const videoIndex = state.currentCommunityDetails.loops[
						loopIndex
					].videos.pending.findIndex((item) => item.id === videoId);
					state.currentCommunityDetails.loops[loopIndex].videos.pending[
						videoIndex
					].linkouts = null;
					return { ...state };
				});
			} catch (error) {
				showNotification('Something went wrong!', 'Please try again after sometimes.');
			}
		},
		updateVideoDescription(videoId, loopId, data) {
			set((state) => {
				if (!state.currentCommunityDetails) return state;
				const loopIndex = state.currentCommunityDetails.loops.findIndex(
					(item) => item.id === loopId,
				);
				const videoIndex = state.currentCommunityDetails.loops[
					loopIndex
				].videos.pending.findIndex((item) => item.id === videoId);
				state.currentCommunityDetails.loops[loopIndex].videos.pending[
					videoIndex
				].description = data.description;
				state.currentCommunityDetails.loops[loopIndex].videos.pending[
					videoIndex
				].description_data = data.descriptionData;
				return { ...state };
			});
		},
		resetSelection() {
			set((state) => {
				state.selectedVideos = {};
				return { ...state };
			});
		},
		setCommunityListForSearch(communities) {
			set({ communityListForSearch: communities });
		},
		reset() {
			set({});
		},
	};
});
