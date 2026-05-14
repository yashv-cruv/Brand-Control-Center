import React, { FC, useState } from 'react';
import { FormikProps, useFormik } from 'formik';
import * as Yup from 'yup';
import classNames from 'classnames';
import PhoneNumberInput, { isValidPhoneNumber } from 'react-phone-number-input';
import type { E164Number } from 'libphonenumber-js';
import Button from '@components/bootstrap/Button';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Spinner from '@components/bootstrap/Spinner';
import { CardLabel, CardSubTitle, CardTitle } from '@components/bootstrap/Card';
import SkipPhoneNumberAlert from '../SignUp/SkipPhoneNumberAlert';

interface ILinkNumber {
	brandProfileUserName: string;
	onSubmitForm(val: string): void;
	isModalOpenSignup?: boolean | undefined;
	isLoading: boolean;
	isSkippable?: boolean;
	isSkipAdminInvite?: boolean;
	onSetSkipAdminInvite?: () => void;
}

const LinkNumber: FC<ILinkNumber> = ({
	brandProfileUserName,
	onSubmitForm,
	isModalOpenSignup,
	isLoading,
	isSkippable = true,
	isSkipAdminInvite,
	onSetSkipAdminInvite,
}) => {
	const [showAlert, setShowAlert] = useState(false);

	// Form validation
	const validationSchema = Yup.object({
		phoneNumber: Yup.string().nullable(),
	});

	// Formik form setup account
	const formik: FormikProps<{ phoneNumber: string }> = useFormik({
		initialValues: {
			phoneNumber: '',
		},
		validationSchema,
		validateOnChange: false,
		validateOnBlur: false,
		validateOnMount: true,
		onSubmit: (values: any) => {
			onSubmitForm(
				typeof values.phoneNumber === 'undefined'
					? ''
					: values.phoneNumber?.replace(/[ ()-]/g, ''),
			);
		},
	});

	const handlePhoneNumberChange = (value?: E164Number) => {
		formik.setFieldValue('phoneNumber', value);
		// Check if value is empty
		if (!value) {
			formik.setFieldError('phoneNumber', 'Required');
			return;
		}

		// Only validate if the phone number part changes
		if (value?.length > 4) {
			if (isValidPhoneNumber(value)) {
				formik.setFieldError('phoneNumber', '');
			} else {
				formik.setFieldError('phoneNumber', 'Invalid phone number.');
			}
		}
	};

	return (
		<>
			<SkipPhoneNumberAlert
				show={showAlert}
				username={brandProfileUserName}
				setIsOpen={setShowAlert}
				formik={formik}
				isLoading={isLoading}
				isModalOpen={isModalOpenSignup ?? false}
			/>
			<div className='col-lg-12 text-center mb-2'>
				<CardLabel className='justify-content-center'>
					<CardTitle tag='h5' className='text-gray-900 fw-semibold text-center mb-3'>
						Link your phone number
					</CardTitle>
				</CardLabel>
			</div>
			<div className='col-12 text-center mb-4'>
				<CardLabel className='justify-content-center'>
					<CardSubTitle tag='p' className='text-gray-700 fw-normal text-center'>
						You can use your phone number to log in with <b>@{brandProfileUserName}</b>{' '}
						and manage your community using the Genuin App
					</CardSubTitle>
				</CardLabel>
			</div>
			<div className='d-flex gap-3 justify-content-center position-relative mb-4'>
				<FormGroup
					id='phoneNumber'
					className={classNames('col-sm-12 col-md-10 col-xl-10 react-phone-input', {
						'is-invalid': formik.errors.phoneNumber,
					})}>
					<PhoneNumberInput
						defaultCountry='US'
						international
						countryCallingCodeEditable={false}
						addInternationalOption={false}
						value={formik.values.phoneNumber}
						onChange={handlePhoneNumberChange}
						onCountryChange={() => formik.setFieldError('phoneNumber', '')}
					/>
					<span className=' react-phone-input-error text-danger small text-truncate'>
						{formik.errors.phoneNumber}
					</span>
				</FormGroup>
			</div>

			<div className='col-12 d-flex justify-content-center gap-3'>
				{isSkippable && (
					<Button
						type='submit'
						color='dark'
						isOutline
						isDisable={isLoading}
						onClick={() => setShowAlert(true)}>
						Skip
					</Button>
				)}
				{isSkipAdminInvite && (
					<Button
						type='button'
						color='dark'
						isOutline
						isDisable={isLoading}
						onClick={() => {
							if (onSetSkipAdminInvite) onSetSkipAdminInvite();
						}}>
						Skip
					</Button>
				)}

				<Button
					color='dark'
					isDisable={isLoading || !isValidPhoneNumber(formik?.values?.phoneNumber ?? '')}
					onClick={() => formik.handleSubmit()}>
					{isLoading && <Spinner className='ms-2' isSmall inButton />}
					{isSkippable ? 'Save' : 'Continue'}
				</Button>
			</div>
		</>
	);
};

export default LinkNumber;
