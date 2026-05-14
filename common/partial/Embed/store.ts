import { create } from 'zustand';

interface EmbedStore {
	embedList: any;
	setEmbedList: (embedList: any[]) => void;
	embedData: Record<string, any> | null;
	setEmbedData: (embedData: Record<string, any>) => void;
	IsRedirection: boolean;
	setIsRedirection: (isOpen: boolean) => void;
	IsFormikDirty: boolean;
	setIsFormikDirty: (status: boolean) => void;
}

export const useEmbedStore = create<EmbedStore>((set) => {
	return {
		embedList: [],
		embedData: null,
		setEmbedList: (embedList) => set({ embedList }),
		setEmbedData: (embedData) => set({ embedData }),
		IsRedirection: false,
		setIsRedirection: (IsRedirection) => set({ IsRedirection }),
		IsFormikDirty: false,
		setIsFormikDirty: (IsFormikDirty) => set({ IsFormikDirty }),
	};
});
