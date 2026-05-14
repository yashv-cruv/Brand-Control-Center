/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable react/prop-types */
import React, { FC, useRef } from 'react';
// @ts-ignore
import TagsInput from 'react-tagsinput';
import { useFormik, FormikHelpers, FormikProps } from 'formik';
import * as Yup from 'yup';
import Button from '@components/bootstrap/Button';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';
import { sanitizeInput } from '@components/bootstrap/utils';
import { useCategoryStore } from './store';
import { Category, IAddNewTopic, IEditTopic } from './type';

interface AddCategoryProps {
	kind: 'add' | 'edit';
	selectedAccordion: Category;
	isOpenAddTopic: boolean;
	setIsOpenAddTopic(val: boolean): void;
	onAddNewTopic?(topic: IAddNewTopic): void;
	editTopic?: IEditTopic;
}

interface FormValues {
	categoryName: string;
	title: string;
	keywords: string[];
}

const AddTopic: FC<AddCategoryProps> = ({
	kind,
	selectedAccordion,
	isOpenAddTopic,
	setIsOpenAddTopic,
	onAddNewTopic,
	editTopic,
}) => {
	const { categoryList, setCategoryList, setAddNewTopics } = useCategoryStore();
	const childRef = useRef<any>(null);

	const pasteSplit = (data: string): string[] => {
		const separators = ['::'];
		return data.split(new RegExp(separators.join('|'))).map((d) => d.trim());
	};

	const renderInput = (props: {
		onChange: React.ChangeEventHandler<HTMLInputElement>;
		value: string;
		[key: string]: any;
	}): JSX.Element => {
		const { onChange, value, ...other } = props;

		const handleSanitizedChange: React.ChangeEventHandler<HTMLInputElement> = (event) => {
			const sanitizedValue = sanitizeInput(event.target.value);
			// Create a new event with sanitized value
			const newEvent = {
				...event,
				target: {
					...event.target,
					value: sanitizedValue,
				},
			};
			onChange(newEvent);
		};

		return (
			<input
				id='tags'
				type='text'
				onChange={handleSanitizedChange}
				value={sanitizeInput(value)}
				{...other}
			/>
		);
	};

	const onChangeInput = (tag: string): void => {
		if (tag.endsWith('::')) {
			tag = tag.substring(0, tag.length - 2);
			if (childRef.current) {
				childRef.current.accept();
			}
		}
	};

	const initialValues = {
		categoryName: selectedAccordion?.category || '',
		title: editTopic?.topic?.topic || '',
		keywords: editTopic?.topic?.keywords?.map((item: any) => item.keyword) || [],
	};

	// Define the form validations
	const validationSchema = Yup.object({
		// categoryName: Yup.string().max(24, 'Category is too long'),
		title: Yup.string()
			.required('Required')
			.max(24, 'Topic is too long')
			.test('not-only-spaces', 'Invalid topic name', (value: string) => value?.trim() !== ''),
		keywords: Yup.array().test(
			'max-length',
			'Total length of values exceeds 1000 characters',
			(value) => (value ? value.join('').length <= 1000 : true),
		),
	});

	const updateCategoryWithNewTopic = (categories: any, generateIds: any, addNewTopic: any) => {
		const categoryIndex = categories.findIndex(
			(category: any) => category.category_id === addNewTopic.category_id,
		);

		if (categoryIndex === -1) return categories;

		const category = categories[categoryIndex];
		const { topicId, keywords } = generateIds(category);
		// eslint-disable-next-line @typescript-eslint/naming-convention
		const { category_id, ...restOfAddNewTopic } = addNewTopic;

		const newTopic = {
			...restOfAddNewTopic,
			topic_id: topicId,
			keywords,
		};

		// Check if the category should be indeterminate or fully selected/deselected
		const updatedTopics = [...category.topics, newTopic];
		const allChecked = updatedTopics.every((topic) => topic.topicChecked);
		const noneChecked = updatedTopics.every((topic) => !topic.topicChecked);

		// Only update the topics array of the specific category
		const updatedCategory = {
			...category,
			categoryChecked: allChecked,
			categoryIndeterminate: !allChecked && !noneChecked,
			topics: updatedTopics,
		};

		return [
			...categories.slice(0, categoryIndex),
			updatedCategory,
			...categories.slice(categoryIndex + 1),
		];
	};

	// Formik form setup account
	const formik: FormikProps<FormValues> = useFormik({
		initialValues,
		validationSchema,
		validateOnChange: true,
		validateOnMount: true,
		validateOnBlur: true,
		enableReinitialize: true,
		initialTouched: {
			categoryName: kind === 'edit' && true,
			title: kind === 'edit' && true,
		},
		onSubmit: (values: FormValues, { resetForm }: FormikHelpers<FormValues>) => {
			// Create new topic based on `values`
			const addNewTopic = {
				category_id: selectedAccordion.category_id,
				topic: values.title,
				topicChecked: true,
				keywords: values.keywords.map((keyword) => ({
					keyword,
				})),
			};

			const updatedTopics = {
				category_id: addNewTopic.category_id || '',
				topic_name: addNewTopic.topic,
				keywords: addNewTopic.keywords.map((item) => item.keyword),
			};

			setAddNewTopics([updatedTopics]);

			const generateIds = (category: any) => {
				const topicIndex = category.topics.length;
				const topicId = `${category.category_id}_${topicIndex}`;
				const keywords = addNewTopic.keywords.map((keyword, index) => ({
					...keyword,
					keyword_id: `${topicId}_${index}`,
				}));

				return { topicId, keywords };
			};

			// Update the category list by adding a new topic to the appropriate category,
			// while ensuring the category's selection state (checked/indeterminate) is updated accordingly.
			setCategoryList(updateCategoryWithNewTopic(categoryList, generateIds, addNewTopic));

			// Update state
			resetForm();
			setIsOpenAddTopic(false);
			if (onAddNewTopic) onAddNewTopic(updatedTopics);
		},
	});

	return (
		<OffCanvas
			setOpen={setIsOpenAddTopic}
			isOpen={isOpenAddTopic}
			titleId='upcomingEdit'
			isBodyScroll
			placement='end'>
			<OffCanvasHeader setOpen={setIsOpenAddTopic}>
				<OffCanvasTitle id='upcomingEdit' className='fw-semibold'>
					{kind === 'edit' ? 'Edit Topic' : 'Add Topic'}
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody>
				{kind === 'add' && (
					<div className='row'>
						<div className='col-12 mb-4'>
							<Alert className='border-radius-8 bg-l10-warning d-flex gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 p-2 small'>
								<Icon
									color='warning'
									icon='info'
									size='2x'
									className='flex-shrink-0 fs-4'
								/>
								Notes: This Topic will be added to the category “
								{selectedAccordion?.category}”
							</Alert>
						</div>
					</div>
				)}
				<div className='row'>
					{kind === 'edit' && (
						<div className='col-12 mb-4'>
							<FormGroup
								className='small'
								isRequired
								id='category'
								label='Category'
								currentCharLength={selectedAccordion?.category?.length || 0}
								charLength={24}>
								<Input
									value={formik.values.categoryName}
									isValid={formik.isValid}
									isTouched={formik.touched.categoryName}
									invalidFeedback={formik.errors.categoryName}
									validFeedback='Looks good!'
									disabled
								/>
							</FormGroup>
						</div>
					)}
					<div className='col-12 mb-4'>
						<FormGroup
							className='small'
							isRequired
							id='title'
							label='Topic'
							currentCharLength={formik.values.title?.length || 0}
							charLength={24}>
							<Input
								onChange={formik.handleChange}
								value={formik.values.title}
								isValid={formik.isValid}
								isTouched={formik.touched.title}
								invalidFeedback={formik.errors.title}
								validFeedback='Looks good!'
								placeholder='Enter Topic'
								disabled={kind === 'edit'}
							/>
						</FormGroup>
					</div>
					<div className='col-12'>
						<FormGroup
							id='keywords'
							label='Keywords'
							className='small'
							currentCharLength={formik.values.keywords.join('').length || 0}
							charLength={1000}>
							<div className='topics-keywords'>
								<TagsInput
									ref={childRef}
									value={formik.values.keywords}
									onChange={(newTags: string[]) => {
										const sanitizedTags = newTags.map((tag) =>
											sanitizeInput(tag),
										);
										formik.setFieldValue('keywords', sanitizedTags);
									}}
									addOnPaste
									onChangeInput={(tag: string) => {
										const sanitizedTag = sanitizeInput(tag);
										onChangeInput(sanitizedTag);
									}}
									renderInput={(inputProps: any) =>
										renderInput({
											...inputProps,
											placeholder: 'Enter Keywords',
										})
									}
									pasteSplit={(data: string) => {
										const sanitizedData = sanitizeInput(data);
										return pasteSplit(sanitizedData);
									}}
								/>
							</div>
						</FormGroup>
						<small className='text-dark'>
							Press Enter after each keyword to add multiple keywords
						</small>
						{formik.values.keywords.join('').length > 1000 && (
							<div className='error mt-1 small text-danger'>
								{formik.errors.keywords}
							</div>
						)}
					</div>
				</div>
				{kind === 'edit' && (
					<div className='row'>
						<div className='col-12 mt-3'>
							<Alert className='border-radius-8 bg-l10-warning d-flex gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 p-2 small align-items-start'>
								<Icon
									color='warning'
									icon='info'
									size='2x'
									className='flex-shrink-0 fs-4'
								/>
								Deleting keywords will stop all ongoing and scheduled content
								creation. This action cannot be undone.
							</Alert>
						</div>
					</div>
				)}
			</OffCanvasBody>
			<div className='row m-0'>
				<div className='col-auto p-3 gap-2 d-flex'>
					<Button
						color='primary'
						className='w-100'
						isDisable={
							formik.values.title === '' ||
							formik.values.title?.length > 24 ||
							formik.values.keywords.join('').length > 1000
						}
						onClick={() => formik.handleSubmit()}>
						{kind === 'edit' ? 'Save' : 'Add'}
					</Button>
					{kind === 'edit' && (
						<Button
							isOutline
							className='w-100 text-primary'
							onClick={() => {
								setIsOpenAddTopic(false);
							}}>
							Cancel
						</Button>
					)}
				</div>
			</div>
		</OffCanvas>
	);
};

export default AddTopic;
