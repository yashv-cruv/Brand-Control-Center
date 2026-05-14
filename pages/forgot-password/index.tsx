import { useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import Card from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import { GenuinLogo } from '@assets/icons/genuinIcons';
import { requestResetPasswordEmailAPI } from '@lib/api/onbording';
import PageWrapper from '../../layout/PageWrapper/PageWrapper';
import Page from '../../layout/Page/Page';

const Login: NextPage = () => {
	const [isLoading, setIsLoading] = useState<boolean>(false);

	const forgotValidationSchema = Yup.object({
		email: Yup.string().required('Required').email('Invalid email address'),
	});

	const formik = useFormik({
		initialValues: {
			email: '',
		},
		validationSchema: forgotValidationSchema,
		validateOnMount: true,
		onSubmit: async (values) => {
			const payload = {
				formFields: [
					{
						id: 'email',
						value: values.email,
					},
				],
			};

			setIsLoading(true);
			requestResetPasswordEmailAPI(payload)
				.then((res) => {
					if (res.code === 200) {
						showNotification('Success!', 'Reset Password Email Sent Successfully');
					}
				})
				.catch((error) => {
					console.error('Oops, something went wrong!');
					formik.setFieldError('email', error.response.data.message);
				})
				.finally(() => setIsLoading(false));
		},
	});

	return (
		<PageWrapper className='public-page'>
			<Head>
				<title>Forgot Password</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>
			<Page>
				<GenuinLogo className='logo' redirectTo='/login' />

				<form className='m-sm-auto'>
					<Card className='main-card'>
						<div className='row g-4'>
							<div className='col-lg-12 text-center'>
								<h5 className='fw-semibold'>Forgot Password</h5>
							</div>

							<div className='col-12 mt-5'>
								<FormGroup id='email' label='Enter Email Address to reset password'>
									<Input
										type='email'
										autoComplete='email'
										onChange={formik.handleChange}
										onBlur={formik.handleBlur}
										value={formik.values.email}
										isValid={formik.isValid}
										isTouched={formik.touched.email}
										invalidFeedback={formik.errors.email}
										validFeedback='Looks good!'
									/>
								</FormGroup>
							</div>
							<div className='col-12 d-flex justify-content-center mb-4'>
								<Button
									color='dark'
									isDisable={isLoading || !formik.isValid}
									onClick={formik.handleSubmit}
									type={!isLoading || formik.isValid ? 'submit' : 'button'}>
									{isLoading && <Spinner isSmall className='me-2' />}
									Send Email
								</Button>
							</div>
						</div>
					</Card>
				</form>
			</Page>
		</PageWrapper>
	);
};

export default Login;
