import { create } from 'zustand';

interface PlacementStore {
	placementList: any;
	setPlacementList: (placementList: any[]) => void;
	placementData: Record<string, any> | null;
	setPlacementData: (placementData: Record<string, any>) => void;
	IsRedirection: boolean;
	setIsRedirection: (isOpen: boolean) => void;
	IsFormikDirty: boolean;
	setIsFormikDirty: (status: boolean) => void;
}

export const usePlacementStore = create<PlacementStore>((set) => {
	return {
		placementList: [],
		setPlacementList: (placementList) => set({ placementList }),
		placementData: null,
		setPlacementData: (placementData) => set({ placementData }),
		IsRedirection: false,
		setIsRedirection: (IsRedirection) => set({ IsRedirection }),
		IsFormikDirty: false,
		setIsFormikDirty: (IsFormikDirty) => set({ IsFormikDirty }),
	};
});
