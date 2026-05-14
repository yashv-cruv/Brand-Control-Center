import React, { useState, FC, useEffect } from 'react';
import classNames from 'classnames';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import { useCategoryStore } from './store';
import {
	filterAddCategoriesData,
	filterAddNewKeywords,
	filterRemovedKeywords,
	filterUnselectedCategoryIds,
	filterUnSelectedTopics,
	filterSelectedCategoryWithIds,
} from './funcations';
import AddTopic from './AddTopicModal';
import TopicActionButton from './TopicActionButton';
import TopicKeywords from './TopicKeywords';
import { IAddNewTopic, IFilterCategory, Topic } from './type';

interface IBrandCategoriesComponent {
	kind: 'onboard' | 'manage' | 'placement';
	dataType?: 'suggested' | 'save';
	filteredData?: IFilterCategory;
	onDeleteCategory?(name: string, id: string): void;
	onDeleteTopic?(parentCatId: string, topicId: string, topicName: string): void;
	onAddNewTopic?: (topic: IAddNewTopic[]) => void;
	onAddNewKeywords?: (addKeyObj: any) => void;
	onRemoveKeywords?: (removeKeyObj: any) => void;
	permissionStatuses: {
		categoryCreate: boolean;
		categoryDelete?: boolean;
		topicDelete?: boolean;
		topicEdit?: boolean;
	};
}

const BrandCategoriesComponent: FC<IBrandCategoriesComponent> = ({
	kind,
	dataType,
	filteredData,
	onDeleteCategory,
	onDeleteTopic,
	onAddNewTopic,
	onAddNewKeywords,
	onRemoveKeywords,
	permissionStatuses,
}) => {
	const {
		categoryList,
		setSelectedCategory,
		setUnSelectedCategory,
		setRemoveKeyWords,
		setUnSelectedTopics,
		setSelectedCategoryWithIds,
	} = useCategoryStore();
	const [categoriesData, setCategoriesData] = useState<any>(categoryList);
	const [openCategory, setOpenCategory] = useState<any>(null);
	const [openTopics, setOpenTopics] = useState<Record<string, string | null>>({});

	const toggleTopic = (categoryId: string, topicId: string) => {
		setOpenTopics((prev) => ({
			...prev,
			[categoryId]: prev[categoryId] === topicId ? null : topicId,
		}));
	};

	useEffect(() => {
		if (categoryList) {
			setCategoriesData(categoryList);
		}
	}, [categoryList]);

	useEffect(() => {
		if (kind === 'manage' || kind === 'placement') setCategoriesData(filteredData);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [filteredData, kind]);

	useEffect(() => {
		const selectedCategoryData = filterAddCategoriesData(categoriesData);
		setSelectedCategory(selectedCategoryData);
		const unSelectedCategoryIds = filterUnselectedCategoryIds(categoriesData);
		setUnSelectedCategory(unSelectedCategoryIds);
		const unSelectedTopics = filterUnSelectedTopics(categoriesData);
		setUnSelectedTopics(unSelectedTopics);
		const selectedCategoryWithIds = filterSelectedCategoryWithIds(categoriesData);
		setSelectedCategoryWithIds(selectedCategoryWithIds);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [categoriesData]);

	// Toggle function for opening only one category at a time
	const toggleCategory = (categoryId: string) => {
		setOpenCategory((prevOpenCategory: string) =>
			prevOpenCategory === categoryId ? null : categoryId,
		);
	};

	// Handle category checkbox change
	const handleCategoryChange = (categoryId: string) => {
		setCategoriesData((prevData: any) =>
			prevData.map((category: any) => {
				if (category.category_id === categoryId) {
					const updatedCategoryChecked = !category.categoryChecked;

					return {
						...category,
						categoryChecked: updatedCategoryChecked,
						categoryIndeterminate: false, // no indeterminate in placement
						topics: category.topics.map((topic: any) => ({
							...topic,
							topicChecked: updatedCategoryChecked,
							keywords:
								kind === 'placement'
									? topic.keywords.map((keyword: any) => ({
											...keyword,
											keywordChecked: updatedCategoryChecked,
										}))
									: topic.keywords,
						})),
					};
				}
				return category;
			}),
		);
	};

	const handleTopicChange = (categoryId: string, topicId: string) => {
		setCategoriesData((prevData: any) =>
			prevData.map((category: any) => {
				if (category.category_id === categoryId) {
					const updatedTopics = category.topics.map((topic: any) => {
						if (topic.topic_id === topicId) {
							const newChecked = !topic.topicChecked;
							return {
								...topic,
								topicChecked: newChecked,
								keywords:
									kind === 'placement'
										? topic.keywords.map((keyword: any) => ({
												...keyword,
												keywordChecked: newChecked,
											}))
										: topic.keywords,
							};
						}
						return topic;
					});

					// placement: no indeterminate, just check if ANY topic is checked
					const anyChecked = updatedTopics.some((t: any) => t.topicChecked);

					return {
						...category,
						categoryChecked: anyChecked,
						categoryIndeterminate: false,
						topics: updatedTopics,
					};
				}
				return category;
			}),
		);
	};

	const [editTopic, setEditTopic] = useState<any>({});
	const [modalType, setModalType] = useState<'add' | 'edit'>('add');

	const [selectedAccordion, setSelectedAccordion] = useState<any>({});
	const [isOpenAddTopic, setIsOpenAddTopic] = useState<boolean>(false);
	const handleAddTopic = (categoryData: any) => {
		setIsOpenAddTopic(!isOpenAddTopic);
		setSelectedAccordion(categoryData);
		setModalType('add');
		setEditTopic({});
	};

	const handleRemoveKeyword = (categoryId: string, topicId: string, keywordId: string) => {
		const removeKeyword: any = {
			topic_id: topicId,
			category_id: categoryId,
			keyword_id: keywordId,
		};

		setRemoveKeyWords([removeKeyword]);

		// Remove the keyword from the specific topic
		setCategoriesData((prevData: any) =>
			prevData.map((category: any) => {
				if (category.category_id === categoryId) {
					const updatedTopics = category.topics.map((topic: Topic) => {
						if (topic.topic_id === topicId) {
							const updatedKeywords = topic.keywords.filter(
								(keyword: any) => keyword.keyword_id !== keywordId,
							);

							return {
								...topic,
								keywords: updatedKeywords,
							};
						}
						return topic;
					});

					return {
						...category,
						topics: updatedTopics,
					};
				}
				return category;
			}),
		);
	};

	const handleKeywordChange = (categoryId: string, topicId: string, keywordId: string) => {
		setCategoriesData((prevData: any) =>
			prevData.map((category: any) => {
				if (category.category_id === categoryId) {
					const updatedTopics = category.topics.map((topic: any) => {
						if (topic.topic_id === topicId) {
							const updatedKeywords = topic.keywords.map((keyword: any) =>
								keyword.keyword_id === keywordId
									? { ...keyword, keywordChecked: !keyword.keywordChecked }
									: keyword,
							);

							// placement: no indeterminate, topic checked if ANY keyword is checked
							const anyKeywordChecked = updatedKeywords.some(
								(k: any) => k.keywordChecked,
							);

							return {
								...topic,
								keywords: updatedKeywords,
								topicChecked: anyKeywordChecked,
							};
						}
						return topic;
					});

					// placement: category checked if ANY topic is checked
					const anyChecked = updatedTopics.some((t: any) => t.topicChecked);

					return {
						...category,
						topics: updatedTopics,
						categoryChecked: anyChecked,
						categoryIndeterminate: false,
					};
				}
				return category;
			}),
		);
	};

	// handle all selected categories
	const allChecked = categoriesData?.every((cat: any) => cat.categoryChecked);
	const noneChecked = categoriesData?.every((cat: any) => !cat.categoryChecked);
	const isIndeterminate = !allChecked && !noneChecked;
	const handleSelectAllChange = () => {
		const newChecked = !allChecked; // if all are checked, uncheck all; else check all

		setCategoriesData((prevData: any) =>
			prevData.map((category: any) => ({
				...category,
				categoryChecked: newChecked,
				categoryIndeterminate: false,
				topics: category.topics.map((topic: any) => ({
					...topic,
					topicChecked: newChecked,
					keywords: topic.keywords.map((keyword: any) => ({
						...keyword,
						keywordChecked: newChecked,
					})),
				})),
			})),
		);
	};

	return (
		<>
			<AddTopic
				kind={modalType}
				selectedAccordion={selectedAccordion}
				isOpenAddTopic={isOpenAddTopic}
				setIsOpenAddTopic={setIsOpenAddTopic}
				editTopic={editTopic}
				onAddNewTopic={(data: any) => {
					if (modalType === 'add') {
						// notify parent component while add new topic (manage > category)
						if (onAddNewTopic) onAddNewTopic([data]);
					}
					if (modalType === 'edit') {
						// Extract existing keywords from editTopic
						const existingKeywords = editTopic.topic.keywords.map(
							(k: any) => k.keyword,
						);
						// Filter new keywords
						const filterNewKeywords = filterAddNewKeywords(
							data,
							existingKeywords,
							editTopic,
						);
						// notify parent component while add new keywords (manage > category)
						if (onAddNewKeywords) onAddNewKeywords(filterNewKeywords);

						// Extract removed keywords
						const removedKeywords = filterRemovedKeywords(editTopic, data);

						// notify parent component while add remove keywords (manage > category)
						if (onRemoveKeywords) onRemoveKeywords(removedKeywords);
					}
				}}
			/>

			<div className='mt-4'>
				{kind === 'placement' && (
					// handle all selected
					<div className='d-flex gap-3 text-gray-900 align-items-center mb-3 fw-medium'>
						<input
							onClick={(e: React.MouseEvent) => e.stopPropagation()}
							type='checkbox'
							checked={allChecked}
							ref={(el) => {
								if (el) {
									el.indeterminate = isIndeterminate;
								}
							}}
							onChange={handleSelectAllChange}
							disabled={permissionStatuses.categoryCreate}
							className='w-15px h-15px cursor-pointer'
						/>
						Select all
					</div>
				)}

				{categoriesData?.map((category: any) => (
					<div
						className={classNames(
							'accordion-header rounded-1 d-flex flex-column cursor-pointer',
							{ active: openCategory === category.category_id },
						)}
						key={category.category_id}>
						{/* Accordion Header */}
						<div
							className='accordion-subheader d-flex align-items-center d-flex justify-content-between gap-3'
							onKeyDown={(e) => {
								if (e.key === 'Enter' || e.key === ' ') {
									toggleCategory(category.category_id);
								}
							}}
							tabIndex={0}
							role='button'
							onClick={() => toggleCategory(category.category_id)}>
							<div className='d-flex align-items-center gap-3'>
								{/* Category Checkbox and Label */}
								{kind !== 'manage' && (
									<div className='categories-checkbox'>
										<input
											onClick={(e: React.MouseEvent) => e.stopPropagation()}
											type='checkbox'
											checked={category.categoryChecked}
											ref={(el) => {
												if (el) {
													el.indeterminate =
														category.categoryIndeterminate;
												}
											}}
											onChange={() =>
												handleCategoryChange(category.category_id)
											}
											disabled={permissionStatuses.categoryCreate}
											className='w-15px h-15px cursor-pointer'
										/>
									</div>
								)}
								<div>
									<p className='text-gray-900 mb-0 category-name'>
										{category.category}
									</p>
									{kind !== 'manage' && (
										<p className='fw-medium text-gray-600 small mb-0'>
											{category.topics?.length} Topics
										</p>
									)}
								</div>
							</div>
							<div className='accordion-header-right d-flex align-items-center'>
								{openCategory === category.category_id && (
									<Button
										type='button'
										color='primary'
										className='px-3 white-space-nowrap'
										isLink
										icon='Add'
										isDisable={permissionStatuses.categoryCreate}
										onClick={(e: React.MouseEvent) => {
											e.stopPropagation();
											handleAddTopic(category);
											setModalType('add');
										}}>
										Add Topic
									</Button>
								)}
								{kind === 'manage' && (
									<Button
										className='delete align-items-center d-flex justify-content-center me-4 p-0 border-0'
										isDisable={permissionStatuses.categoryDelete}
										onClick={(e: React.MouseEvent) => {
											e.stopPropagation();
											if (onDeleteCategory)
												onDeleteCategory(
													category.category,
													category.category_id,
												);
										}}>
										<Icon icon='delete' className='text-gray-600 fs-3' />
									</Button>
								)}
								<div className='up-down-arrow'>
									{dataType === 'suggested' && (
										<small className='me-4 text-gray-500'>Suggested</small>
									)}
									{kind === 'onboard' ? (
										<Icon
											icon={
												openCategory === category.category_id
													? 'KeyboardArrowUp'
													: 'KeyboardArrowRight'
											}
											className='text-gray-600 fs-3'
										/>
									) : (
										<Icon
											icon={
												openCategory === category.category_id
													? 'KeyboardArrowUp'
													: 'KeyboardArrowDown'
											}
											className='text-gray-600 fs-3'
										/>
									)}
								</div>
							</div>
						</div>

						{/* Accordion Body */}
						{openCategory?.includes(category.category_id) && (
							<div className='accordion-body'>
								{category.topics.map((topic: any) => (
									<div className='categories-topic' key={topic.topic_id}>
										{/* Topic Checkbox */}
										<Button
											onClick={() =>
												kind === 'placement' &&
												toggleTopic(category.category_id, topic.topic_id)
											}
											className={classNames('p-0 border-0 text-start', {
												'd-flex justify-content-between w-100 ':
													kind !== 'onboard',
												'cursor-pointer': kind === 'placement',
												'cursor-default': kind !== 'placement',
											})}>
											<div className='align-items-center d-flex w-100 gap-3'>
												{kind !== 'manage' && (
													<input
														className='w-15px h-15px cursor-pointer flex-shrink-0'
														type='checkbox'
														checked={topic.topicChecked}
														disabled={permissionStatuses.categoryCreate}
														onClick={(e) => e.stopPropagation()}
														onChange={() =>
															handleTopicChange(
																category.category_id,
																topic.topic_id,
															)
														}
													/>
												)}
												<span className='fw-medium text-gray-900 topic-name w-100'>
													{topic.topic}
												</span>
											</div>

											{/* toggle menu for topics (manage only) */}
											{kind === 'manage' && (
												<TopicActionButton
													onEdit={() => {
														setIsOpenAddTopic(true);
														setEditTopic({ topic });
														setSelectedAccordion(category);
														setModalType('edit');
													}}
													onDelete={(categoryId, topicId, topicName) => {
														if (onDeleteTopic)
															onDeleteTopic(
																categoryId,
																topicId,
																topicName,
															);
													}}
													category={category}
													topic={topic}
													permissionStatuses={{
														edit: permissionStatuses.topicEdit,
														delete: permissionStatuses.topicDelete,
													}}
												/>
											)}

											{/* Arrow for placement mode */}
											{kind === 'placement' && (
												<Icon
													icon={
														openTopics[category.category_id] ===
														topic.topic_id
															? 'KeyboardArrowUp'
															: 'KeyboardArrowDown'
													}
													className='text-gray-600 fs-3 ms-2'
												/>
											)}
										</Button>

										{/* Render Keywords with accordion for placement */}
										{kind === 'placement' ? (
											openTopics[category.category_id] === topic.topic_id && (
												<TopicKeywords
													kind={kind}
													topic={topic}
													categoryId={category.category_id}
													onToggleKeyword={handleKeywordChange}
													onRemoveKeyword={(
														categoryId,
														topicId,
														keywordId,
													) =>
														handleRemoveKeyword(
															categoryId,
															topicId,
															keywordId,
														)
													}
												/>
											)
										) : (
											<TopicKeywords
												kind={kind}
												topic={topic}
												categoryId={category.category_id}
												onRemoveKeyword={(categoryId, topicId, keywordId) =>
													handleRemoveKeyword(
														categoryId,
														topicId,
														keywordId,
													)
												}
											/>
										)}
									</div>
								))}
							</div>
						)}
					</div>
				))}
			</div>
		</>
	);
};

export default BrandCategoriesComponent;
