import React, { FC } from 'react';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import Button from '@components/bootstrap/Button';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import SanitizedInputField from '@common/partial/SanitizedInput';
import AddTopicFields from './TopicField';
import { useCategoryStore } from './store';
import { generateNewCategory } from './funcations';
import { ICategoriesDefault } from './type';

interface AddCategoryProps {
	isOpenAddCategory: boolean;
	setIsOpenAddCategory(val: boolean): void;
	onAddNewCategoryManage?(cat: ICategoriesDefault[]): void;
	kind?: string;
}

const AddCategory: FC<AddCategoryProps> = ({
	isOpenAddCategory,
	setIsOpenAddCategory,
	onAddNewCategoryManage,
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	kind,
}) => {
	const { setCategoryList, categoryList, setAddNewCategory } = useCategoryStore();

	// Define validation schema for the form
	const MsaSignSchema = Yup.object().shape({
		msa: Yup.array().of(
			Yup.object().shape({
				category_name: Yup.string()
					.required('Enter category name')
					.test(
						'not-only-spaces',
						'Invalid category name',
						(value: string) => value?.trim() !== '',
					),
				topics: Yup.array().of(
					Yup.object().shape({
						topic_name: Yup.string()
							.required('Enter topic name')
							.test(
								'not-only-spaces',
								'Invalid topic name',
								(value: string) => value?.trim() !== '',
							),
						keywords: Yup.array().of(Yup.string()),
					}),
				),
			}),
		),
	});

	// Function to initiate the Agreement signing process
	const initiateMSAsign = (e: any) => {
		const filteredtopics = e?.msa[0]?.topics?.filter((cc: any) => {
			if (Object.keys(cc).length === 0) return false;
			return cc.topic_name !== '';
		});

		const addNewCategory: ICategoriesDefault = {
			category_name: e?.msa[0]?.category_name,
			...(filteredtopics.length > 0 ? { topics: filteredtopics } : {}),
		};

		// @ts-ignore // Add the new category without re-rendering the entire list
		const newCategory = generateNewCategory(addNewCategory, categoryList);

		// @ts-ignore // Directly update the categoryList using setCategoryList
		setCategoryList([...categoryList, newCategory]);

		// add new category in store
		setAddNewCategory([addNewCategory]);

		// add new category pass in manage section
		if (kind === 'manage' || kind === 'placement') {
			if (onAddNewCategoryManage) onAddNewCategoryManage([addNewCategory]);
		}

		setIsOpenAddCategory(false);
	};

	return (
		<OffCanvas
			setOpen={setIsOpenAddCategory}
			isOpen={isOpenAddCategory}
			titleId='upcomingEdit'
			isBodyScroll
			placement='end'>
			<OffCanvasHeader setOpen={setIsOpenAddCategory}>
				<OffCanvasTitle id='upcomingEdit' className='fw-semibold'>
					New Category
				</OffCanvasTitle>
			</OffCanvasHeader>

			<Formik
				validationSchema={MsaSignSchema}
				initialValues={{
					msa: [
						{
							category_name: '',
							topics: [
								{
									topic_name: '',
									keywords: [],
								},
							],
						},
					],
				}}
				// validateOnChange={true}
				// validateOnBlur={true}
				onSubmit={(e) => {
					initiateMSAsign(e);
				}}>
				{({ errors, touched, values, setFieldValue }: any) => (
					<Form>
						<OffCanvasBody
							style={{
								height: 'calc(100vh - 110px)',
							}}>
							{values.msa.map((msa: any, index: any) => (
								// eslint-disable-next-line react/no-array-index-key
								<div key={index}>
									{/* Add PrimaryContactField component */}
									<div className='row mb-3'>
										<div className='col-12 mb-3'>
											<div className='align-items-center d-flex justify-content-between'>
												<label
													className='form-label small text-gray-600'
													htmlFor={values.msa[index].category_name}>
													Category Name{' '}
													<span className='text-danger'> *</span>
												</label>
												<small className='text-gray-500'>
													{values.msa[index].category_name.length}/24
												</small>
											</div>
											<SanitizedInputField
												type='text'
												className='form-control'
												name={`msa.${index}.category_name`}
												maxLength={24}
												placeholder='Enter Category Name'
											/>
											{errors.msa &&
												errors?.msa[0]?.category_name &&
												touched.msa &&
												touched?.msa[0]?.category_name && (
													<div className='mt-1 small text-danger'>
														{errors.msa &&
															errors?.msa[0]?.category_name}
													</div>
												)}
										</div>
									</div>

									{/* Add AddTopicFields component */}
									{values.msa.map((_: any, index1: any) => (
										<AddTopicFields
											// eslint-disable-next-line react/no-array-index-key
											key={index1}
											values={values}
											index={index}
											setFieldValue={setFieldValue}
											// arrayHelpers={arrayHelpers}
										/>
									))}

									{values?.msa[0]?.topics[0].keywords.join('').length > 1000 && (
										<div className='error mt-1 small text-danger'>
											Total length of values exceeds 1000 characters
										</div>
									)}
								</div>
							))}
						</OffCanvasBody>
						<div className='row m-0'>
							<div className='col-auto p-3'>
								<Button
									type='submit'
									color='primary'
									className='px-4 me-3'
									isDisable={
										values?.msa[0]?.category_name === '' ||
										values?.msa[0]?.topics[0].topic_name === '' ||
										values?.msa[0]?.topics[0].keywords.join('').length > 1000 ||
										Object.keys(errors).length > 0
									}>
									Add
								</Button>
							</div>
						</div>
					</Form>
				)}
			</Formik>
		</OffCanvas>
	);
};

export default AddCategory;
