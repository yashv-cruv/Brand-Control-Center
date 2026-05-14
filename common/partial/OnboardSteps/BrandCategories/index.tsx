import React, { FC, useEffect, useState } from 'react';
import Card, {
	CardBody,
	CardFooter,
	CardFooterLeft,
	CardFooterRight,
	CardHeader,
} from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import Icon from '@components/icon/Icon';
import {
	brandCategoriesAPI,
	brandCategoryListAPI,
	suggestCategoriesAPI,
} from '@lib/api/onbordingstep';
import Alert from '@components/bootstrap/Alert';
import showNotification from '@components/extras/showNotification';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { hasPermission } from '@common/function/permissionUtils';
import CategoriesEmptyView from './CategoriesEmptyView';
import { useCategoryStore } from './store';
import { formatSavedCategories, formatSuggestedCategories } from './funcations';
import BrandCategoriesComponent from './Categories';
import AddCategory from './AddCategoryModel';

interface IBrandCategoriesProps {
	onStepCompleted: (step: string, grp: string) => void;
	onSuccessStep: () => void;
	isStepCompleted: boolean;
	onboardingCompletedSteps: { step: string; timestamp: number }[];
}

const BrandCategories: FC<IBrandCategoriesProps> = ({
	onStepCompleted,
	onSuccessStep,
	isStepCompleted,
	onboardingCompletedSteps,
}) => {
	const {
		categoryList,
		selectedCategory,
		unSelectedCategory,
		addNewTopics,
		removeKeywords,
		addNewCategory,
		unSelectedTopics,
		setCategoryList,
		// @ts-ignore
		reset,
	} = useCategoryStore();
	const { track } = useRudderEvents();

	const [dataType, setDataType] = useState<'suggested' | 'save'>('save');
	const [isLoading, setIsLoading] = useState(false);
	const [isLoadingBtn, setIsLoadingBtn] = useState(false);

	/* Ensure that all required steps are completed before enabling the others */
	const hasStepsCompleted = ['brand_elements', 'category_selection'].every(
		(key) => onboardingCompletedSteps?.some(({ step }: { step: string }) => step === key),
	);

	// Fetch suggested categories
	const fetchSuggestedCategory = () => {
		setIsLoading(true);
		suggestCategoriesAPI()
			.then((res) => {
				const categoryArray = res.data.categories;
				const formattedCategories = formatSuggestedCategories(categoryArray);
				setCategoryList(formattedCategories);
				setDataType('suggested');
			})
			.catch((error) => {
				console.error('Error fetching suggested categories:', error);
			})
			.finally(() => setIsLoading(false));
	};

	// Fetch save brand categories
	const fetchSaveCategory = () => {
		setIsLoading(true);
		brandCategoryListAPI()
			.then((res) => {
				const categoryArray = res.data;
				const formattedCategories = formatSavedCategories(categoryArray);
				setCategoryList(formattedCategories);
				setDataType('save');
			})
			.catch((error) => {
				console.error('Error fetching brand categories:', error);
			})
			.finally(() => setIsLoading(false));
	};

	// Load categories based on onboarding step
	useEffect(() => {
		if (isStepCompleted) {
			fetchSaveCategory(); // if on boarding step is done while call this api
		} else {
			fetchSuggestedCategory(); // if on boarding step is not done while call this api
		}
		reset();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	// handle category modal open and close
	const [isOpenAddCategory, setIsOpenAddCategory] = useState<boolean>(false);
	const handleAddCategory = () => {
		setIsOpenAddCategory(!isOpenAddCategory);
	};

	const handleOnSubmit = () => {
		if (
			dataType === 'save' &&
			unSelectedCategory.length === 0 &&
			unSelectedTopics.length === 0 &&
			removeKeywords.length === 0 &&
			addNewCategory.length === 0 &&
			addNewTopics.length === 0
		) {
			if (hasStepsCompleted) {
				onStepCompleted('TAB_GUIDELINES', 'BRAND_ELEMENTS');
			} else {
				onStepCompleted('TAB_ASSETS', 'BRAND_ELEMENTS');
			}
		} else {
			const payload = {
				categories: {
					add: dataType === 'suggested' ? selectedCategory : addNewCategory ?? [],
					remove: unSelectedCategory ?? [],
				},
				topics: {
					add: addNewTopics ?? [],
					remove: unSelectedTopics ?? [],
				},
				keywords: {
					add: [],
					remove: removeKeywords ?? [],
				},
			};
			setIsLoadingBtn(true);
			brandCategoriesAPI(payload)
				.then((res) => {
					if (res) {
						if (isStepCompleted) {
							track('CategoryDetailsUpdated', payload);
							showNotification('Success!', 'Categories are Updated');
						} else {
							// if on boarding step is not done while call this api
							track('CategoryDetailsAdded', payload);
							showNotification('Success!', 'Categories are Added');
						}
						onSuccessStep();
						onStepCompleted('TAB_GUIDELINES', 'BRAND_ELEMENTS');
						reset();
					}
				})
				.catch((err) => {
					console.log('err', err);
				})
				.finally(() => setIsLoadingBtn(false));
		}
	};

	return (
		<>
			<AddCategory
				kind='onboard'
				isOpenAddCategory={isOpenAddCategory}
				setIsOpenAddCategory={setIsOpenAddCategory}
			/>
			<Card stretch className='mb-0'>
				<CardHeader className='pb-0'>
					<div className='border-bottom fw-semibold w-100 pb-3 d-flex gap-3'>
						<Icon icon='Category' color='primary' size='3x' className='fs-1' />
						<div>
							<p className='small text-gray-600 fw-lighter mb-2'>Step 2 of 4</p>
							<h4 className='fw-semibold text-gray-900'>
								Select the categories of your brand
							</h4>
							<p className='mb-0 fw-lighter text-gray-700'>
								These categories, topics, and keywords will be used by Genuin AI to
								personalize the community feed and moderate video posts.
							</p>
						</div>
					</div>
				</CardHeader>
				{isLoading ? (
					<CardBody>
						<div className='align-items-center d-flex h-100 justify-content-center'>
							<Spinner color='primary' />
						</div>
					</CardBody>
				) : (
					<CardBody isScrollable className='onboard'>
						{categoryList.length > 0 ? (
							<>
								<div className='row'>
									<div className='col d-flex align-items-center justify-content-between'>
										<h5 className='fw-semibold'>Categories</h5>
										<Button
											icon='add'
											type='button'
											color='primary'
											isLight
											isDisable={!hasPermission('brand_categories', 'create')}
											onClick={handleAddCategory}>
											New Category
										</Button>
									</div>
								</div>
								<div className='row'>
									<div className='col'>
										<BrandCategoriesComponent
											kind='onboard'
											dataType={dataType}
											permissionStatuses={{
												categoryCreate: !hasPermission(
													'brand_categories',
													'create',
												),
											}}
										/>
									</div>
								</div>
							</>
						) : (
							<CategoriesEmptyView
								onSetAddCategory={(status: boolean) => setIsOpenAddCategory(status)}
								permissionStatus={!hasPermission('brand_categories', 'create')}
							/>
						)}
					</CardBody>
				)}
				<div className='px-4'>
					<hr className='my-0 text-gray-300 opacity-50' />
				</div>
				<CardFooter className='min-h-auto'>
					<CardFooterLeft>
						{categoryList.length > 0 && selectedCategory?.length >= 3 && !isLoading && (
							<Alert className='mb-0 border-radius-8 small bg-l10-warning d-flex align-items-start gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2'>
								<Icon icon='Info' color='warning' className='flex-shrink-0 fs-4' />
								The unselected categories will be removed.
							</Alert>
						)}
						{selectedCategory?.length < 3 && !isLoading && categoryList.length > 0 && (
							<Alert className='mb-0 border-radius-8 small bg-l10-danger d-flex align-items-start gap-2 flex-lg-nowrap border border-danger-subtle border-1 fw-medium text-gray-700 py-2'>
								<Icon
									icon='info'
									color='danger'
									size='2x'
									className='flex-shrink-0 fs-4'
								/>
								Choose 3 or more categories to continue.
							</Alert>
						)}
					</CardFooterLeft>
					<CardFooterRight>
						<Button
							type='button'
							color='primary'
							className='px-4'
							onClick={() => {
								handleOnSubmit();
							}}
							isDisable={
								isLoadingBtn ||
								selectedCategory?.length < 3 ||
								!hasPermission('brand_categories', ['create', 'edit'], true)
							}>
							{isLoadingBtn && <Spinner className='me-2' isSmall />} Continue
						</Button>
					</CardFooterRight>
				</CardFooter>
			</Card>
		</>
	);
};

export default BrandCategories;
