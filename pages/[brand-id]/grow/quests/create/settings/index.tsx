import { NextPage } from 'next';
import Head from 'next/head';
import { useState } from 'react';
import classNames from 'classnames';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { createUseStyles } from 'react-jss';
import { useBrandRouter } from '@hooks/useBrandRouter';
import ImagePreviewAndUploader from '@common/partial/ImageProcessing/ImagePreviewAndUploader';
import { useQuestStore } from '@common/partial/Quest/store';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import Button from '@components/bootstrap/Button';
import Card, { CardBody, CardFooter, CardHeader } from '@components/bootstrap/Card';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Textarea from '@components/bootstrap/forms/Textarea';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader, { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import { dashboardPagesMenu } from '../../../../../../menu';
import CreateQuestLayout from '../Layout';

interface FormValues {
	questTileImage: string;
	title: string;
	description: string | null | undefined;
	startDate: string;
	endDate: string | null;
}

interface StylesType {
	profileLogoContainer: string;
	errorText: string;
	container: string;
}

interface UploadResult {
	fileName: string;
	fileUrl: string;
}

const useSettingsBrandElementsStyles = createUseStyles({
	profileLogoContainer: {
		composes: '$container',
		width: '100px',
		height: '100px',
	},
	errorText: {
		color: '#F35421',
		fontSize: '12px',
		marginTop: '4px',
	},
	container: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
	},
});

const Index: NextPage = () => {
	const router = useBrandRouter();
	const styles = useSettingsBrandElementsStyles() as StylesType;

	const isEdit = router.asPath.includes('edit');
	const questStoreData = useQuestStore((state) => state[isEdit ? 'editQuest' : 'createQuest']);
	const updateQuest = useQuestStore(
		(state) => state[isEdit ? 'updateEditQuest' : 'updateCreateQuest'],
	);

	const [questTile, setQuestTile] = useState<string | null>(questStoreData?.tileImage || null);

	// Convert date to timestamp for min attribute
	const getCurrentDateTimestamp = (): number => {
		return new Date().setHours(0, 0, 0, 0);
	};

	const ValidationSchema: Yup.ObjectSchema<Partial<FormValues>> = Yup.object().shape({
		questTileImage: Yup.string().required('Quest tile image is required'),
		title: Yup.string()
			.required('Title is required')
			.max(24, 'Title must be maximum 24 characters.'),
		description: Yup.string()
			.nullable()
			.transform((value) => value || null)
			.max(160, 'Description must be maximum 160 characters.'),
		startDate: Yup.string()
			.required('Start date is required')
			.test('future-date', 'Start date must be a future date', (value) => {
				if (!value) return false;
				return new Date(value) > new Date();
			}),
		endDate: Yup.string()
			.nullable()
			.test(
				'valid-end-date',
				'End date must be greater than start date',
				(value, context) => {
					const { startDate } = context.parent;
					if (!value || !startDate) return true;
					return new Date(value) > new Date(startDate);
				},
			),
	});

	const getLink = () => {
		return `${router.asPath
			.split('/')
			.slice(0, -1)
			.join('/')}/${dashboardPagesMenu.grow.subMenu.quests.createSteps.requirements.path
			.split('/')
			.pop()}`;
	};

	// Add a date formatter function
	const formatDateForInput = (dateString: string | null | undefined): string => {
		if (!dateString) return '';
		const date = new Date(dateString);
		return date instanceof Date && !Number.isNaN(date.getTime())
			? date.toISOString().split('T')[0]
			: '';
	};

	const formikDetails = useFormik<FormValues>({
		initialValues: {
			questTileImage: questStoreData?.tileImage || '',
			title: questStoreData?.title || '',
			description: questStoreData?.description || null, // Initialize as null
			startDate: formatDateForInput(questStoreData?.startDate), // Format the date
			endDate: formatDateForInput(questStoreData?.endDate), // Format the date
		},
		validationSchema: ValidationSchema,
		validateOnChange: true,
		validateOnBlur: true,
		validateOnMount: true,
		enableReinitialize: true,
		onSubmit: async (values: FormValues) => {
			try {
				updateQuest({
					title: values.title,
					description: values.description,
					startDate: values.startDate,
					endDate: values.endDate,
					tileImage: values.questTileImage,
					stepsCleared:
						(questStoreData?.stepsCleared ?? 0) < 2
							? 2
							: (questStoreData?.stepsCleared ?? 0),
				});
				await router.push(getLink());
			} catch (error) {
				console.error('Error creating quest:', error);
			} finally {
			}
		},
	});

	const getCharacterCount = (field: keyof Pick<FormValues, 'title' | 'description'>): number => {
		return formikDetails.values[field]?.length || 0;
	};

	const renderErrorMessage = (fieldName: keyof FormValues): any => {
		if (formikDetails.touched[fieldName] && formikDetails.errors[fieldName]) {
			return <div className={styles.errorText}>{formikDetails.errors[fieldName]}</div>;
		}
		return null;
	};

	return (
		<PageWrapper>
			<Head>
				<title>Create Quest</title>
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
							{
								title: router.asPath.includes('edit') ? 'Edit' : 'Create',
								to: router.asPath,
							},
							{ title: 'Objective', to: '#' },
						]}
					/>
				</SubHeaderLeft>
				<SubHeaderRight>
					<TopNavRightSideComponent />
				</SubHeaderRight>
			</SubHeader>

			<CreateQuestLayout>
				<form onSubmit={formikDetails.handleSubmit}>
					<Card stretch>
						<CardHeader>
							<div className='fw-semibold fs-18px'>Customize your quest</div>
						</CardHeader>
						<CardBody isScrollable className='pt-0'>
							<div className='d-flex flex-column gap-3'>
								<div>
									<div className='fw-medium fs-14px'>
										Quest tile image <span className='text-danger'>*</span>
									</div>
									<div className='col-auto'>
										<div
											className={classNames(
												'p-0 border-radius-8 position-relative',
												styles.profileLogoContainer,
											)}>
											<ImagePreviewAndUploader
												imgPath={questTile}
												width='100%'
												height='100%'
												radius='8px'
												overlay
												iconSize='fs-1'
												icon={false}
												aspectRatio={1}
												targetFileName='uploads/quests/questTileImage'
												modalTitle='Quest tile image'
												themeColor='light'
												isModalOpen
												onUploadUrlCreate={({ fileUrl }: UploadResult) => {
													setQuestTile(fileUrl);
													formikDetails.setFieldValue(
														'questTileImage',
														fileUrl,
													);
												}}
												onRemoveImage={() => {
													setQuestTile(null);
													formikDetails.setFieldValue(
														'questTileImage',
														'',
													);
												}}
											/>
										</div>
										{renderErrorMessage('questTileImage')}
										<p className='text-black-50 mb-0 small mt-3'>
											File type: .jpg, .png, .jpeg
										</p>
										<p className='text-black-50 mb-0 small'>
											File dimension: 1:1
										</p>
									</div>
								</div>

								<FormGroup>
									<div className='d-flex justify-content-between align-items-center fw-medium fs-14px'>
										<div>
											Quest title <span className='text-danger'>*</span>
										</div>
										<span className='text-gray-500 fw-medium fs-12px margin-right-5'>
											{`${getCharacterCount('title')}/24`}
										</span>
									</div>
									<Input
										type='text'
										name='title'
										placeholder='Add a title'
										value={formikDetails.values.title}
										onChange={formikDetails.handleChange}
										onBlur={formikDetails.handleBlur}
										isValid={Boolean(
											formikDetails.touched.title &&
											!formikDetails.errors.title,
										)}
										isTouched={Boolean(formikDetails.touched.title)}
									/>
									{renderErrorMessage('title')}
								</FormGroup>

								<FormGroup>
									<div className='d-flex justify-content-between align-items-center fw-medium fs-14px'>
										<div>Description</div>
										<span className='text-gray-500 fw-medium fs-12px margin-right-5'>
											{` ${getCharacterCount('description')}/160`}
										</span>
									</div>
									<Textarea
										name='description'
										placeholder='Add a description'
										value={formikDetails.values.description || ''}
										onChange={formikDetails.handleChange}
										onBlur={formikDetails.handleBlur}
										className='margin-top-8'
									/>
									{renderErrorMessage('description')}
								</FormGroup>

								<hr />

								<div className='fw-semibold fs-18px'>Set up your schedule</div>
								<div className='row'>
									<div className='col-6'>
										<FormGroup>
											<div className='fw-medium fs-14px'>
												Start date <span className='text-danger'>*</span>
											</div>
											<Input
												type='date'
												name='startDate'
												value={formikDetails.values.startDate}
												onChange={formikDetails.handleChange}
												onBlur={formikDetails.handleBlur}
												min={getCurrentDateTimestamp()}
											/>
											{renderErrorMessage('startDate')}
										</FormGroup>
									</div>
									<div className='col-6'>
										<FormGroup>
											<div className='fw-medium fs-14px'>End date</div>
											<Input
												type='date'
												name='endDate'
												value={formikDetails.values.endDate || ''}
												onChange={formikDetails.handleChange}
												onBlur={formikDetails.handleBlur}
												min={getCurrentDateTimestamp()}
											/>
											{renderErrorMessage('endDate')}
										</FormGroup>
									</div>
								</div>
							</div>
						</CardBody>
						<CardFooter className='justify-content-end align-items-center gap-3'>
							<Button color='primary' isLight onClick={() => router.back()}>
								Back
							</Button>
							<Button
								type='submit'
								color='primary'
								isDisable={!formikDetails.isValid || formikDetails.isSubmitting}>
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
