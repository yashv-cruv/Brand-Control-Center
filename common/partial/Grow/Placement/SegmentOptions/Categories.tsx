import React, { FC, useState } from 'react';
import Button from '@components/bootstrap/Button';
import showNotification from '@components/extras/showNotification';
import { brandCategoriesAPI } from '@lib/api/onbordingstep';
import CategoriesEmptyView from '@common/partial/OnboardSteps/BrandCategories/CategoriesEmptyView';
import Spinner from '@components/bootstrap/Spinner';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import BrandCategoriesComponent from '@common/partial/OnboardSteps/BrandCategories/Categories';
import AddCategory from '@common/partial/OnboardSteps/BrandCategories/AddCategoryModel';
import { useCategoryStore } from '@common/partial/OnboardSteps/BrandCategories/store';
import { ICategoriesDefault } from '@common/partial/OnboardSteps/BrandCategories/type';
import { hasPermission } from '@common/function/permissionUtils';

interface ICategories {
	categories: any;
	onResponse: () => void;
	fetchCategories: boolean;
	error: boolean;
}

const Categories: FC<ICategories> = ({ categories, onResponse, fetchCategories, error }) => {
	const { track } = useRudderEvents();
	const {
		selectedCategory,
		// @ts-ignore
		reset,
	} = useCategoryStore();
	const [isListLoading, setIsListLoading] = useState(false);
	const [isOpenAddCategory, setIsOpenAddCategory] = useState<boolean>(false);

	// handle submit
	const submitEvent = ({ cat, catId, topic, removeTopic, addKeyObj, removeKeyObj }: any) => {
		const payload = {
			categories: {
				add: cat ?? [],
				remove: catId ?? [],
			},
			topics: {
				add: topic ?? [],
				remove: removeTopic ?? [],
			},
			keywords: {
				add: addKeyObj ?? [],
				remove: removeKeyObj ?? [],
			},
		};
		brandCategoriesAPI(payload)
			.then((res: any) => {
				if (res.data.code === 200) {
					// response();
					if (payload.categories.add.length > 0) {
						showNotification('Success!', 'Category  Added');
					} else if (payload.categories.remove.length > 0) {
						showNotification('Success!', 'Category deleted');
						track('CategoryDeleted', {
							category_id: catId,
						});
					} else if (payload.topics.add.length > 0) {
						showNotification('Success!', 'Topic Added');
						track('TopicDeleted', {
							category_id: catId,
							topic_id: topic,
						});
					} else if (payload.keywords.add.length > 0) {
						showNotification('Success!', 'Keyword Added');
						track('TopicUpdated', {
							category_id: catId,
							keywords: addKeyObj,
						});
					} else {
						showNotification('Success!', 'Categories are updated');
					}
					reset();
					onResponse();
				}
			})
			.catch((err) => {
				console.log('err', err);
			})
			.finally(() => {
				setIsOpenAddCategory(false);
				setIsListLoading(false);
			});
	};

	return (
		<>
			<AddCategory
				kind='placement'
				isOpenAddCategory={isOpenAddCategory}
				setIsOpenAddCategory={setIsOpenAddCategory}
				onAddNewCategoryManage={(cat: ICategoriesDefault[]) => {
					setIsListLoading(true);
					submitEvent({ cat });
				}}
			/>
			<div className='d-flex justify-content-between align-items-center'>
				<div className='d-flex flex-column'>
					<div className='d-flex'>
						<h5 className='fw-semibold text-gray-800 mb-0'>Tie to Categories</h5>
						<span className='text-danger  ms-1'>*</span>
					</div>
					{error && !selectedCategory.length && (
						<p className='small text-danger mt-1'>Required Field</p>
					)}
				</div>
				<Button
					className='border-radius-12 white-space-nowrap'
					icon='Add'
					color='primary'
					isLink
					isDisable={!hasPermission('category', 'create')}
					onClick={() => {
						setIsOpenAddCategory(!isOpenAddCategory);
					}}>
					New Category
				</Button>
			</div>
			{isListLoading || fetchCategories ? (
				<div className='my-5 d-flex align-items-center justify-content-center'>
					<Spinner color='primary' />
				</div>
			) : (
				<div className='p-0 onboard'>
					{categories && categories.length > 0 ? (
						<BrandCategoriesComponent
							kind='placement'
							dataType='save'
							filteredData={categories}
							onAddNewTopic={(topic: any) => {
								submitEvent({ topic });
								setIsListLoading(true);
							}}
							onAddNewKeywords={(addKeyObj: any) => {
								submitEvent({ addKeyObj });
								setIsListLoading(true);
							}}
							onRemoveKeywords={(removeKeyObj: any) => {
								submitEvent({ removeKeyObj });
								setIsListLoading(true);
							}}
							permissionStatuses={{
								categoryCreate: !hasPermission('category', 'create'),
								categoryDelete: !hasPermission('category', 'delete'),
								topicDelete: !hasPermission('category', 'delete'),
								topicEdit: !hasPermission('category', 'edit'),
							}}
						/>
					) : (
						<CategoriesEmptyView
							onSetAddCategory={(status: boolean) => setIsOpenAddCategory(status)}
							permissionStatus={!hasPermission('category', 'create')}
						/>
					)}
				</div>
			)}
		</>
	);
};

export default Categories;
