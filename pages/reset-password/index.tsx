import { useState } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import Head from 'next/head';
import classNames from 'classnames';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import Card from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Spinner from '@components/bootstrap/Spinner';
import Icon from '@components/icon/Icon';
import { GenuinLogo } from '@assets/icons/genuinIcons';
import FailedIcon from '@assets/icons/failed.png';
import { resetPasswordAPI } from '@lib/api/onbording';
import showNotification from '@components/extras/showNotification';
import PageWrapper from '../../layout/PageWrapper/PageWrapper';
import Page from '../../layout/Page/Page';
import { encryptText } from '../../helpers/helpers';

/* 
TODO: HANDLE ERROR OR SUCCESS FLOW WITH STATUS CODE 200 FOR SUCCESS, 
AFTER API RESPONSE CHANGE FROM BACKEND SIDE.
*/

const Login: NextPage = () => {
	const router = useRouter();
	const { token, id } = router.query;

	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [showPassword, setShowPassword] = useState<boolean>(false);
	const [isToken /* setIsToken */] = useState(true);

	const resetValidationSchema = Yup.object({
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
		enableReinitialize: true,
		initialValues: {
			password: '',
		},
		validationSchema: resetValidationSchema,
		onSubmit: async (values) => {
			setIsLoading(true);
			const payload = {
				method: 'token',
				formFields: [
					{
						id: 'password',
						value: encryptText(values.password, false),
					},
				],
				token: `${token} ${id}`,
			};
			resetPasswordAPI(payload)
				.then(() => {
					window.location.replace('/login');
				})
				.catch((err) => {
					if (err?.response.data.code === '1111') {
						showNotification(
							'The new password cannot be the same as your previous password',
							'',
						);
					} else {
						showNotification('Oops, something went wrong!', err?.response.data.message);
					}
				})
				.finally(() => setIsLoading(false));
		},
	});

	const bodyComponent = () => {
		let content;
		if (isToken === undefined) {
			content = <Spinner inButton />;
		} else if (isToken) {
			content = (
				<Card className='main-card'>
					<div className='row g-4'>
						<div className='col-lg-12 text-center'>
							<h5 className='fw-semibold'>Reset password</h5>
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
							<FormGroup id='password' label='Enter New Password'>
								<Input
									type={showPassword ? 'text' : 'password'}
									autoComplete='current-password'
									value={formik.values.password}
									isTouched={formik.touched.password}
									invalidFeedback={formik.errors.password}
									validFeedback='Looks good!'
									isValid={formik.isValid}
									onChange={formik.handleChange}
									onBlur={formik.handleBlur}
									className='padding-right-40'
								/>
							</FormGroup>
						</div>
						<div className='col-12 d-flex justify-content-center mb-4'>
							<Button
								color='dark'
								className=''
								onClick={formik.handleSubmit}
								type={!isLoading || formik.isValid ? 'submit' : 'button'}
								isDisable={isLoading || !formik.isValid}>
								{isLoading && <Spinner isSmall className='me-2' />}
								Save
							</Button>
						</div>
					</div>
				</Card>
			);
		} else {
			content = (
				<Card className='main-card'>
					<div className='row g-4'>
						<div className='col-lg-12 text-center'>
							<h5 className='fw-semibold'>Oops!</h5>
						</div>
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							src={FailedIcon}
							width={200}
							height={170}
							className='h-auto m-auto my-4 w-auto'
							alt='Success'
						/>
						<h6 className='text-center'>Token is expired. Please try again.</h6>
						<div className='col-12 d-flex justify-content-center mb-4'>
							<Button
								color='dark'
								className=''
								onClick={() => router.replace('/forgot-password')}>
								Forgot Password
							</Button>
						</div>
					</div>
				</Card>
			);
		}
		return content;
	};

	return (
		<PageWrapper className='public-page'>
			<Head>
				<title>Reset Password</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>
			<Page>
				<GenuinLogo className='logo' redirectTo='/login' />
				<form className='m-sm-auto'>{bodyComponent()}</form>
			</Page>
		</PageWrapper>
	);
};

export default Login;
