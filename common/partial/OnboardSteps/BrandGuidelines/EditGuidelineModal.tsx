import React, { FC, useState } from 'react';
import { FormikProps, useFormik } from 'formik';
import * as Yup from 'yup';
import Textarea from '@components/bootstrap/forms/Textarea';
import Button from '@components/bootstrap/Button';
import Input from '@components/bootstrap/forms/Input';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import { IBrandGuidelines } from '@common/partial/OnboardSteps/BrandGuidelines/type';
import { brandGuidelinesAPI } from '@lib/api/onbordingstep';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import { useRudderEvents } from '@providers/useRudderAnalytics';

interface EditGuidelineProps {
	isOpen: boolean;
	setOpen: (isOpen: boolean) => void;
	guidelineId?: number;
	guidelines: any;
	guidelineItem: any;
	onSetGuidelines(items: IBrandGuidelines): void;
	onFormSubmit: (args?: any) => Promise<void>;
	kind?: 'community';
}

const EditGuideline: FC<EditGuidelineProps> = ({
	isOpen,
	setOpen,
	guidelineId,
	guidelines,
	guidelineItem,
	onSetGuidelines,
	onFormSubmit,
	kind,
}) => {
	const { track } = useRudderEvents();
	const [isLoading, setIsLoading] = useState(false);
	const ValidationSchema = Yup.object({
		title: Yup.string().required('Required').max(50, 'Title must be maximum 50 characters.'),
		description: Yup.string()
			.required('Required')
			.max(160, 'Description must be maximum 160 characters.'),
	});

	const formik: FormikProps<{ title: string; description: string }> = useFormik({
		initialValues: {
			title: guidelineItem?.title || '',
			description: guidelineItem?.description || '',
		},
		validationSchema: ValidationSchema,
		validateOnBlur: true,
		validateOnChange: true,
		validateOnMount: true,
		enableReinitialize: true,
		onSubmit: async (values) => {
			if (guidelineId) {
				const updatedGuidelines = guidelines.map((guideline: IBrandGuidelines) =>
					guideline.id === guidelineId ? { ...guideline, ...values } : guideline,
				);
				onSetGuidelines(updatedGuidelines);
				const payload = {
					guidelines: { updated: updatedGuidelines },
				};
				if (kind === 'community') {
					setIsLoading(true);
					await onFormSubmit(payload);
					setIsLoading(false);
				} else {
					setIsLoading(true);
					brandGuidelinesAPI(payload)
						.then((res: any) => {
							if (res.code === 200) {
								showNotification(
									'Success!',
									'Brand Guidelines has been updated successfully',
								);
								onFormSubmit();
								track('GuidelinesUpdated', values);
							}
						})
						.catch((error) => {
							console.error('BRAND GUIDELINE ERROR::', error);
						})
						.finally(() => {
							setIsLoading(false);
							setOpen(false);
						});
				}
			}
		},
	});

	return (
		<OffCanvas
			setOpen={setOpen}
			isOpen={isOpen}
			titleId='upcomingEdit'
			isBodyScroll
			placement='end'>
			<OffCanvasHeader setOpen={setOpen}>
				<OffCanvasTitle id='upcomingEdit' className='fw-semibold text-gray-900'>
					<Button
						className='w-auto me-3'
						color='link'
						isLink
						icon='ArrowBack'
						onClick={() => setOpen(false)}
					/>
					Edit guideline
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody>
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
									currentCharLength={formik.values.title?.length}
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
									/>
								</FormGroup>
							</div>
							<div className='col-md-12 mb-3'>
								<FormGroup
									isRequired
									id='description'
									label='Description'
									currentCharLength={formik.values.description?.length}
									charLength={160}>
									<Textarea
										onChange={formik.handleChange}
										onBlur={formik.handleBlur}
										value={formik.values.description}
										isValid={formik.isValid}
										isTouched={formik.touched.description}
										invalidFeedback={formik.errors.description}
										validFeedback='Looks good!'
									/>
								</FormGroup>
							</div>
						</div>
					</div>
					<div className='row'>
						<div className='col-auto p-3'>
							<Button
								type='submit'
								color='primary'
								isDisable={isLoading || !formik.dirty}>
								Save {isLoading && <Spinner className='ms-2' isSmall />}
							</Button>
							<Button
								className='ms-3'
								isLink
								type='button'
								color='primary'
								onClick={() => setOpen(false)}>
								Cancel
							</Button>
						</div>
					</div>
				</form>
			</OffCanvasBody>
		</OffCanvas>
	);
};

export default EditGuideline;
