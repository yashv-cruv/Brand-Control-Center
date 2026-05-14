import React, { useEffect, useState } from 'react';
import { FieldArray, Form, Formik } from 'formik';
import { useBrandRouter } from '@hooks/useBrandRouter';
import { useCategoryStore } from '@common/partial/OnboardSteps/BrandCategories/store';
import { modalConfigs } from '@common/data/modalConfigs';
import GenericModal from '@components/GenericModal';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import Card from '@components/bootstrap/Card';
import Icon from '@components/icon/Icon';
import {
	createPlacementAPI,
	deleteStyleAPI,
	getConsumerJourneyAPI,
	getPlacementStyleAPI,
	getPlacementStylesAPI,
	updatePlacementStyleAPI,
} from '@lib/api/placement';
import { brandCategoryListAPI } from '@lib/api/onbordingstep';
import {
	buildPayloadFromStyle,
	DEFAULT_VALUE,
	transformCategories,
	transformStyles,
	validationSchema,
} from './utils';
import { Layout } from './Layout';
import { FormAccordion } from './FormAccordion';
import { TConsumerData } from '../types';
import { VariableProvider } from '../VariableContext';
import { dashboardPagesMenu } from '../../../../../menu';

interface IPlacementForm {
	placementId?: string | undefined;
}

export const PlacementForm: React.FC<IPlacementForm> = ({ placementId = '' }) => {
	const { selectedCategoryWithIds, selectedCategory } = useCategoryStore();
	const router = useBrandRouter();

	const [styleModal, setStyleModal] = useState(false);
	const [styleItems, setStyleItems] = useState<{
		title: string;
		id: string;
		index: number | null;
	}>({
		title: '',
		id: '',
		index: null,
	});

	const [sectionModal, setSectionModal] = useState(false);
	const [sectionItems, setSectionItems] = useState<{
		title: string;
		id: string;
		index: number;
	}>({
		title: '',
		id: '',
		index: 0,
	});

	const [consumerData, setConsumerData] = useState<TConsumerData[]>([]);
	const [stylesList, setStylesList] = useState<any>({ styles: [] });
	const [isFetchStyles, setIsFetchStyles] = useState(true);
	const [selectedConsumer, setSelectedConsumer] = useState([]);
	const [isDeleteStyleLoader, setIsDeleteStyleLoader] = useState(false);
	const [updateStyleLoader, setUpdateStyleLoader] = useState(false);
	const [removeFn, setRemoveFn] = useState<((index: number) => void) | null>(null);
	const [activeIndex, setActiveIndex] = useState<number | null>(0);
	const [loadingMap, setLoadingMap] = useState<{ [key: string]: boolean }>({});
	const [saveIndex, setSaveIndex] = useState<number | null>(null);
	const [consumerError, setConsumerError] = useState(false);
	const [categoriesError, setCategoriesError] = useState(false);
	const [fetchCategories, setIsFetchCategories] = useState(false);
	const [isNextReady, setIsNextReady] = useState(false);
	const [isDirtyCat, setIsDirtyCat] = useState(false);

	// get list of styles
	const getStyleList = (id: string) => {
		getPlacementStylesAPI(id)
			.then((res) => {
				setStylesList({ styles: transformStyles(res.data || []) });
			})
			.catch((error) => console.log('ERROR IN GET STYLE LIST::', error))
			.finally(() => {
				setIsFetchStyles(false);
			});
	};

	// update only accordion style
	const refreshOneStyle = async (placement_Id: string, styleId: string) => {
		try {
			const updated = await getPlacementStyleAPI(placement_Id, styleId);
			if (updated.code === 200) {
				const newStyle = transformStyles([updated.data])[0];
				setStylesList((prev: any) => ({
					...prev,
					styles: prev.styles.map((style: any) =>
						style.id === styleId ? newStyle : style,
					),
				}));
			}
		} catch (error) {
			// console.log('ERROR IN REFRESH ONE STYLE::', error);
		}
	};

	// get consumer journey
	const getConsumerJourney = () => {
		getConsumerJourneyAPI()
			.then((res) => {
				if (res.code === 200) setConsumerData(res.data);
			})
			.catch((error) => console.log('ERROR IN GET CONSUMER JOURNEY::', error));
	};

	// ✅ turn getCategoryList into an async function that RETURNS transformed categories
	const getCategoryList = async () => {
		try {
			const res = await brandCategoryListAPI();
			if (res.code === 200) {
				return transformCategories(res.data);
			}
			return [];
		} catch (error) {
			// console.log('ERROR IN GET CATEGORY LIST::', error);
			return [];
		}
	};

	useEffect(() => {
		if (!placementId) return;

		const fetchData = async () => {
			const cats = await getCategoryList();

			// Always fetch consumer journey
			await getConsumerJourney();

			if (placementId === 'new') {
				// setIsFetchStyles(true);

				// ✅ For NEW placement → add default style if none exist
				setStylesList((prev: any) => {
					if (!prev.styles.length) {
						return {
							...prev,
							styles: [
								{
									...DEFAULT_VALUE,
									categories: transformCategories(cats),
								},
							],
						};
					}
					return prev;
				});

				setIsFetchStyles(false);
			} else {
				// ✅ For EXISTING placement → fetch styles only
				await getStyleList(placementId);

				// Force re-render after style list updates
				setStylesList((prev: any) => ({ ...prev }));
			}
		};

		fetchData();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [placementId]);

	if (isFetchStyles) {
		return (
			<Card
				stretch
				className='rounded-0 m-0 h-100 shadow-none d-flex align-items-center justify-content-center'>
				<Spinner color='primary' />
			</Card>
		);
	}

	return (
		<VariableProvider>
			{/* DELETE STYLE */}
			<GenericModal
				isOpen={styleModal}
				config={{
					...(styleItems.id
						? {
								...modalConfigs.deletePlacementStyle,
								message: (
									<>
										Are you sure you want to delete the style{' '}
										<strong>{styleItems?.title}</strong>? All progress will be
										lost.
									</>
								),
							}
						: modalConfigs.deleteStyle),
				}}
				items={styleItems}
				isLoading={isDeleteStyleLoader}
				onClose={() => setStyleModal(false)}
				onProceed={(id: any) => {
					if (styleItems.id) {
						// existing style
						setIsDeleteStyleLoader(true);
						deleteStyleAPI(placementId, id)
							.then((res) => {
								if (res.code === 200) {
									showNotification(
										<>
											<Icon
												icon='Check'
												color='success'
												size='lg'
												className='me-2'
											/>{' '}
											Style has been deleted
										</>,
										'',
									);
									getStyleList(placementId);
								}
							})
							.catch((error) => console.log('ERROR IN DELETE STYLE::', error))
							.finally(() => {
								setIsDeleteStyleLoader(false);
								setStyleModal(false);
							});
					} else if (styleItems.index !== null) {
						removeFn?.(styleItems.index);
						setStyleModal(false);
					}
				}}
			/>

			<Formik
				validateOnMount
				validateOnBlur
				validateOnChange
				enableReinitialize
				initialValues={stylesList}
				validationSchema={validationSchema}
				onSubmit={async (values) => {
					if (saveIndex === null) return;

					const styleConfig = values.styles[saveIndex];

					if (!styleConfig?.consumerJourney.length || !selectedCategory.length) {
						if (!styleConfig?.consumerJourney.length) {
							setConsumerError(true);
						}
						if (!selectedCategory.length) {
							setCategoriesError(true);
						}
						return;
					}

					// @ts-ignore // always reset position order
					styleConfig.sections = (styleConfig.sections || []).map((s, idx) => ({
						...s,
						position: idx + 1,
					}));

					const payload = buildPayloadFromStyle(
						styleConfig,
						selectedCategoryWithIds,
						styleConfig?.consumerJourney,
					);

					if (placementId !== 'new') {
						try {
							setUpdateStyleLoader(true);
							setIsNextReady(false);
							const res = await updatePlacementStyleAPI(payload, placementId);
							if (res.code === 200) {
								showNotification(
									<>
										<Icon
											icon='Check'
											color='success'
											size='lg'
											className='me-2'
										/>{' '}
										{res.message}
									</>,
									'',
								);

								if (styleConfig.id) {
									// update only active accordion style
									await refreshOneStyle(placementId, styleConfig.id);
								} else {
									// if new style just got created → refresh whole list
									await getStyleList(placementId);
								}
								setIsNextReady(true);
							}
						} catch (error: any) {
							// console.log('ERROR IN UPDATE STYLE::', error);
							setIsNextReady(false);
							if (error?.response?.data?.data?.err_msg) {
								showNotification(error?.response?.data?.data?.err_msg, '');
							} else {
								showNotification('Something went wrong', '');
							}
						} finally {
							setUpdateStyleLoader(false);
						}
					} else {
						try {
							setUpdateStyleLoader(true);
							setIsNextReady(false);
							const res = await createPlacementAPI(payload);
							if (res.code === 200) {
								router.push(
									`${dashboardPagesMenu.grow.subMenu.placement.path}/${res.data._id}/style?type=new`,
								);
							}
						} catch (error: any) {
							if (error?.response?.data?.data?.err_msg) {
								showNotification(error?.response?.data?.data?.err_msg, '');
							} else {
								showNotification('Something went wrong', '');
							}
							setIsNextReady(false);
						} finally {
							setUpdateStyleLoader(false);
						}
					}
				}}>
				{(formik) => {
					const { values, errors } = formik;

					return (
						<>
							{/* DELETE SECTION TITLE */}
							<GenericModal
								isOpen={sectionModal}
								config={{
									...modalConfigs.deletePlacementSection,
									message: (
										<>
											Are you sure you want to delete the section{' '}
											<strong>{sectionItems?.title}</strong>? All progress
											will be lost.
										</>
									),
								}}
								items={sectionItems}
								isLoading={updateStyleLoader}
								onClose={() => setSectionModal(false)}
								onProceed={async () => {
									if (!sectionItems) return;

									const { id, index } = sectionItems;
									const { sections = [] } = formik.values.styles[index] || {};

									// remove + reassign positions
									const updatedSections = sections
										.filter((s: any) => s._id !== id)
										.map((s: any, idx: number) => ({
											...s,
											position: idx + 1,
										}));

									// build payload for API
									const styleConfig = {
										...formik.values.styles[index],
										sections: updatedSections,
									};
									const payload = buildPayloadFromStyle(
										styleConfig,
										selectedCategoryWithIds,
									);
									payload.consumer_journey_ids = selectedConsumer?.map(
										(item: any) => item.id,
									);

									try {
										setUpdateStyleLoader(true);
										const res = await updatePlacementStyleAPI(
											payload,
											placementId,
										);

										if (res.code === 200) {
											// update formik only after API success
											formik.setFieldValue(
												`styles[${index}].sections`,
												updatedSections,
											);
											showNotification(
												<>
													<Icon
														icon='Check'
														color='success'
														size='lg'
														className='me-2'
													/>{' '}
													Section has been deleted
												</>,
												'',
											);
										}
									} catch (error) {
										console.error('ERROR IN DELETE SECTION TITLE:', error);
									} finally {
										setUpdateStyleLoader(false);
										setSectionModal(false);
									}
								}}
							/>

							<Form className='w-100 h-100'>
								<FieldArray name='styles'>
									{({ insert, remove }) => {
										// store remove in state so GenericModal can access it
										if (!removeFn) {
											setRemoveFn(() => (index: number) => {
												// First remove from Formik
												remove(index);

												// Also remove from stylesList state so Formik doesn't reinitialize with old value
												setStylesList((prev: any) => {
													const updatedStyles = [...prev.styles];
													updatedStyles.splice(index, 1);
													return { ...prev, styles: updatedStyles };
												});
											});
										}

										const isSave =
											!selectedCategory.length ||
											Object.keys(errors).length > 0 ||
											values.styles.some((s: any) => !s.id) ||
											(!isNextReady &&
												values.styles.some((s: any) => !s.id)) ||
											formik.dirty ||
											isDirtyCat;
										// console.log('values.styles', values.styles);

										return (
											<Layout
												isDisable={isSave}
												onAddStyle={() => {
													insert(0, DEFAULT_VALUE);
													setSelectedConsumer([]);
													setActiveIndex(0);
													setIsFetchCategories(true);
													getCategoryList()
														.then((cats: any) => {
															setStylesList((prev: any) => {
																const newStyles = [...prev.styles];
																newStyles.splice(0, 0, {
																	...DEFAULT_VALUE,
																	categories:
																		transformCategories(cats),
																});
																return {
																	...prev,
																	styles: newStyles,
																};
															});
														})
														.finally(() => setIsFetchCategories(false));
												}}
												onNext={() =>
													router.push(
														`${dashboardPagesMenu.grow.subMenu.placement.path}/${placementId}/configure?type=isEdit`,
													)
												}
												disableAdd={
													values.styles.some((s: any) => !s.id) ||
													values.styles?.some((style: any) =>
														style?.title?.startsWith('@'),
													)
												}>
												{/* {console.log('values', values)} */}
												{(values?.styles || []).map(
													(_: any, index: number) => (
														<FormAccordion
															key={values.styles[index].id || index}
															index={index}
															styleId={values.styles[index]?.id}
															title={values.styles[index].title}
															sectionsCount={
																values.styles[index].sections
																	.length ||
																values.styles[index].sections_count
															}
															consumerData={consumerData}
															// defaultConsumerIds={
															// 	values.styles[index].consumerJourney
															// }
															selectedConsumer={(selected: any) => {
																setSelectedConsumer(selected);
																if (selected.length) {
																	setConsumerError(false);
																}
															}}
															categories={
																values.styles[index].categories
															}
															onDeleteStyle={() => {
																if (values.styles[index].id) {
																	// existing style → modal for API delete
																	const id =
																		values.styles[
																			index
																		].id.toString();
																	setStyleItems({
																		title: values.styles[index]
																			.title,
																		id,
																		index: null,
																	});
																} else {
																	// new style → modal for unsaved style delete
																	setStyleItems({
																		title: values.styles[index]
																			.title,
																		id: '',
																		index,
																	});
																}
																setStyleModal(true);
															}}
															onSaveOne={() => {
																setSaveIndex(index);
																formik.handleSubmit();
															}}
															isLoading={updateStyleLoader}
															isSave={isSave}
															styles={values.styles}
															onBeforeOpen={async (styleId) => {
																try {
																	setLoadingMap((prev) => ({
																		...prev,
																		[styleId]: true,
																	}));
																	const res =
																		await getPlacementStyleAPI(
																			placementId,
																			styleId,
																		);

																	if (res.code === 200) {
																		const updatedStyle =
																			transformStyles([
																				res.data,
																			])[0];

																		setStylesList(
																			(prev: any) => ({
																				...prev,
																				styles: prev.styles.map(
																					(style: any) =>
																						style.id ===
																						styleId
																							? updatedStyle
																							: style,
																				),
																			}),
																		);
																	}
																	return res.code === 200;
																} catch {
																	return false;
																} finally {
																	setLoadingMap((prev) => ({
																		...prev,
																		[styleId]: false,
																	}));
																}
															}}
															activeIndex={activeIndex}
															setActiveIndex={setActiveIndex}
															loadingMap={
																loadingMap[values.styles[index]?.id]
															}
															onResponse={async (styleId) => {
																try {
																	const cats =
																		await getCategoryList();
																	setStylesList((prev: any) => ({
																		...prev,
																		styles: prev.styles.map(
																			(style: any) =>
																				style.id === styleId
																					? {
																							...style,
																							categories:
																								cats,
																						}
																					: style,
																		),
																	}));
																} catch (err) {
																	// console.log(
																	// 	'ERROR in getCategoryList::',
																	// 	err,
																	// );
																}
															}}
															consumerError={consumerError}
															categoriesError={categoriesError}
															fetchCategories={fetchCategories}
															onDeleteSection={({
																title,
																id,
																index: sectionIndex,
															}) => {
																setSectionItems({
																	title,
																	id,
																	index: sectionIndex,
																});
																setSectionModal(true);
															}}
															onDirtyCat={(dirty: boolean) => {
																setIsDirtyCat(dirty);
															}}
														/>
													),
												)}
											</Layout>
										);
									}}
								</FieldArray>
							</Form>
						</>
					);
				}}
			</Formik>
		</VariableProvider>
	);
};
