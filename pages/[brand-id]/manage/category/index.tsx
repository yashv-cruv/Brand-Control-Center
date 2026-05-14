import React, { useEffect, useRef, useState } from 'react';
import type { NextPage, NextPageContext } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Card, { CardActions, CardBody, CardHeader } from '@components/bootstrap/Card';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import showNotification from '@components/extras/showNotification';
import { brandCategoriesAPI, brandCategoryListAPI } from '@lib/api/onbordingstep';
import DeleteCategoryModal from '@common/partial/OnboardSteps/BrandCategories/DeleteCategoryModal';
import DeleteTopicModal from '@common/partial/OnboardSteps/BrandCategories/DeleteTopicModal';
import CategoriesEmptyView from '@common/partial/OnboardSteps/BrandCategories/CategoriesEmptyView';
import Spinner from '@components/bootstrap/Spinner';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import BrandCategoriesComponent from '@common/partial/OnboardSteps/BrandCategories/Categories';
import AddCategory from '@common/partial/OnboardSteps/BrandCategories/AddCategoryModel';
import { useCategoryStore } from '@common/partial/OnboardSteps/BrandCategories/store';
import {
	TCategoryResponse,
	ICategoriesDefault,
	Category,
} from '@common/partial/OnboardSteps/BrandCategories/type';
import { hasPermission } from '@common/function/permissionUtils';
import NoResultsState from '@common/partial/CommonNoResult';
import { debounce } from '../../../../helpers';
import { dashboardPagesMenu } from '../../../../menu';

type IndexProps = { queryString: string };
type TPagination = { queryString: string };

const Index: NextPage<IndexProps> = ({ queryString }: { queryString: string }) => {
	const router = useRouter();
	const { track } = useRudderEvents();
	const { reset } = useCategoryStore();

	const [categories, setCategories] = useState<Category[]>([]);
	const [isListLoading, setIsListLoading] = useState(false);
	const [isSubmitLoading, setIsSubmitLoading] = useState(false);
	const [isOpenAddCategory, setIsOpenAddCategory] = useState(false);

	// handle state for delete category
	const [isDeleteCategoryModal, setIsDeleteCategoryModal] = useState(false);
	const [deleteCategory, setDeleteCategory] = useState({ name: '', id: '' });
	const [isDeleteTopicModal, setIsDeleteTopicModal] = useState(false);
	const [deleteTopic, setDeleteTopic] = useState({ parentCatId: '', topicId: '', topicName: '' });

	// search categories
	const [searchInputVal, setSearchInputVal] = useState(queryString);
	const [filteredData, setFilteredData] = useState<Category[]>();

	// Update pagination in URL
	const updatePagination = (config: Partial<TPagination>) => {
		const updatedConfig = { ...router.query, ...config } as TPagination;
		const nextQuery = {
			...(updatedConfig.queryString && { queryString: updatedConfig.queryString }),
		};
		router.push(
			{
				pathname: router.pathname,
				query: { ...nextQuery, 'brand-id': router.query['brand-id'] },
			},
			undefined,
			{ shallow: true },
		);
	};

	const debouncedQuery = useRef(
		debounce((value: string) => updatePagination({ queryString: value }), 400),
	).current;

	const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
		const query = event.target.value.toLowerCase();
		setSearchInputVal(query);
		debouncedQuery(query);
		track('CategorySearched', { category_search: query });

		if (!query) {
			// If the search query is empty, reset to default data
			setFilteredData(categories);
			return;
		}

		const filtered = categories.reduce<Category[]>((acc, category) => {
			const categoryMatch = category.category?.toLowerCase().includes(query);

			const topics = category.topics?.reduce(
				(topicAcc, topic) => {
					const topicMatch = topic.topic.toLowerCase().includes(query);

					const keywords = topic.keywords.filter((k) =>
						k.keyword.toLowerCase().includes(query),
					);

					if (topicMatch || keywords.length > 0) {
						topicAcc.push({ ...topic, keywords });
					}

					return topicAcc;
				},
				[] as typeof category.topics,
			);

			if (categoryMatch || (topics?.length ?? 0) > 0) {
				acc.push({ ...category, topics });
			}

			return acc;
		}, []);

		setFilteredData(filtered);
	};

	// Parse category response data from API to required format
	const categoryDataParser = (data: TCategoryResponse[]) => {
		if (!data) {
			return [];
		}

		return data.map((category) => {
			return {
				category_id: category.entity_id.toString(),
				category: category?.title,
				is_selected_cat: true,
				topics: category.topics.map((topic: any) => {
					return {
						topic_id: topic.topic_id,
						topic: topic?.topic,
						keywords: topic.keywords,
						is_selected_topic: true,
					};
				}),
			};
		});
	};

	const fetchCategoryList = () => {
		setIsListLoading(true);
		brandCategoryListAPI()
			.then(({ code, data }) => {
				if (code !== 200 || !data) {
					setCategories([]);
					setFilteredData([]);
					return;
				}
				const parsedCategory = categoryDataParser(data);
				setCategories(parsedCategory);
				setFilteredData(parsedCategory);
			})
			.catch(() => {
				setCategories([]);
				setFilteredData([]);
			})
			.finally(() => setIsListLoading(false));
	};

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
		setIsSubmitLoading(true);
		brandCategoriesAPI(payload)
			.then((res: any) => {
				if (res.data.code === 200) {
					fetchCategoryList();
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
					} else if (payload.topics.remove.length > 0) {
						showNotification('Success!', 'Topic deleted');
						track('TopicDeleted', {
							category_id: catId,
							topic_id: removeTopic,
						});
					} else if (payload.keywords.add.length > 0) {
						showNotification('Success!', 'Keyword Added');
						track('TopicUpdated', {
							category_id: catId,
							keywords: addKeyObj,
						});
					} else if (payload.keywords.remove.length > 0) {
						showNotification('Success!', 'Remove Keyword');
						track('TopicUpdated', {
							category_id: catId,
							keywords: removeKeyObj,
						});
					} else {
						showNotification('Success!', 'Categories are updated');
					}
					setIsDeleteCategoryModal(false);
					setIsDeleteTopicModal(false);
					reset();
				}
			})
			.catch((err) => {
				console.log('err', err);
			})
			.finally(() => {
				setIsSubmitLoading(false);
				setIsOpenAddCategory(false);
			});
	};

	// Initial fetch
	useEffect(() => {
		fetchCategoryList();

		return () => {
			setCategories([]);
			setFilteredData([]);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<PageWrapper isProtected>
			<Head>
				<title>{dashboardPagesMenu.manage.subMenu.category.text}</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>
			<AddCategory
				kind='manage'
				isOpenAddCategory={isOpenAddCategory}
				setIsOpenAddCategory={setIsOpenAddCategory}
				onAddNewCategoryManage={(cat: ICategoriesDefault[]) => {
					setIsListLoading(true);
					submitEvent({ cat });
				}}
			/>
			<DeleteCategoryModal
				isOpen={isDeleteCategoryModal}
				setIsOpen={setIsDeleteCategoryModal}
				deleteCategory={deleteCategory}
				onDelete={(id) => submitEvent({ catId: id })}
				isSubmitLoading={isSubmitLoading}
				noOfCategories={categories.length}
			/>
			<DeleteTopicModal
				isOpen={isDeleteTopicModal}
				setIsOpen={setIsDeleteTopicModal}
				deleteTopic={deleteTopic}
				onDelete={(parentCatId: string, topicId: string) => {
					const removeTopic = [
						{
							topic_id: topicId,
							category_id: parentCatId,
						},
					];
					submitEvent({ removeTopic });
				}}
				isSubmitLoading={isSubmitLoading}
			/>
			<Page container='fluid'>
				<Card stretch className='p-4 rounded-4 '>
					<CardHeader className='p-0 border-0'>
						<div className='d-flex gap-3'>
							<FormGroup style={{ minWidth: '350px' }}>
								<InputGroup>
									<InputGroupText>
										<Icon
											className='text-black-50 fs-3'
											icon='Search'
											forceFamily='material'
										/>
									</InputGroupText>
									<Input
										id='searchInput'
										placeholder='Search by category/topic/keywords'
										aria-label='.form-control-lg example'
										ariaDescribedby='addon1'
										onChange={handleSearch}
										value={searchInputVal}
									/>
								</InputGroup>
							</FormGroup>
						</div>
						<CardActions>
							<Button
								className='border-radius-12'
								isLight
								icon='Add'
								color='primary'
								isDisable={!hasPermission('category', 'create')}
								onClick={() => {
									setIsOpenAddCategory(!isOpenAddCategory);
								}}>
								New Category
							</Button>
						</CardActions>
					</CardHeader>
					{isListLoading ? (
						<CardBody isScrollable className='p-0'>
							<div className='h-100 d-flex align-items-center justify-content-center'>
								<Spinner color='primary' />
							</div>
						</CardBody>
					) : (
						<CardBody isScrollable className='p-0 manage'>
							{filteredData && filteredData.length > 0 ? (
								<BrandCategoriesComponent
									kind='manage'
									dataType='save'
									filteredData={filteredData}
									onDeleteCategory={(name: string, id: string) => {
										setDeleteCategory({
											name,
											id,
										});
										setIsDeleteCategoryModal(true);
									}}
									onDeleteTopic={(
										parentCatId: string,
										topicId: string,
										topicName: string,
									) => {
										setDeleteTopic({
											parentCatId,
											topicId,
											topicName,
										});
										setIsDeleteTopicModal(true);
									}}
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
								<div className='h-100'>
									{searchInputVal ? (
										<NoResultsState />
									) : (
										<CategoriesEmptyView
											onSetAddCategory={(status: boolean) =>
												setIsOpenAddCategory(status)
											}
											permissionStatus={!hasPermission('category', 'create')}
										/>
									)}
								</div>
							)}
						</CardBody>
					)}
				</Card>
			</Page>
		</PageWrapper>
	);
};

Index.getInitialProps = async ({ query }: NextPageContext) => {
	const queryString = Array.isArray(query.queryString)
		? query?.queryString[0]
		: query?.queryString || '';
	return { queryString };
};

export default Index;
