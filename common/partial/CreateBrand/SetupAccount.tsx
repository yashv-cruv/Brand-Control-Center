import React, { FC, useState } from 'react';
import { createUseStyles } from 'react-jss';
import { FormikProps, useFormik } from 'formik';
import * as Yup from 'yup';
import classNames from 'classnames';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Input from '@components/bootstrap/forms/Input';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Spinner from '@components/bootstrap/Spinner';
import { validateEmailAPI } from '@lib/api/onbording';
import Icon from '@components/icon/Icon';
import { resetAxiosInstance } from '@lib/axios-middleware';
import { debounce } from '../../../helpers/helpers';
import { errorMessages } from '../../../public/locales/errors';
import { EXTERNAL_LINKS } from '@common/data/externalLinks';

const useStyles = createUseStyles({
	emailLoader: {
		top: '37px',
		right: '15px',
	},
});

interface ISetupAccount {
	onSetStep(val: number): void;
	onFormDetails(details: { email: string; password: string }): void;
}

const validateEmail = debounce(
	({
		val,
		formik,
		setIsVerifyEmailLoading,
	}: {
		val: string;
		formik: FormikProps<{ email: string; password: string }>;
		setIsVerifyEmailLoading: (arg: unknown) => void;
	}) => {
		resetAxiosInstance(); // CLEAR AXIOS PREVIOUS CONFIG & TOKEN
		validateEmailAPI(val)
			.then((res) => {
				if (res.code === 200 && res.data.is_valid) {
					formik.setFieldError('email', '');
				} else {
					formik.setFieldError('email', 'Invalid email address');
					formik.setFieldTouched('email', true);
				}
			})
			.catch((error) => {
				if (error?.response?.data?.code === '1001') {
					formik.setFieldError('email', errorMessages['1001']);
					formik.setFieldTouched('email', true);
				}
			})
			.finally(() => setIsVerifyEmailLoading(false));
	},
	400,
);

const SetupAccount: FC<ISetupAccount> = ({ onSetStep, onFormDetails }) => {
	const searchParams = useSearchParams();

	// Get domain
	const subdomainURL: any = process.env.NEXT_PUBLIC_BRAND_SUBDOMAIN;

	const theme = { theme: { right: subdomainURL === '.qa.begenuin.com' ? 160 : 136 } };
	const classes = useStyles(theme);

	const [showPassword, setShowPassword] = useState(false);
	const [isVerifyEmailLoading, setIsVerifyEmailLoading] = useState<boolean>(false);

	// Handle AgreeaAndContinue bytton click event and free_trial object store into localStorage
	const handleAgreeAndContinue = (email: string) => {
		const currentQueryParam = JSON.parse(localStorage.getItem('free_trial') || '[]');
		const existingIndex = currentQueryParam.findIndex((item: any) => item.email === email);
		if (existingIndex !== -1) {
			currentQueryParam[existingIndex].code = searchParams.get('code');
		} else {
			currentQueryParam.push({ email, code: searchParams.get('code') });
		}
		localStorage.setItem('free_trial', JSON.stringify(currentQueryParam));
		onSetStep(2);
	};

	// Form validation
	const validationSchema = Yup.object({
		email: Yup.string()
			.required('Required')
			.email('Invalid email address')
			// eslint-disable-next-line no-useless-escape
			.matches(/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/g, 'Invalid email address format')
			.test(
				'not-only-spaces',
				'Invalid email address',
				(value: string) => value?.trim() !== '',
			),
		password: Yup.string()
			.required('Required')
			.min(8, 'Password must be at least 8 characters long.')
			.max(32, 'Password must be between 8 to 32 characters.')
			.matches(/[A-Z]/, 'Password must contain at least one capital letter.')
			.matches(/[0-9]/, 'Password must contain at least one number.')
			.matches(
				/[!@#$%^&*(),.?":{}|<>]/,
				'Password must contain at least one special character.',
			),
	});

	// Formik form setup account
	const formik: FormikProps<{ email: string; password: string }> = useFormik({
		initialValues: {
			email: '',
			password: '',
		},
		validationSchema,
		validateOnChange: false,
		validateOnBlur: false,
		validateOnMount: true,
		onSubmit: (values: any) => {
			if (values) {
				onFormDetails({
					email: values.email,
					password: values.password,
				});
				onSetStep(2);
			}
		},
	});

	const handleOnChangeEmail = (email: any) => {
		if (email) {
			setIsVerifyEmailLoading(true);
			validateEmail({ val: email, formik, setIsVerifyEmailLoading });
		} else {
			formik.setFieldError('email', 'Required');
		}
	};

	return (
		<div className='row g-4'>
			<div className='col-lg-12 text-center'>
				<h5 className='fw-semibold'>Set up your account</h5>
			</div>
			<div className='col-12 mt-5 position-relative'>
				<FormGroup id='email' label='Enter Email Address'>
					<Input
						type='email'
						autoComplete='email'
						onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
							formik.handleChange(e);
							handleOnChangeEmail(e.target.value);
						}}
						onBlur={formik.handleBlur}
						value={formik.values.email}
						isValid={formik.isValid}
						isTouched={formik.touched.email && !isVerifyEmailLoading}
						invalidFeedback={formik.errors.email}
						validFeedback='Looks good!'
						autoFocus
					/>
				</FormGroup>
				{isVerifyEmailLoading && (
					<Spinner
						isSmall
						inButton
						className={`position-absolute z-9 ${classes.emailLoader}`}
					/>
				)}
			</div>
			<div className='col-12 position-relative'>
				<Icon
					icon='RemoveRedEye'
					className={classNames('eye-icon', {
						'text-primary': showPassword,
						'text-body-tertiary': !showPassword,
					})}
					size='2x'
					forceFamily='material'
					onClick={() => setShowPassword(!showPassword)}
				/>
				<FormGroup id='password' label='Set Your Password'>
					<Input
						type={showPassword ? 'text' : 'password'}
						autoComplete='new-password'
						onChange={(e) => {
							formik.handleChange(e);
							setTimeout(() => formik.validateField('password'), 100);
						}}
						onBlur={(e) => {
							formik.handleBlur(e);
							formik.validateField('password');
						}}
						value={formik.values.password}
						isValid={formik.isValid}
						isTouched={formik.touched.password}
						invalidFeedback={formik.errors.password}
						validFeedback='Looks good!'
						className='padding-right-40'
					/>
				</FormGroup>
			</div>
			<div className='col-12 text-center mb-4'>
				<small>
					By signing up, you agree to our publisher’s agreement, information collection
					notice and{' '}
					<Link
						href={EXTERNAL_LINKS.BEGENUIN.PRIVACY}
						target='_blank'
						className='fw-semibold text-decoration-none'>
						Privacy Policy
					</Link>
				</small>
			</div>
			<div className='col-12 text-center'>
				<div
					role='button'
					tabIndex={0}
					className={
						formik.values.email === '' ||
						formik.values.password === '' ||
						formik.errors.email ||
						formik.errors.password ||
						isVerifyEmailLoading
							? 'btn btn-brand-two w-100 disabled'
							: 'btn btn-brand-two w-100'
					}
					onClick={() => {
						handleAgreeAndContinue(formik.values.email);
						formik.handleSubmit();
					}}
					onKeyDown={(e) => {
						if (e.key === 'Enter' || e.key === ' ') {
							handleAgreeAndContinue(formik.values.email);
						}
					}}>
					Agree and Continue
				</div>
			</div>

			<div className='col-12 text-center'>
				<p className='m-0'>
					Already have an account?{' '}
					<Link href='/login' className='fw-semibold text-decoration-none'>
						Log In
					</Link>
				</p>
			</div>
		</div>
	);
};

export default SetupAccount;
