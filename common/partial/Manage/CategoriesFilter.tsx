import React, { FC } from 'react';
import NewEntityFilter from './NewEntityFilter';
import { ICategory } from './type';

interface IFilterCategories {
	openedFrom: 'community' | 'loop' | 'post';
	selectedCategories?: ICategory[];
	setSelectedCategories?: React.Dispatch<React.SetStateAction<ICategory[]>>;
}

const CategoriesFilter: FC<IFilterCategories> = ({
	openedFrom,
	selectedCategories = [],
	setSelectedCategories = () => {},
}) => {
	// Configuration for categories entity type
	const categoriesConfig = {
		type: 'category' as const,
		idField: 'category_id' as const,
		getEntityId: (cat: ICategory) => String(cat.category_id),
		getLabel: (cat: ICategory) => cat.category,
		searchPlaceholder: 'Search Categories',
	};

	return (
		<NewEntityFilter
			openedFrom={openedFrom}
			selectedEntities={selectedCategories}
			setSelectedEntities={setSelectedCategories}
			config={categoriesConfig}
		/>
	);
};

export default CategoriesFilter;
