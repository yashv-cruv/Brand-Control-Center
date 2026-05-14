import {
	CreativeDetails,
	CreativeItems,
	TSelectedPostItems,
	VideoPostType,
} from '@common/partial/AdCreative/type';
import { create } from 'zustand';

interface PostStore {
	additionalDetails: VideoPostType[];
	postItems: CreativeItems[];
	selectedPost: TSelectedPostItems[];
	selectedDetails: CreativeDetails | null;
	setAdditionalDetails: (additionalDetails: VideoPostType[]) => void;
	setPostItems: (postItems: CreativeItems[]) => void;
	setSelectedPost: (selectedPost: TSelectedPostItems[]) => void;
	setSelectedDetails: (selectedDetails: CreativeDetails) => void;
}

export const useAdCreativeStore = create<PostStore>((set) => ({
	additionalDetails: [],
	postItems: [],
	selectedPost: [],
	selectedDetails: null,
	setAdditionalDetails: (additionalDetails) => set({ additionalDetails }),
	setPostItems: (postItems) => set({ postItems }),
	setSelectedPost: (selectedPost) => set({ selectedPost }),
	setSelectedDetails: (selectedDetails) => set({ selectedDetails }),
}));
