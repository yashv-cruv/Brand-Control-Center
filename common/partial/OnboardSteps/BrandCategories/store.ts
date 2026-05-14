import { create } from 'zustand';
import {
	Category,
	IAddNewTopic,
	ICategoriesDefault,
	IRemoveKeyword,
	IUnSelectedTopics,
} from './type';

interface CategoryStore {
	categoryList: Category[];
	setCategoryList: (categories: Category[]) => void;
	selectedCategory: any[];
	setSelectedCategory: (selected: Category[]) => void;
	selectedCategoryWithIds: any[];
	setSelectedCategoryWithIds: (selected: Category[]) => void;
	unSelectedCategory: any[];
	setUnSelectedCategory: (unSelected: string[]) => void;
	addNewTopics: any[];
	setAddNewTopics: (newTopics: IAddNewTopic[]) => void;
	unSelectedTopics: any[];
	setUnSelectedTopics: (unSelected: IUnSelectedTopics[]) => void;
	removeKeywords: any[];
	setRemoveKeyWords: (remove: IRemoveKeyword[]) => void;
	addNewCategory: any[];
	setAddNewCategory: (add: ICategoriesDefault[]) => void;
	deleteCategory: any[];
	setDeleteCategory: (deleteCat: any[]) => void;
	reset: () => void;
}

export const useCategoryStore = create<CategoryStore>((set) => ({
	categoryList: [],
	setCategoryList: (categories) => set({ categoryList: categories }),
	selectedCategory: [],
	setSelectedCategory: (selected) => set({ selectedCategory: selected }),
	selectedCategoryWithIds: [],
	setSelectedCategoryWithIds: (selected) => set({ selectedCategoryWithIds: selected }),
	unSelectedCategory: [],
	setUnSelectedCategory: (unSelected) => set({ unSelectedCategory: unSelected }),
	unSelectedTopics: [],
	setUnSelectedTopics: (unSelected) => set({ unSelectedTopics: unSelected }),
	addNewTopics: [],
	setAddNewTopics: (newTopics) =>
		set((state) => ({ addNewTopics: [...state.addNewTopics, ...newTopics] })),
	removeKeywords: [],
	setRemoveKeyWords: (remove) => {
		set((state) => ({ removeKeywords: [...state.removeKeywords, ...remove] }));
	},
	addNewCategory: [],
	setAddNewCategory: (addNewCategory) =>
		set((state) => ({ addNewCategory: [...state.addNewCategory, ...addNewCategory] })),
	deleteCategory: [],
	setDeleteCategory: (deleteCat) => set({ deleteCategory: deleteCat }),

	reset: () =>
		set({
			categoryList: [],
			selectedCategory: [],
			unSelectedCategory: [],
			unSelectedTopics: [],
			addNewTopics: [],
			removeKeywords: [],
			addNewCategory: [],
		}),
}));
