import { useState } from 'react';
import { useFormik } from 'formik';
import classNames from 'classnames';
import Link from 'next/link';
import * as Yup from 'yup';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import Input from '@components/bootstrap/forms/Input';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import { CardLabel, CardSubTitle, CardTitle } from '@components/bootstrap/Card';
import { invitationResetPasswordAPI } from '@lib/api/invitations';
import Spinner from '@components/bootstrap/Spinner';
import { truncateEmail } from '../../../helpers/helpers';

interface ISetupPasswordForm {
	email: string;
	token: string;
	onContinue: () => void;
}

const SetupPasswordForm = ({ email, token, onContinue }: ISetupPasswordForm) => {
	const [showPassword, setShowPassword] = useState(false);
	const [isLoading, setIsLoading] = useState(false);

	const validationSchema = Yup.object({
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

	const formik = useFormik({
		initialValues: {
			password: '',
		},
		validationSchema,
		validateOnBlur: true,
		validateOnChange: true,
		validateOnMount: true,
		onSubmit: (values) => {
			const config = {
				data: { email, password: values.password },
				// headers: { 'x-auth-token': token },
				headers: { Authorization: `Bearer ${token}` },
			};
			setIsLoading(true);
			invitationResetPasswordAPI(config)
				.then((data) => {
					if (data.code === 200) {
						onContinue();
					}
				})
				.finally(() => setIsLoading(false));
		},
	});

	return (
		<>
			<div className='col-12'>
				<CardLabel className='justify-content-center'>
					<CardTitle tag='h5' className='text-gray-900 fw-semibold text-center mb-3'>
						Set up your password
					</CardTitle>

					<CardSubTitle tag='p' className='fw-normal text-center'>
						Confirmed as{' '}
						<span className='fw-semibold'>{truncateEmail(email, 30)}.</span>
					</CardSubTitle>
				</CardLabel>
			</div>

			<div className='col-12 position-relative'>
				<Icon
					icon='RemoveRedEye'
					className={classNames('eye-icon', {
						'text-primary': showPassword,
						'text-body-tertiary': !showPassword,
					})}
					forceFamily='material'
					onClick={() => setShowPassword(!showPassword)}
				/>
				<FormGroup id='password' label=''>
					<Input
						value={formik.values.password}
						isTouched={formik.touched.password}
						invalidFeedback={formik.errors.password}
						isValid={formik.isValid}
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						autoComplete='current-password'
						validFeedback='Looks good!'
						type={showPassword ? 'text' : 'password'}
						placeholder='Set up password'
						className='padding-right-40'
						autoFocus
					/>
				</FormGroup>
			</div>

			<div className='col-12'>
				<Button
					color='dark'
					type='submit'
					className='w-100'
					isDisable={isLoading}
					onClick={formik.handleSubmit}>
					{isLoading && <Spinner color='light' isSmall inButton />}
					Agree and continue
				</Button>
			</div>

			<div className='col-12 text-center'>
				<small className='fw-semibold text-gray-700'>
					Already have an account?{' '}
					<Link href='/login' className='fw-semibold text-decoration-none text-primary'>
						Log in
					</Link>
				</small>
			</div>
		</>
	);
};

export default SetupPasswordForm;
