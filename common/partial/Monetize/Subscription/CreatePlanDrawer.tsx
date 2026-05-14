import React, { useState } from 'react';
import { useFormik } from 'formik';
import Button from '@components/bootstrap/Button';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import { createPlanAPI, getPlanAvailableAccessAPI } from '@lib/api/goServices';
import showNotification from '@components/extras/showNotification';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';
import { COLORS } from '@styles/colors';
import Stepper, { completeStep } from './Stepper';
import { AccessType, TPlanFormValues } from './types';
import PlanDetails from './PlanCreationForm/PlanDetails';
import ConfigurePayout from './PlanCreationForm/ConfigurePayout';
import { DEFAULT_ACTIVE_STEP, DEFAULT_FORM_DATA, STEPPER_STEPS } from './helpers';
import validationSchemas from './formValidationSchema';
import ManageAccess from './PlanCreationForm/ManageAccess';

interface CreatePlanDrawerProps {
	isOpen: boolean;
	setIsOpen: (isOpen: boolean) => void;
	onResponse: () => void;
}

const CreatePlanDrawer: React.FC<CreatePlanDrawerProps> = ({ isOpen, setIsOpen, onResponse }) => {
	const [currentStep, setCurrentStep] = useState(DEFAULT_ACTIVE_STEP);
	const [steps, setSteps] = useState(STEPPER_STEPS);
	const [formData, setFormData] = useState(DEFAULT_FORM_DATA);
	const [selectedGroups, setSelectedGroups] = useState([]);
	const [accessValue, setAccessValue] = useState<AccessType>({
		post_creation: false,
		import_videos: false,
		generate_ai_videos: false,
	});
	const [isLoading, setIsLoading] = useState(false);

	function getInitialValues(step: number, data: Record<number, any>) {
		let values = data[step];

		if (step === 2) {
			values = {
				...data[step],
				pricingModel: data[1]?.pricingModel ?? '',
			};
		}

		return values;
	}

	const colors = {
		flamingo900: COLORS.danger,
		malachite900: COLORS.warning,
		gray500: COLORS.gray500,
		green900: COLORS.success,
		primary900: COLORS.primary,
	};

	const getRandomColor = () => {
		const colorArray = Object.values(colors);
		return colorArray[Math.floor(Math.random() * colorArray.length)];
	};

	const formik = useFormik<TPlanFormValues>({
		// @ts-ignore
		validationSchema: validationSchemas[currentStep],
		initialValues: getInitialValues(currentStep, formData),
		validateOnChange: true,
		validateOnMount: true,
		validateOnBlur: true,
		enableReinitialize: true,
		onSubmit: async (values, { setSubmitting }) => {
			setFormData((prev) => ({ ...prev, [currentStep]: values }));
			setSubmitting(false); // prevent Formik stuck in submitting state
		},
	});

	const handleCompletedStep = () => {
		const { updatedSteps, currentStep: nextStep } = completeStep(currentStep, steps);
		setSteps(updatedSteps);
		setCurrentStep(nextStep);
	};

	const shouldSubmitBtnDisabled = () => {
		let condition = false;
		switch (currentStep) {
			case 1:
				condition = !formik.isValid || selectedGroups.length === 0;
				return condition;
			case 2:
				condition = !formik.isValid;
				return condition;
			case 3:
				condition = !formik.isValid;
				return condition;
			default:
				return false;
		}
	};

	const onClose = () => {
		setIsOpen(false);
		setCurrentStep(DEFAULT_ACTIVE_STEP);
		setSteps(STEPPER_STEPS);
		setFormData(DEFAULT_FORM_DATA);
		formik.resetForm();
	};

	// Step 1 API call
	const handleStepOneApi = async () => {
		setIsLoading(true);
		try {
			const payload = {
				pricing_model: formik.values.pricingModel,
				group_ids: selectedGroups,
			};

			const response = await getPlanAvailableAccessAPI(payload);

			if (response?.code === 200) {
				handleCompletedStep();
				setAccessValue(response.data);
			} else {
				showNotification('Failed!', 'Step 1 API failed. Please try again.');
			}
		} catch (error) {
			showNotification('Failed!', 'Something went wrong in Step 1 API call.');
		} finally {
			setIsLoading(false);
		}
	};

	const handleSubmit = async () => {
		const errors = await formik.validateForm();

		if (Object.keys(errors).length > 0) {
			formik.setTouched(
				Object.fromEntries(Object.keys(errors).map((key) => [key, true])),
				true,
			);
			return;
		}

		// Update formData first
		const updated = { ...formData, [currentStep]: formik.values };
		setFormData(updated);

		if (currentStep === 1) {
			if (selectedGroups.length === 0) return;
			handleStepOneApi();
			return;
		}

		if (currentStep <= 2) {
			handleCompletedStep();
			return;
		}

		const planAccess: any[] = [];

		if (updated[1].pricingModel === 'pay_as_you_go') {
			if (updated[2].isUploadVideoAndPost && accessValue.post_creation) {
				planAccess.push({
					access_type: 'post_creation',
					price: Number(updated[2].postPrice),
					quota: 1,
				});
			}
			if (updated[2].isSocialImport && accessValue.import_videos) {
				planAccess.push({
					access_type: 'import_videos',
					price: Number(updated[2].socialPrice),
					quota: 1,
				});
			}
			if (updated[2].isAIGenerate && accessValue.generate_ai_videos) {
				planAccess.push({
					access_type: 'generate_ai_videos',
					price: Number(updated[2].aiPrice),
					quota: Number(updated[2].aiQuota),
				});
			}
		}

		if (updated[1].pricingModel === 'recurring_payment') {
			if (accessValue.post_creation && updated[2].isUploadVideoAndPost) {
				if (updated[2].postFrequency) {
					planAccess.push({
						access_type: 'post_creation',
						quota: Number(updated[2].postFrequencyLimit),
					});
				} else {
					planAccess.push({ access_type: 'post_creation', is_unlimited: true });
				}
			}

			if (accessValue.import_videos && updated[2].socialFrequency) {
				if (updated[2].isSocialImport) {
					planAccess.push({
						access_type: 'import_videos',
						quota: Number(updated[2].socialFrequencyLimit),
					});
				} else {
					planAccess.push({ access_type: 'import_videos', is_unlimited: true });
				}
			}

			if (accessValue.generate_ai_videos && updated[2].aiFrequency) {
				if (updated[2].isAIGenerate) {
					planAccess.push({
						access_type: 'generate_ai_videos',
						quota: Number(updated[2].aiFrequencyLimit),
					});
				} else {
					planAccess.push({ access_type: 'generate_ai_videos', is_unlimited: true });
				}
			}
		}

		const payload = {
			name: updated[1].name,
			pricing_model: updated[1].pricingModel,
			is_public: true,
			payment_type: formik.values.paymentType,
			plan_access: planAccess,
			color: getRandomColor(),
			group_ids: selectedGroups,
			...(updated[1].pricingModel === 'recurring_payment' && {
				price: Number(updated[2].price),
				billing_cycle: updated[2].billingCycle,
			}),
			...(formik.values.paymentType === 'brand_payment_gateway' && {
				credit_points: Number(updated[3].creditPoints),
			}),
		};

		setIsLoading(true);
		try {
			const res = await createPlanAPI(payload);
			if (res.code === 200) {
				showNotification(
					<>
						<Icon icon='Check' color='success' size='lg' className='me-2' />
						New plan has been created
					</>,
					'',
				);
				onClose();
				onResponse();
			}
		} catch (error: any) {
			showNotification('Failed!', error.response.data.message);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<OffCanvas
			customWidth='560px'
			setOpen={setIsOpen}
			isOpen={isOpen}
			titleId='create-plan'
			placement='end'
			isBodyScroll>
			<OffCanvasHeader setOpen={onClose} className='p-4'>
				<OffCanvasTitle id='create-plan' className='fw-semibold text-gray-900 d-flex gap-3'>
					{currentStep > 1 && (
						<Button
							color='link'
							className='p-0 d-flex align-items-center'
							onClick={async () => {
								// await formik.handleSubmit();
								setCurrentStep((prev) => prev - 1);
							}}>
							<Icon icon='ArrowBack' size='2x' color='dark' className='fs-23px' />
						</Button>
					)}
					Create New Plan
				</OffCanvasTitle>
			</OffCanvasHeader>

			<div className='py-3 px-4'>
				<Stepper steps={steps} currentStep={currentStep} setCurrentStep={setCurrentStep} />
			</div>

			<OffCanvasBody className='user-select-none scrollbar-hidden p-4'>
				{currentStep === 1 && (
					<PlanDetails
						formik={formik}
						onSelectedGroup={(groups) => setSelectedGroups(groups)}
					/>
				)}
				{currentStep === 2 && <ManageAccess formik={formik} accessValue={accessValue} />}
				{currentStep === 3 && <ConfigurePayout formik={formik} />}
			</OffCanvasBody>

			<div className='d-flex align-items-center gap-3 p-4 shadow-sm'>
				<Button
					color='info'
					onClick={handleSubmit}
					isDisable={shouldSubmitBtnDisabled() || isLoading}>
					{isLoading && <Spinner isSmall className='me-2' />}
					{currentStep === 3 ? 'Create' : 'Next'}
				</Button>
				<Button color='info' isLink onClick={onClose}>
					Cancel
				</Button>
			</div>
		</OffCanvas>
	);
};

export default CreatePlanDrawer;
