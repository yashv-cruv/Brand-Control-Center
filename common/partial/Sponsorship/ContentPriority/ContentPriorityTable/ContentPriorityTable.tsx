import { useCallback, useEffect, useRef, useState } from 'react';
import { FieldArray, Form, Formik } from 'formik';
import classNames from 'classnames';
import * as Yup from 'yup';
import { DragDropContext, Droppable, DropResult } from '@hello-pangea/dnd';
import { useBrandRouter } from '@hooks/useBrandRouter';
import { flexibleUrlRegex } from '@lib/regex';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
	CardSubTitle,
	CardTitle,
} from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import { updateSponsoredPostsAPI } from '@lib/api/v2/sponsorship';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { hasPermission } from '@common/function/permissionUtils';
import { TableHeader, TableRow as TableRowComponent } from './table';
import { useDragAutoScroll } from './hooks';
import { TableRow } from './types';
import { dashboardPagesMenu } from '../../../../../menu';

interface ContentPriorityTableProps {
	sponsorshipId: string;
	data: any[];
}

type TInitialValues = { rows: Partial<TableRow>[] };

const ContentPriorityTable = ({ sponsorshipId, data }: ContentPriorityTableProps) => {
	const router = useBrandRouter();
	const canEdit = hasPermission('sponsorship', 'edit');
	const scrollContainerRef = useRef<HTMLDivElement>(null);

	const [initialValues, setInitialValues] = useState<TInitialValues>({ rows: data });
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [openConfirmationModal, setOpenConfirmationModal] = useState<{
		open: boolean;
		items: any[];
	}>({ open: false, items: [] });

	const { handleDragUpdate, handleDragEnd: cleanupDragEnd } = useDragAutoScroll({
		containerRef: scrollContainerRef,
	});

	const SPONSORSHIP_PATH = dashboardPagesMenu.monetize.subMenu.sponsorship.path;
	const REVIEW_PATH = `${SPONSORSHIP_PATH}/${sponsorshipId}/configuration/content-priority/review`;

	const validationSchema = Yup.object({
		rows: Yup.array().of(
			Yup.object({
				activeStatus: Yup.boolean(),

				linkouts: Yup.array()
					.of(
						Yup.object({
							cta_link: Yup.string()
								.nullable()
								.test('valid-url', 'Invalid URL', function (value) {
									if (!value) return true;
									return flexibleUrlRegex.test(value);
								}),

							cta_text: Yup.string()
								.nullable()
								.test('valid-text', 'Invalid button text', function (value) {
									if (!value) return true;
									return /\S/.test(value);
								})
								.test('max-length', 'Button text is too long', function (value) {
									if (!value) return true;
									return value.length <= 24;
								}),
						}),
					)
					.test('check-cta-required', '', function (linkouts) {
						const row = this.parent as any;
						if (row.activeStatus && Array.isArray(linkouts)) {
							const firstLinkout = linkouts[0];
							if (!firstLinkout?.cta_link) {
								return this.createError({
									path: `${this.path}.0.cta_link`,
									message: 'CTA Link is required',
								});
							}
							if (!firstLinkout?.cta_text) {
								return this.createError({
									path: `${this.path}.0.cta_text`,
									message: 'CTA Text is required',
								});
							}
						}
						return true;
					}),

				pixel_url: Yup.string()
					.nullable()
					.test('valid-pixel-url', 'Invalid URL', function (value) {
						if (!value) return true;
						return /\S/.test(value) && flexibleUrlRegex.test(value);
					}),

				gtm_track_id: Yup.string()
					.nullable()
					.test('valid-gtm', 'Invalid GTM Tracking', function (value) {
						if (!value) return true;
						return /\S/.test(value);
					}),
			}),
		),
	});

	const handleDragEnd = useCallback(
		(result: DropResult) => {
			cleanupDragEnd();

			const { source, destination } = result;

			// If dropped outside the list, don't reorder
			if (!destination) {
				return;
			}

			// If dropped in the same position, don't reorder
			if (
				source.droppableId === destination.droppableId &&
				source.index === destination.index
			) {
				return;
			}

			// Reorder rows
			setInitialValues((prev: TInitialValues) => {
				const newRows = Array.from(prev.rows);
				const [movedRow] = newRows.splice(source.index, 1);
				newRows.splice(destination.index, 0, movedRow);
				return { rows: newRows };
			});
		},
		[cleanupDragEnd],
	);

	const mapFormDataToApi = (values: any[] = []) => {
		return values.map(({ id, activeStatus, ...restKeys }) => {
			const firstLinkout = restKeys?.linkouts?.[0];

			const updatedKeys = restKeys;

			if (updatedKeys.nickname) {
				delete updatedKeys.nickname;
			}

			if (updatedKeys.thumb_url) {
				delete updatedKeys.thumb_url;
			}

			if (updatedKeys.description === '') {
				updatedKeys.description = null;
			}

			if (updatedKeys.pixel_url === '') {
				updatedKeys.pixel_url = null;
			}

			if (updatedKeys.gtm_track_id === '') {
				updatedKeys.gtm_track_id = null;
			}

			// If the first linkout doesn't have a CTA link, we consider the row as inactive and remove all linkouts
			// If the first linkout has no links array (undefined/null), treat the row as having
			// no active linkouts and return an empty linkouts array to clear any existing entries.
			if (!firstLinkout?.links?.length) {
				return { ...updatedKeys, linkouts: [] };
			}

			return {
				...updatedKeys,
				linkouts: [
					{
						...firstLinkout,
						// Check "Add Button" switch status if that is true so pass link otherwise null
						cta_link: activeStatus === true ? firstLinkout?.cta_link : null,
						cta_text: activeStatus === true ? firstLinkout?.cta_text : null,
						links: firstLinkout?.links?.map(({ id: _, ...rest }: any) => rest) || [],
					},
				],
			};
		});
	};

	const updateContentPriority = (posts: any, redirectPath?: string) => {
		if (!canEdit) return;
		setIsSubmitting(true);
		updateSponsoredPostsAPI({ sponsorshipId, videos: posts })
			.then(({ code }) => {
				if (code !== 200) {
					showNotification('Error!', 'Failed to save changes. Try again');
					return;
				}
				showNotification('Success!', 'Changes saved');
				router.push(redirectPath || REVIEW_PATH).finally(() => setIsSubmitting(false));
			})
			.catch(() => {
				setIsSubmitting(false);
				showNotification('Error!', 'Failed to save changes. Try again');
			});
	};

	// Reset the form when the component unmounts
	useEffect(() => {
		return () => {
			setInitialValues({ rows: [] });
		};
	}, []);

	return (
		<>
			{/* Save changes confirmation modal */}
			<GenericModal
				config={modalConfigs.saveSponsorshipChanges}
				isOpen={openConfirmationModal.open}
				onClose={() => setOpenConfirmationModal({ open: false, items: [] })}
				onApiCall={() => {
					router.replace(SPONSORSHIP_PATH);
				}}
				isLoading={isSubmitting}
				onProceed={() => {
					updateContentPriority(
						mapFormDataToApi(openConfirmationModal.items),
						SPONSORSHIP_PATH,
					);
				}}
			/>

			<Formik
				initialValues={initialValues}
				validateOnChange
				validationSchema={validationSchema}
				onSubmit={(values) => {
					updateContentPriority(mapFormDataToApi(values.rows));
				}}>
				{({ values, isValid, dirty, handleSubmit }) => {
					return (
						<Form className='h-100'>
							<Card stretch className='rounded-1'>
								<CardHeader className='flex-column align-items-start border-bottom pb-3'>
									<CardTitle className='fs-18px fw-semibold'>
										Set up the content priority
									</CardTitle>
									<CardSubTitle className='fw-medium text-gray-700'>
										Arrange the sequence of content based on your funnel and add
										details to track video views on the post level.
									</CardSubTitle>
								</CardHeader>
								<CardBody isScrollable>
									<FieldArray name='rows'>
										{({ move }) => (
											<DragDropContext
												onDragEnd={(result) => {
													if (!result.destination) return;
													handleDragEnd(result);
													move(
														result.source.index,
														result.destination.index,
													);
												}}
												onDragUpdate={handleDragUpdate}>
												<div
													className={classNames(
														'border border-radius-12 overflow-x-auto',
														'overflow-y-auto position-relative h-100',
													)}
													ref={scrollContainerRef}>
													<table className='table table-custom mb-0'>
														<TableHeader />
														<Droppable
															droppableId='table-body'
															type='TASK'>
															{(provided, snapshot) => (
																<tbody
																	ref={provided.innerRef}
																	data-rfd-droppable-context-id={
																		provided.droppableProps[
																			'data-rfd-droppable-context-id'
																		]
																	}
																	data-rfd-droppable-id={
																		provided.droppableProps[
																			'data-rfd-droppable-id'
																		]
																	}
																	style={{
																		backgroundColor:
																			snapshot.isDraggingOver
																				? '#f0f0f0'
																				: 'transparent',
																	}}>
																	{values.rows.map(
																		(row, index) => (
																			<TableRowComponent
																				key={row.uuid}
																				row={
																					values.rows[
																						index
																					] as TableRow
																				}
																				rowIndex={index}
																				isReadOnly={
																					!canEdit
																				}
																			/>
																		),
																	)}

																	{provided.placeholder}
																</tbody>
															)}
														</Droppable>
													</table>
												</div>
											</DragDropContext>
										)}
									</FieldArray>
								</CardBody>
								<CardFooter className='border-top py-2'>
									<CardFooterRight>
										<Button
											color='primary'
											isLink
											isDisable={!canEdit || isSubmitting || !dirty}
											onClick={() => {
												if (!canEdit || isSubmitting || !dirty) return;
												setOpenConfirmationModal({
													open: true,
													items: values.rows,
												});
											}}>
											Cancel
										</Button>
										<Button
											color='primary'
											isDisable={isSubmitting || !isValid}
											onClick={() => {
												if (isSubmitting) return;
												if (!canEdit || !dirty) {
													router
														.push(REVIEW_PATH)
														.finally(() => setIsSubmitting(false));
													return;
												}
												handleSubmit();
											}}>
											{isSubmitting && <Spinner isSmall inButton />}
											Update & Next
										</Button>
									</CardFooterRight>
								</CardFooter>
							</Card>
						</Form>
					);
				}}
			</Formik>
		</>
	);
};

export { ContentPriorityTable };
