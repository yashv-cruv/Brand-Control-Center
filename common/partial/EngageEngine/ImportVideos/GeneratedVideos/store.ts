import { create } from 'zustand';
import {
	eeDeleteLinkoutsAPI,
	eeUpdateLinkoutsAPI,
} from '@common/partial/OnboardSteps/BuildCommunities/api';
import { TLinkouts } from '@common/partial/OnboardSteps/BuildCommunities/types';
import { TClipIt, TClipItVideo, TCommunity } from '@type/common/generated-videos-type';
import showNotification from '@components/extras/showNotification';
import { getVideoDetailsAPI, reviewClipitVideosAPI, updateClipitAPI } from '@lib/api/clipit';
import { updateImageLinks } from '@common/function/linkoutsUtils';

type ReviewVideosParaType<T extends 'approve' | 'reject'> = (T extends 'approve'
	? { status: T }
	: { status: T; rejectReason: string }) & {
	loops: { loop_id: string; videos: string[] }[];
};

type States = {
	clipitList: TClipIt[] | [];
	noOfClipits: number;
	selectedVideos: Record<string, Set<string>>;
	isAllVideosSelected: Record<string, boolean>;
	processingClipits: Set<string>;
	clipitVideoList: TClipItVideo[] | [];
	communityListForSearch: TCommunity[];
};

type Actions = {
	setClipitList: (list: TClipIt[] | []) => void;
	setNoOfClipits: (count: number) => void;
	toggleSelectedVideo: (clipitId: string, videoId: string) => void;
	selectAll: (loopId: string, videoIds: string[]) => void;
	updateClipitViewStatus: (taskId: string, isViewed: boolean) => void;
	videoDetailList: (videos: TClipItVideo[] | []) => void;
	addProcessingClipits: (taskId: string) => void;
	removeProcessingClipits: (taskId: string) => void;

	// Video modal actions
	updateVideoLinkouts: (taskId: string, videoId: string, linkoutDetails: TLinkouts) => void;
	deleteVideoLinkouts: (taskId: string, videoId: string) => void;
	reviewVideos: (
		taskId: string,
		data: ReviewVideosParaType<'approve' | 'reject'>,
	) => Promise<void>;
	updateVideoDescription: (
		videoId: string,
		taskId: string,
		{
			description,
			descriptionData,
		}: {
			description: TClipItVideo['description'];
			descriptionData: TClipItVideo['description_data'];
		},
	) => void;
	setCommunityListForSearch: (communities: TCommunity[] | []) => void;
	resetSelection: () => void;
	reset: () => void;
};

const initialStates = {
	clipitList: [],
	noOfClipits: 0,
	selectedVideos: {},
	isAllVideosSelected: {},
	processingClipits: new Set<string>(),
	clipitVideoList: [],
	communityListForSearch: [],
};

export const useGeneratedVideoStore = create<States & Actions>((set) => {
	return {
		...initialStates,

		setClipitList(list) {
			set((state) => {
				state.clipitList = list;
				return { ...state };
			});
		},
		setNoOfClipits(count) {
			set((state) => {
				state.noOfClipits = count;
				return { ...state };
			});
		},
		toggleSelectedVideo(clipitId, videoId) {
			set((state) => {
				const existingVideoSet = state.selectedVideos[clipitId];
				if (existingVideoSet) {
					if (existingVideoSet.has(videoId)) {
						existingVideoSet.delete(videoId);

						if (state.isAllVideosSelected[clipitId])
							state.isAllVideosSelected[clipitId] = false;
					} else {
						existingVideoSet.add(videoId);
					}
					state.selectedVideos[clipitId] = existingVideoSet;
				} else {
					state.selectedVideos[clipitId] = new Set([videoId]);
				}
				return { ...state };
			});
		},
		selectAll(clipitId, videoIds) {
			set((state) => {
				if (!state.isAllVideosSelected[clipitId]) {
					state.selectedVideos[clipitId] = new Set(videoIds);
					state.isAllVideosSelected[clipitId] = true;
				} else {
					state.selectedVideos[clipitId].clear();
					state.isAllVideosSelected[clipitId] = false;
				}
				return { ...state };
			});
		},
		async updateClipitViewStatus(taskId, isViewed) {
			try {
				await updateClipitAPI({ taskId, isViewed });
				set((state) => {
					if (!taskId) return state;

					const clipitIndex = state.clipitList.findIndex(
						(item) => item.task_id === taskId,
					);

					if (state.clipitList[clipitIndex].status === 'failed') {
						state.clipitList.splice(clipitIndex, 1);
						state.noOfClipits = Math.max(0, state.noOfClipits - 1);
					} else {
						state.clipitList[clipitIndex].is_viewed = isViewed;
					}

					return { ...state };
				});
			} catch (error) {
				showNotification('Something went wrong!', 'Please try again after sometimes.');
			}
		},
		videoDetailList(videos) {
			set(() => ({
				clipitVideoList: videos,
			}));
		},
		addProcessingClipits(taskId) {
			set((state) => {
				const old = state.processingClipits;
				old.add(taskId);
				state.processingClipits = old;
				return { ...state };
			});
		},
		removeProcessingClipits(taskId) {
			set((state) => {
				const oldSet = state.processingClipits;
				oldSet.delete(taskId);
				return { processingClipits: oldSet };
			});
		},

		// Video modal actions
		async updateVideoLinkouts(taskId, videoId, linkoutDetails) {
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
					if (!taskId) return state;
					const videoIndex = state.clipitVideoList.findIndex(
						(item: TClipItVideo) => item.id === videoId,
					);
					state.clipitVideoList[videoIndex].linkouts = linkouts;
					return { ...state };
				});

				showNotification('Success!', 'Linkout details successfully updated.');
			} catch (error) {
				showNotification('Something went wrong!', 'Please try again after sometimes.');
			}
		},
		async deleteVideoLinkouts(taskId, videoId) {
			try {
				await eeDeleteLinkoutsAPI(videoId);
				set((state) => {
					if (!taskId) return state;
					const videoIndex = state.clipitVideoList.findIndex(
						(item: TClipItVideo) => item.id === videoId,
					);
					state.clipitVideoList[videoIndex].linkouts = null;
					return { ...state };
				});
			} catch (error) {
				showNotification('Something went wrong!', 'Please try again after sometimes.');
			}
		},
		updateVideoDescription(videoId, taskId, data) {
			set((state) => {
				if (!taskId) return state;
				const videoIndex = state.clipitVideoList.findIndex(
					(item: TClipItVideo) => item.id === videoId,
				);
				state.clipitVideoList[videoIndex].description = data.description;
				state.clipitVideoList[videoIndex].description_data = data.descriptionData;
				return { ...state };
			});
		},
		async reviewVideos(taskId, data) {
			try {
				set((state) => {
					const old = state.processingClipits;
					old.add(taskId);
					state.processingClipits = old;
					return { ...state };
				});
				await reviewClipitVideosAPI(data);
				const videosListRes = await getVideoDetailsAPI(taskId, 0, 10);
				set((state) => {
					if (!state.clipitVideoList) return state;
					state.clipitVideoList = [...videosListRes.data];

					const oldSet = state.processingClipits;
					const oldSelectedVideos = state.selectedVideos;
					oldSet.delete(taskId);
					delete oldSelectedVideos[taskId];
					state.processingClipits = oldSet;
					state.selectedVideos = oldSelectedVideos;
					state.isAllVideosSelected[taskId] = false;

					return { ...state };
				});
				if (data.status === 'reject') {
					showNotification(
						'Feedback submitted successfully!',
						'Your feedback has been submitted.',
					);
				}
			} catch (e) {
				set((state) => {
					const oldSet = state.processingClipits;
					oldSet.delete(taskId);
					return { processingClipits: oldSet };
				});
				showNotification('Something went wrong!', 'Please try again after sometimes.');
			}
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
			set(() => {
				return { ...initialStates };
			});
		},
	};
});
