import { useMemo } from 'react';
import Checks from '@components/bootstrap/forms/Checks';
import Input from '@components/bootstrap/forms/Input';
import { isReadOnlyField } from '@common/function/permissionUtils';
import FormHeader from '../PlayerControls/FormHeader';
import { TDeviceType, TFormikProps, TWebCtaType } from './types';
import Divider from './Divider';
import {
	IDEL_TIME_OPTIONS,
	INTERRUPTION_OPTIONS,
	interruptionStyles,
	TActionType,
} from './helpers';
import { handleOnChange, handleOnKeyDownForInteger } from '../PlayerControls/helpers';

type OptionType = {
	id: string;
	title: string;
	subTitle: string;
	fieldId?: string;
	unit?: string;
};

const RenderTogglesAndField = ({
	formik,
	options,
	setActionType,
	min = 1,
	max = 5,
}: {
	formik: TFormikProps;
	options: OptionType[];
	setActionType: (arg: TActionType) => void;
	min?: number;
	max?: number;
}) => {
	const classes = interruptionStyles();

	const handleOnToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
		formik.handleChange(e);

		const { checked, name } = e.target;

		// Set default value when toggle ON
		const option = options.find((opt: any) => opt.id === name);

		if (checked && option?.fieldId) {
			formik.setFieldValue(option.fieldId, formik.values[option.fieldId] || 5);
		}

		// Clear value when OFF (optional but recommended)
		if (!checked && option?.fieldId) {
			formik.setFieldValue(option.fieldId, '');
		}

		setActionType(!checked ? 'default' : (name as TActionType));
	};

	return (
		<>
			{options.map(
				({ id, title, subTitle, fieldId, unit = 'swipes' }: any, index: number) => {
					const errorMessage = formik.errors[fieldId];

					return (
						<div className='col-12' key={id}>
							<div className='d-flex align-items-start justify-content-between gap-3'>
								{/* eslint-disable-next-line jsx-a11y/label-has-associated-control */}
								<label id={index.toString()} className='d-flex flex-column gap-2'>
									{title === 'Gestures' ? (
										<h5 className='mb-0 fw-semibold'>{title}</h5>
									) : (
										<span className='fw-medium'>{title}</span>
									)}
									<small className='text-gray-600'>{subTitle}</small>
								</label>
								<Checks
									type='switch'
									id={id}
									name={id}
									onChange={handleOnToggle}
									checked={formik.values[id]}
									disabled={isReadOnlyField('guided_onboarding_controls')}
									className='w-40px h-24px'
								/>
							</div>

							{formik.values[id] && fieldId && (
								<div className='d-flex flex-column gap-1'>
									<div
										className={`d-flex align-items-center mt-2 gap-3 ${classes.inputWrapper}`}>
										<span className='fw-medium'>Pop up appears after</span>
										<Input
											name={fieldId}
											value={formik.values[fieldId]}
											onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
												handleOnChange(e, formik, min, max)
											}
											onKeyDown={handleOnKeyDownForInteger}
											onBlur={formik.handleBlur}
											className='w-100'
											style={{ maxWidth: '100px' }}
											isTouched={formik.touched[fieldId] as boolean}
											invalidFeedback={errorMessage as string}
											isValid={formik.isValid}
											type='number'
											disabled={isReadOnlyField('guided_onboarding_controls')}
										/>
										<span className='fw-medium'>{unit}</span>
									</div>
									{errorMessage && (
										<small className='text-danger'>
											{errorMessage as string}
										</small>
									)}
								</div>
							)}
						</div>
					);
				},
			)}
		</>
	);
};

const InterruptionPopupForm = ({
	formik,
	setActionType,
	type,
	webCtaType,
}: {
	formik: TFormikProps;
	setActionType: (arg: TActionType) => void;
	type: TDeviceType;
	webCtaType: TWebCtaType;
}) => {
	const filteredInterruptionOptions = useMemo(() => {
		if (webCtaType === 'app' && type === 'web') {
			return INTERRUPTION_OPTIONS.filter(({ id }) => id === 'get_app_popup__enable');
		}
		return INTERRUPTION_OPTIONS.filter(({ id }) => id !== 'get_app_popup__enable');
	}, [webCtaType, type]);

	return (
		<>
			<FormHeader
				title='Interruption popup'
				subTitle='Choose what interruption popup you want your users to see'
			/>
			<RenderTogglesAndField
				formik={formik}
				options={filteredInterruptionOptions}
				setActionType={setActionType}
			/>
			<Divider />
			<RenderTogglesAndField
				formik={formik}
				options={IDEL_TIME_OPTIONS}
				min={1}
				max={300}
				setActionType={setActionType}
			/>
			<Divider />
			<RenderTogglesAndField
				formik={formik}
				options={[
					{
						id: 'gesture_guidance',
						title: 'Gestures',
						subTitle: `Enable this option to show the guiding gestures on ${
							type === 'mobile' ? 'app' : 'web'
						}.`,
					},
				]}
				setActionType={setActionType}
			/>
		</>
	);
};

export default InterruptionPopupForm;
