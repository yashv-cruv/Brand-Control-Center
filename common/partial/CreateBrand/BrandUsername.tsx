import React, { FC, useState, useRef } from 'react';
import { createUseStyles } from 'react-jss';
import { FormikProps, useFormik } from 'formik';
import * as Yup from 'yup';
import { validateUsernameAPI } from '@lib/api/onbording';
import { usernameReg } from '@lib/regex';
import Button from '@components/bootstrap/Button';
import Input from '@components/bootstrap/forms/Input';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Spinner from '@components/bootstrap/Spinner';
import { errorMessages } from '../../../public/locales/errors';
import { debounce } from '../../../helpers/helpers';

interface IBrandUsername {
	onSetStep(val: number): void;
	onFormDetails(details: { username: string }): void;
	fromUsername?: string | null;
}

const useStyles = createUseStyles({
	emailLoader: {
		top: '37px',
		right: '15px',
	},
});

const validateBrandUsername = debounce(
	({
		val,
		formik,
		setIsUsernameValidating,
		abortController,
	}: {
		val: string;
		formik: FormikProps<{ username: string }>;
		setIsUsernameValidating: (arg: unknown) => void;
		abortController: AbortController;
	}) => {
		validateUsernameAPI({ params: { username: val }, signal: abortController.signal })
			.then((res) => {
				if (res.code === 200 && res.data.is_valid) {
					formik.setErrors({});
				} else {
					formik.setFieldError('username', 'Invalid username');
					formik.setFieldTouched('username', true);
				}
			})
			.catch((error) => {
				// Ignore abort errors
				if (error.name === 'AbortError' || error.name === 'CanceledError') {
					return;
				}
				const errorCode = error?.response?.data?.code;
				if (['1019', '1014'].includes(errorCode)) {
					const errorMessage =
						errorCode === '1019' ? errorMessages['1019'] : 'Invalid username';
					formik.setFieldError('username', errorMessage);
					formik.setFieldTouched('username', true);
				}
				console.error('VERIFY CB USERNAME ERROR::', error);
			})
			.finally(() => setIsUsernameValidating(false));
	},
	400,
);

const BrandUsername: FC<IBrandUsername> = ({ onSetStep, onFormDetails, fromUsername }) => {
	// Get domain
	const subdomainURL: any = process.env.NEXT_PUBLIC_BRAND_SUBDOMAIN;

	const theme = { theme: { right: subdomainURL === '.qa.begenuin.com' ? 160 : 136 } };
	const classes = useStyles(theme);

	const [isUsernameValidating, setIsUsernameValidating] = useState(false);
	const abortControllerRef = useRef<AbortController | null>(null);

	const validationSchema = Yup.object({
		username: Yup.string()
			.required('Required')
			.min(3, 'Username must have a minimum of 3 characters.')
			.max(40, 'Username is too long.')
			.matches(usernameReg, 'Enter a valid username.'),
	});

	const formik: FormikProps<{ username: string }> = useFormik({
		initialValues: {
			username: '',
		},
		validationSchema,
		validateOnChange: false,
		validateOnBlur: false,
		validateOnMount: true,
		onSubmit: (values: any) => {
			if (values) {
				onFormDetails({
					username: values.username,
				});
				onSetStep(4);
			}
		},
	});

	const handleOnchangeUsername = (value: string) => {
		// Abort previous request if it exists
		if (abortControllerRef.current) {
			abortControllerRef.current.abort();
		}

		if (value) {
			// Create new AbortController for this request
			abortControllerRef.current = new AbortController();
			setIsUsernameValidating(true);
			validateBrandUsername({
				val: value,
				formik,
				setIsUsernameValidating,
				abortController: abortControllerRef.current,
			});
		} else {
			formik.setFieldError('username', 'Required');
		}
	};

	return (
		<div className='row'>
			<div className='col-lg-12 text-center mb-4'>
				<h5 className='fw-semibold'>Choose a branded username</h5>
			</div>
			<div className='col-12 text-center mb-2'>
				<p>
					Your branded @username is unique. Pick something that will help your audience
					find you on the branded communities.
				</p>
				{/* IF FROM USERNAME IS NOT GETTING FORM URL PARAMS */}
				{fromUsername && (
					<p>
						Note: <b>@{fromUsername}</b> will be added as a community builder for{' '}
						{/* {formik.values.name} */}
					</p>
				)}
			</div>
			<div className='col-12 position-relative mb-4'>
				<FormGroup id='username' label='Username'>
					<Input
						onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
							formik.handleChange(e);
							handleOnchangeUsername(e.target.value);
						}}
						onBlur={formik.handleBlur}
						value={formik.values.username}
						isValid={formik.isValid}
						isTouched={formik.touched.username && !isUsernameValidating}
						invalidFeedback={formik.errors.username}
						validFeedback='Looks good!'
						autoFocus
					/>
				</FormGroup>
				{isUsernameValidating && (
					<Spinner
						isSmall
						inButton
						className={`position-absolute z-9 ${classes.emailLoader}`}
					/>
				)}
			</div>

			<div className='col-12 text-center'>
				<Button
					color='dark'
					isDisable={!!formik.errors.username || isUsernameValidating}
					onClick={() => formik.handleSubmit()}>
					Continue
				</Button>
			</div>
		</div>
	);
};

export default BrandUsername;
