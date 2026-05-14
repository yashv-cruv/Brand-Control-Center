import { NextPage } from 'next';
import { useCallback, useMemo } from 'react';
import { useFormik } from 'formik';
import Head from 'next/head';
import * as Yup from 'yup';
import { useBrandRouter } from '@hooks/useBrandRouter';
import { questRequirementOptions } from '@common/data/questRequirementOptions';
import { useQuestStore } from '@common/partial/Quest/store';
import { Requirement } from '@common/partial/Quest/type';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import Button from '@components/bootstrap/Button';
import Card, { CardBody, CardFooter, CardHeader } from '@components/bootstrap/Card';
import Icon from '@components/icon/Icon';
import { DragDropContext, Draggable, Droppable, DropResult } from '@hello-pangea/dnd';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader, { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import RequirementRow from '@common/partial/Grow/Quests/Create/Requirements/RequirementRow';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import { dashboardPagesMenu } from '../../../../../../menu';
import CreateQuestLayout from '../Layout';

interface RequirementErrors {
	id?: string;
	action?: string;
	times?: string;
	title?: string;
	entity?: string;
}
const generateId = (): string => `req-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
const optionsMappings = new Map(Object.entries(questRequirementOptions));

const validationSchema = Yup.object().shape({
	requirements: Yup.array()
		.of(
			Yup.object().shape({
				id: Yup.string().required('ID is required'),
				action: Yup.string().required('Action is required'),
				times: Yup.number()
					.required('Number of times is required')
					.min(1, 'Must be at least 1')
					.max(100, 'Cannot exceed 100 times'),
				title: Yup.string()
					.required('Title is required')
					.min(1, 'Title must be at least 3 characters')
					.max(50, 'Title cannot exceed 50 characters'),
				entity: Yup.string().required('Entity is required'),
			}),
		)
		.min(1, 'At least one requirement is needed'),
});

const Index: NextPage = () => {
	const router = useBrandRouter();
	const isEdit = useMemo(() => router.asPath.includes('edit'), [router.asPath]);

	// Get store data and update functions
	const questStoreData = useQuestStore((state) => state[isEdit ? 'editQuest' : 'createQuest']);
	const updateQuest = useQuestStore(
		(state) => state[isEdit ? 'updateEditQuest' : 'updateCreateQuest'],
	);

	const initialRequirements = useMemo(() => {
		const reqs = questStoreData?.requirements || [
			{
				id: generateId(),
				action: 'create',
				times: 1,
				title: '',
				entity: 'community',
			},
		];

		return reqs.map((req) => ({
			...req,
			id: req.id || generateId(),
		}));
	}, [questStoreData?.requirements]);

	// Get next page link
	const getNextPageLink = useCallback(() => {
		return `${router.asPath
			.split('/')
			.slice(0, -1)
			.join('/')}/${dashboardPagesMenu.grow.subMenu.quests.createSteps['budget-reward'].path
			.split('/')
			.pop()}`;
	}, [router.asPath]);

	// Setup formik for form handling
	const formik = useFormik({
		initialValues: {
			requirements: initialRequirements,
		},
		validationSchema,
		validateOnMount: true,
		validateOnChange: true,
		validateOnBlur: true,
		enableReinitialize: true,
		onSubmit: async (values) => {
			try {
				// Save requirements to store
				updateQuest({
					requirements: values.requirements,
					stepsCleared:
						(questStoreData?.stepsCleared ?? 0) < 3
							? 3
							: (questStoreData?.stepsCleared ?? 0),
				});
				// Navigate to next page
				await router.push(getNextPageLink());
			} catch (error) {
				console.error('Error updating requirements:', error);
			}
		},
	});

	// Handler for deleting a requirement
	const handleDelete = useCallback(
		(id: string) => {
			const updatedRequirements = formik.values.requirements
				.filter((req) => req.id !== id)
				.map((req) => ({ ...req }));
			formik.setFieldValue('requirements', updatedRequirements);
		},
		[formik],
	);

	// Handler for updating a requirement field
	const handleRequirementChange = useCallback(
		(id: string, field: keyof Requirement, value: string | number) => {
			const updatedRequirements = formik.values.requirements.map((req) => {
				if (req.id !== id) return req;

				// Handle action change - also update entity to first available option
				if (field === 'action') {
					const actionValue = value as string;
					const options = optionsMappings.get(actionValue);
					const firstEntityOption = options && options.length > 0 ? options[0] : '';

					return {
						...req,
						action: actionValue,
						entity: firstEntityOption,
					};
				}

				// Handle other field changes
				return { ...req, [field]: value };
			});

			formik.setFieldValue('requirements', updatedRequirements, true);
		},
		[formik],
	);

	// Handler for adding a new requirement
	const addRequirement = useCallback(() => {
		if (formik.values.requirements.length >= 10) return;

		const newIndex = formik.values.requirements.length;

		formik.setFieldValue(
			'requirements',
			[
				...formik.values.requirements,
				{
					id: generateId(),
					action: 'create',
					times: 1,
					title: '',
					entity: 'community',
					index: newIndex, // Set index to current length
				},
			],
			true,
		);
	}, [formik]);

	// Handler for drag and drop reordering
	const handleDragEnd = useCallback(
		(result: DropResult) => {
			if (!result.destination) return;

			const items = Array.from(formik.values.requirements);
			const [reorderedItem] = items.splice(result.source.index, 1);
			items.splice(result.destination.index, 0, reorderedItem);

			// Update indices after reordering
			const updatedItems = items.map((item, idx) => ({
				...item,
				index: idx,
			}));

			formik.setFieldValue('requirements', updatedItems);
		},
		[formik],
	);

	return (
		<PageWrapper>
			<Head>
				<title>
					{isEdit ? 'Edit' : 'Create'} {dashboardPagesMenu.grow.subMenu.quests.text}
				</title>
			</Head>
			<SubHeader className='mt-4'>
				<SubHeaderLeft>
					<Breadcrumb
						list={[
							{
								title: dashboardPagesMenu.grow.subMenu.quests.text,
								to: router.generatePath(
									dashboardPagesMenu.grow.subMenu.quests.path,
								),
							},
							{ title: isEdit ? 'Edit' : 'Create', to: router.asPath },
							{ title: 'Objective', to: '#' },
						]}
					/>
				</SubHeaderLeft>
				<SubHeaderRight>
					<TopNavRightSideComponent />
				</SubHeaderRight>
			</SubHeader>

			<CreateQuestLayout>
				<form onSubmit={formik.handleSubmit}>
					<Card stretch>
						<CardHeader>
							<div className='fw-semibold fs-18px'>Set up your requirements</div>
						</CardHeader>
						<CardBody isScrollable className='pt-0'>
							{/* Show error if requirements array has errors */}
							{formik.errors.requirements &&
								typeof formik.errors.requirements === 'string' && (
									<div className='alert alert-danger'>
										{formik.errors.requirements}
									</div>
								)}
							{/* Drag and drop context for requirements */}
							<DragDropContext onDragEnd={handleDragEnd}>
								<Droppable droppableId='requirements'>
									{(droppableProvided) => (
										<div
											ref={droppableProvided.innerRef}
											{...droppableProvided.droppableProps}
											className='d-flex flex-column gap-2'>
											{formik.values.requirements.map(
												(requirement, index) => (
													<Draggable
														key={requirement.id}
														draggableId={requirement.id}
														index={index}>
														{(draggableProvided, snapshot) => (
															<div
																ref={draggableProvided.innerRef}
																{...draggableProvided.draggableProps}
																style={{
																	...draggableProvided
																		.draggableProps.style,
																	opacity: snapshot.isDragging
																		? 0.8
																		: 1,
																}}>
																<div
																	{...draggableProvided.dragHandleProps}
																	className='d-flex align-items-center'>
																	<RequirementRow
																		requirement={requirement}
																		onUpdate={
																			handleRequirementChange
																		}
																		onDelete={handleDelete}
																		error={
																			(
																				formik.errors
																					.requirements as RequirementErrors[]
																			)?.[index]
																		}
																		isOnly={
																			formik.values
																				.requirements
																				.length === 1
																		}
																		requirementsLength={
																			formik.values
																				.requirements.length
																		}
																	/>
																</div>
															</div>
														)}
													</Draggable>
												),
											)}
											{droppableProvided.placeholder}
										</div>
									)}
								</Droppable>
							</DragDropContext>
							{/* Add requirement button */}
							<Button
								type='button'
								className='btn text-primary mt-4 d-flex align-items-center gap-2 px-2 bg-transparent'
								style={{ width: '215px' }}
								onClick={addRequirement}
								isDisable={formik.values.requirements.length >= 10}>
								<Icon icon='Add' size='lg' className='d-flex align-items-center' />
								<span className='d-flex align-items-center'>
									Add another requirement
								</span>
							</Button>
						</CardBody>
						<CardFooter className='justify-content-end align-items-center gap-3'>
							<Button color='primary' isLight onClick={() => router.back()}>
								Back
							</Button>
							<Button
								type='submit'
								color='primary'
								isDisable={!formik.isValid || formik.isSubmitting}>
								Next
							</Button>
						</CardFooter>
					</Card>
				</form>
			</CreateQuestLayout>
		</PageWrapper>
	);
};

export default Index;
