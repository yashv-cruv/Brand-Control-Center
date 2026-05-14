import React, { FC, useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import Textarea from '@components/bootstrap/forms/Textarea';
import Button from '@components/bootstrap/Button';
import Input from '@components/bootstrap/forms/Input';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Icon from '@components/icon/Icon';
import { IBrandGuidelines } from './type';

interface CustomGuidelineProps {
	addCustomModal?: boolean;
	modalStatus: 'Add' | 'New' | 'Edit';
	onSetAddCustomModal: (status: boolean) => void;
	onSelectedItems?: (selectedItems: IBrandGuidelines[]) => void;
	handleModalType: (type: 'Edit' | 'Add') => void;
	oldGuidelines?: IBrandGuidelines[];
}

const CustomGuideline: FC<CustomGuidelineProps> = ({
	addCustomModal,
	modalStatus,
	onSelectedItems,
	onSetAddCustomModal,
	handleModalType,
	oldGuidelines = [],
}) => {
	const [filterArray, setFilterArray] = useState<any>([]);
	const [selectedCustom, setSelectedCustom] = useState<IBrandGuidelines[]>([]);
	const [editItemId, setEditItemId] = useState<number | null>(null);

	const ValidationSchema = Yup.object({
		title: Yup.string()
			.required('Required')
			.max(50, 'Title must be maximum 50 characters.')
			.test('not-only-spaces', 'Invalid title', (value: string) => value?.trim() !== '')
			.test('unique-title', 'This title already exists.', (value: string) => {
				return !oldGuidelines.some(
					(g) => g.title.trim().toLowerCase() === value?.trim().toLowerCase(),
				);
			})
			.test('unique-title-new', 'This title already exists.', (value: string) => {
				return !selectedCustom.some(
					(g) =>
						g.title.trim().toLowerCase() === value?.trim().toLowerCase() &&
						(editItemId === null || g.id !== editItemId),
				);
			}),
		description: Yup.string()
			.required('Required')
			.max(160, 'Description must be maximum 160 characters.')
			.test(
				'not-only-spaces',
				'Invalid description',
				(value: string) => value?.trim() !== '',
			),
	});

	const formik = useFormik({
		initialValues: {
			title: '',
			description: '',
		},
		validationSchema: ValidationSchema,
		validateOnChange: true,
		validateOnMount: true,
		enableReinitialize: true,
		onSubmit: (values) => {
			if (editItemId !== null) {
				const updatedArray = filterArray.map((item: IBrandGuidelines) =>
					item.id === editItemId
						? { ...item, title: values.title, description: values.description }
						: item,
				);
				setFilterArray(updatedArray);
				setSelectedCustom(
					selectedCustom.map((item: IBrandGuidelines) =>
						item.id === editItemId
							? { ...item, title: values.title, description: values.description }
							: item,
					),
				);
				setEditItemId(null);
			} else {
				const newArray: IBrandGuidelines = {
					id: filterArray.length + 1,
					title: values.title,
					description: values.description,
					position: filterArray.length + 1,
				};
				const newFilterArray = [...filterArray, newArray];
				setFilterArray(newFilterArray);
				setSelectedCustom([...selectedCustom, newArray]);
			}
			formik.resetForm();
			handleModalType('Add');
			onSetAddCustomModal(false);
		},
	});

	const handleClickCustom = (itemId: number) => {
		const selectedGuideline = filterArray.find((guideline: any) => guideline.id === itemId);

		if (selectedGuideline) {
			const isSelected = selectedCustom.some((item: IBrandGuidelines) => item.id === itemId);

			if (isSelected) {
				setSelectedCustom(
					selectedCustom.filter((item: IBrandGuidelines) => item.id !== itemId),
				);
			} else {
				setSelectedCustom([...selectedCustom, selectedGuideline]);
			}
		}
	};

	useEffect(() => {
		// Invoke the callback with the updated selectedItems whenever it changes
		if (onSelectedItems) {
			onSelectedItems(selectedCustom);
		}
	}, [selectedCustom, onSelectedItems]);

	const handleEditGuideline = (item: IBrandGuidelines) => {
		onSetAddCustomModal(true);
		setEditItemId(item.id);
		formik.setFieldValue('title', item.title);
		formik.setFieldValue('description', item.description);
		handleModalType('Edit');
	};

	useEffect(() => {
		if (modalStatus === 'Add') {
			formik.resetForm();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [modalStatus]);

	return (
		<>
			{addCustomModal && (
				<form onSubmit={formik.handleSubmit}>
					<div
						style={{
							height: 'calc(100vh - 130px)',
						}}>
						<div className='row'>
							<div className='col-md-12 mb-3'>
								<FormGroup
									isRequired
									id='title'
									label='Title'
									currentCharLength={formik.values.title.length}
									charLength={50}>
									<Input
										type='text'
										onChange={formik.handleChange}
										onBlur={formik.handleBlur}
										value={formik.values.title}
										isValid={formik.isValid}
										isTouched={formik.touched.title}
										invalidFeedback={formik.errors.title}
										validFeedback='Looks good!'
										placeholder='Enter Title'
									/>
								</FormGroup>
							</div>
							<div className='col-md-12 mb-3'>
								<FormGroup
									isRequired
									id='description'
									label='Description'
									currentCharLength={formik.values.description.length}
									charLength={160}>
									<Textarea
										onChange={formik.handleChange}
										onBlur={formik.handleBlur}
										value={formik.values.description}
										isValid={formik.isValid}
										isTouched={formik.touched.description}
										invalidFeedback={formik.errors.description}
										validFeedback='Looks good!'
										placeholder='Enter Description'
									/>
								</FormGroup>
							</div>
						</div>
					</div>
					<div className='row'>
						<div className='col-auto p-3'>
							<Button
								type='submit'
								isDisable={!formik.isValid}
								color='primary'
								// onClick={formik.handleSubmit}
							>
								Save
							</Button>
							<Button
								className='ms-3'
								isLink
								type='button'
								color='primary'
								onClick={() => {
									onSetAddCustomModal(false);
									handleModalType('Add');
									formik.resetForm();
								}}>
								Cancel
							</Button>
						</div>
					</div>
				</form>
			)}

			{!addCustomModal && (
				<div className='row'>
					<div className='col-md-12'>
						{filterArray.map((item: any) => (
							<div
								className={`border mb-3 rounded-1 d-flex justify-content-between gap-3 cursor-pointer p-3 ${
									selectedCustom.some((item1: any) => item1.id === item.id)
										? 'bg-gray-100 border'
										: 'bg-gray-100 border border-transparent'
								}`}
								role='button'
								tabIndex={0}
								onClick={() => handleClickCustom(item.id)}
								onKeyDown={(e) => {
									if (e.key === 'Enter' || e.key === ' ') {
										handleClickCustom(item.id);
									}
								}}
								key={item.id}>
								<div className='align-items-start d-flex gap-3'>
									<Icon
										color={
											selectedCustom.some(
												(item2: any) => item2.id === item.id,
											)
												? 'info'
												: 'dark'
										}
										size='2x'
										icon={
											selectedCustom.some(
												(item3: any) => item3.id === item.id,
											)
												? 'CheckCircleOutline'
												: 'AddCircleOutline'
										}
										forceFamily='material'
										className='flex-shrink-0 fs-3'
									/>
									<div className='text-break'>
										<p className='fw-medium text-gray-900 mb-1'>{item.title}</p>
										<p className='text-gray-600 mb-0 text-overflow-clamp-2 small'>
											{item.description}
										</p>
									</div>
								</div>

								<Button
									isLink
									className='py-0 h-32px'
									icon='Create'
									color='primary'
									onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
										e.stopPropagation();
										handleEditGuideline(item);
									}}>
									Edit
								</Button>
							</div>
						))}
					</div>
					{filterArray.length > 0 && (
						<div className='col-12'>
							<hr className='mt-3 mb-4 text-gray-300 opacity-50' />
						</div>
					)}
				</div>
			)}
		</>
	);
};

export default CustomGuideline;
