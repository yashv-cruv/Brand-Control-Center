import { useState } from 'react';
import { useFormik } from 'formik';
import Card, { CardBody, CardFooter } from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import { unflattenObject } from '@common/function/formikUtils';
import Spinner from '@components/bootstrap/Spinner';
import { updateGuidedOnboardingControlsAPI } from '@lib/api/v2/settings';
import showNotification from '@components/extras/showNotification';
import { hasPermission } from '@common/function/permissionUtils';
import InterruptionPopupForm from './InterruptionPopupForm';
import { DEFAULT_VALUES, getFirstTrueBooleanKey, TActionType, validationSchema } from './helpers';
import PrototypePreview from './PrototypePreview';
import CommonHeaderSection from '../PlayerControls/CommonHeaderSection';
import { IGuidedOnboardingControlsProps, TDeviceType } from './types';
import DesktopPreview from '../PlayerControls/DesktopPreview';

const GuidedOnboardingControls = ({
	mobile,
	web,
	webCtaType,
	onSaveSuccess,
}: IGuidedOnboardingControlsProps) => {
	const [type, setType] = useState<TDeviceType>('mobile');
	const [actionType, setActionType] = useState<TActionType>(getFirstTrueBooleanKey(mobile));

	const mergeWithDefaults = (
		values: Record<string, any>,
		defaultValues: Record<string, any>,
	): Record<string, any> => {
		return Object.entries(values).reduce((acc: Record<string, any>, [key, value]) => {
			acc[key] =
				value == null || Number.isNaN(value) || value === ''
					? defaultValues[key] || value
					: value;
			return acc;
		}, {});
	};

	const formik = useFormik({
		initialValues: type === 'mobile' ? mobile : web,
		validationSchema: type === 'web' ? validationSchema(webCtaType) : validationSchema(),
		validateOnBlur: true,
		validateOnChange: true,
		enableReinitialize: true,
		onSubmit: (values, { setSubmitting }) => {
			let payload: any = values;
			const configType = type === 'mobile' ? 'mobile_configs' : 'web_configs';
			const updatedConfig = unflattenObject(mergeWithDefaults(payload, DEFAULT_VALUES));
			payload = { [configType]: updatedConfig };

			updateGuidedOnboardingControlsAPI(payload)
				.then(async ({ code }) => {
					if (code === 200) {
						await onSaveSuccess();
						showNotification('Success!', 'Settings updated successfully.');
					}
				})
				.catch(() => showNotification('Error!', 'Oops, Something went wrong!'))
				.finally(() => setSubmitting(false));
		},
	});

	return (
		<div className='row'>
			<div className='col-6'>
				<Card stretch className='rounded-1 p-5'>
					{type === 'mobile' ? (
						<PrototypePreview type='interruption' action={actionType} />
					) : (
						<DesktopPreview params={JSON.stringify(unflattenObject(formik?.values))} />
					)}
				</Card>
			</div>
			<div className='col-6'>
				<Card stretch className='rounded-1'>
					<CommonHeaderSection
						title='Guided Onboarding Controls'
						type={type}
						isChangesInForm={formik.dirty}
						onTypeSwitch={setType}
						onResetForm={formik.resetForm}
					/>
					<CardBody isScrollable className='pt-0'>
						<div className='row g-4'>
							{/* Forms */}
							<InterruptionPopupForm
								formik={formik}
								setActionType={setActionType}
								type={type}
								webCtaType={webCtaType}
							/>
						</div>
					</CardBody>
					<CardFooter className='justify-content-end'>
						<Button
							color='primary'
							onClick={formik.handleSubmit}
							isDisable={
								formik.isSubmitting ||
								!formik.dirty ||
								!formik.isValid ||
								!hasPermission('guided_onboarding_controls', ['create', 'edit'])
							}>
							{formik.isSubmitting && <Spinner isSmall inButton />}
							Save
						</Button>
					</CardFooter>
				</Card>
			</div>
		</div>
	);
};

export default GuidedOnboardingControls;
