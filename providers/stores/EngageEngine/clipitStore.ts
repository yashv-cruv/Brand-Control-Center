import { create } from 'zustand';

type StatesType = {
	cloudUploadeFiles: any;
	currentTaskDetails: {
		taskId: string;
		source: 'gdrive' | 'dropbox' | 's3' | 'local';
	} | null;
	selectedCommunity: string | null;
	selectedLoop: string | null;
	videoPreviewURL: string | null;
};

type ActionType = {
	setCurrentTaskDetails: (taskId: string, source: 'gdrive' | 'dropbox' | 's3' | 'local') => void;
	resetCurrentTaskDetails: () => void;
	setCloudUploadedFiles: (files: any) => void;
	selectCommunity: (community: any) => void;
	selectLoop: (loop: any) => void;
	setVideoPreviewURL: (url: string | null) => void;
};

const initialStates = {
	cloudUploadeFiles: [],
	currentTaskDetails: null,
	selectedCommunity: null,
	selectedLoop: null,
	videoPreviewURL: null,
};

export const useEeClipitStore = create<StatesType & ActionType>((set) => {
	return {
		...initialStates,
		setCurrentTaskDetails(taskId, source) {
			set({ currentTaskDetails: { taskId, source } });
		},
		resetCurrentTaskDetails() {
			set({ currentTaskDetails: null });
		},
		setCloudUploadedFiles(files) {
			set({ cloudUploadeFiles: files });
		},
		selectCommunity(community) {
			set({ selectedCommunity: community, selectedLoop: null });
		},
		selectLoop(loop) {
			set({ selectedLoop: loop });
		},
		setVideoPreviewURL(url) {
			set({ videoPreviewURL: url });
		},
	};
});
