import { create } from 'zustand';

type StatesType = {
	cloudUploadeFiles: any;
	currentTaskDetails: {
		taskId: string;
		source: 'gdrive' | 'dropbox' | 's3' | 'local' | 'rss';
	} | null;
	selectedCommunity: string | null;
	selectedLoop: string | null;
	selectedCommunityIds: string[];
	selectedLoopIds: string[];
};

type ActionType = {
	setCurrentTaskDetails: (
		taskId: string,
		source: 'gdrive' | 'dropbox' | 's3' | 'local' | 'rss',
	) => void;
	resetCurrentTaskDetails: () => void;
	setCloudUploadedFiles: (files: any) => void;
	selectCommunity: (community: any) => void;
	selectLoop: (loop: any) => void;
	reset: () => void;
	setSelectedCommunityIds: (selectedIds: string[]) => void;
	setSelectedLoopIds: (selectedIds: string[]) => void;
	clearSelectedIds: () => void;
};

const initialStates = {
	cloudUploadeFiles: [],
	currentTaskDetails: null,
	selectedCommunity: null,
	selectedLoop: null,
	selectCommunityIds: [],
	selectedCommunityIds: [],
	selectedLoopIds: [],
};

export const useEeUploadStore = create<StatesType & ActionType>((set) => {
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
		reset() {
			set({});
		},
		setSelectedCommunityIds(selectedIds) {
			set({ selectedCommunityIds: selectedIds });
		},
		setSelectedLoopIds(selectedIds) {
			set({ selectedLoopIds: selectedIds });
		},
		clearSelectedIds() {
			set({
				selectedCommunityIds: [],
				selectedLoopIds: [],
			});
		},
	};
});
