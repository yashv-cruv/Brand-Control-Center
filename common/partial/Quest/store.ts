import { Quest } from '@common/partial/Quest/type';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface QuestStore {
	createQuest: Quest | undefined;
	editQuest: Quest | undefined;
	setCreateQuest: (quest: Quest) => void;
	updateCreateQuest: (updates: Partial<Quest>) => void;
	clearCreateQuest: () => void;
	setEditQuest: (quest: Quest) => void;
	updateEditQuest: (updates: Partial<Quest>) => void;
	clearEditQuest: () => void;
}

export const useQuestStore = create<QuestStore>()(
	persist(
		(set) => ({
			createQuest: undefined,
			editQuest: undefined,

			setCreateQuest: (quest) => {
				set({ createQuest: quest });
			},

			updateCreateQuest: (updates) => {
				set((state) => {
					// If createQuest is undefined, initialize with updates
					if (!state.createQuest) {
						return { createQuest: updates as Quest };
					}

					// Otherwise merge existing data with updates
					return {
						createQuest: {
							...state.createQuest,
							...updates,
						},
					};
				});
			},

			clearCreateQuest: () => {
				set({ createQuest: undefined });
			},

			setEditQuest: (quest) => {
				set({ editQuest: quest });
			},

			updateEditQuest: (updates) => {
				set((state) => {
					// If editQuest is undefined, initialize with updates
					if (!state.editQuest) {
						return { editQuest: updates as Quest };
					}

					// Otherwise merge existing data with updates
					return {
						editQuest: {
							...state.editQuest,
							...updates,
						},
					};
				});
			},

			clearEditQuest: () => {
				set({ editQuest: undefined });
			},
		}),
		{
			name: 'options',
			storage: createJSONStorage(() => sessionStorage),
		},
	),
);
