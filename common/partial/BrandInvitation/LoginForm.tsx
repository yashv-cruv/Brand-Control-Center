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
import { brandSwitchAPI, loginByEmail } from '@lib/api/onbording';
import showNotification from '@components/extras/showNotification';
import { login, updateLastAuthChangeTime } from '@common/auth';
import { EXTERNAL_LINKS } from '@common/data/externalLinks';
import { errorMessages } from '../../../public/locales/errors';
import { encryptText, truncateEmail } from '../../../helpers/helpers';

interface ILoginForm {
	isPasswordSet: boolean;
	isClaimed: boolean;
	email: string;
	token: string;
	onContinue: (nextStep: 'SUCCESS' | 'LINK_PHONE_NUMBER') => void;
}

const LoginForm = ({ isPasswordSet, isClaimed, email, token, onContinue }: ILoginForm) => {
	const [showPassword, setShowPassword] = useState(false);
	const [isLoading, setIsLoading] = useState(false);

	const selectBrand = (brandId: number, userToken: string) => {
		setIsLoading(true);

		brandSwitchAPI({ brand_id: brandId }, userToken)
			.then(async (res: any) => {
				const primaryBrand = res.data.brands[0];

				updateLastAuthChangeTime();
				await login({
					brand: {
						brand_id: primaryBrand.brand_id,
						name: primaryBrand.name,
						logo: primaryBrand.logo,
						subdomain: primaryBrand.subdomain,
						integrations: primaryBrand.integrations,
						api_key: primaryBrand.api_key,
						test_api_key: primaryBrand.test_api_key,
						terms_detail: primaryBrand.terms_detail,
					},
					user: {
						user_id: res.data.user_id,
						email: res.data.email,
						is_email_verified: res.data.is_email_verified,
						access_token: res.token,
					},
				});
			})
			.catch((err: any) => {
				console.error('SWITCH BRAND ERROR::', err);
			})
			.finally(() => setIsLoading(false));
	};

	const loginIntoDashboard = (item: { email: string; password: string }) => {
		setIsLoading(true);

		const payload = {
			formFields: [
				{
					id: 'email',
					value: encryptText(item.email, false),
				},
				{
					id: 'password',
					value: encryptText(item.password, false),
				},
			],
		};

		loginByEmail(payload)
			.then(async (res) => {
				const hasMultipleBrand = res.data.brands.length > 1;
				const primaryBrand = res.data?.brands[0] || {};

				// If multiple brands exist, switch to the first brand
				if (hasMultipleBrand) {
					selectBrand(primaryBrand.brand_id, res.token);
				} else {
					updateLastAuthChangeTime();
					await login({
						brand: {
							brand_id: primaryBrand.brand_id,
							name: primaryBrand.name,
							logo: primaryBrand.logo,
							subdomain: primaryBrand.subdomain,
							integrations: primaryBrand.integrations,
							api_key: primaryBrand.api_key,
							test_api_key: primaryBrand.test_api_key,
							terms_detail: primaryBrand.terms_detail,
						},
						user: {
							user_id: res.data.user_id,
							email: res.data.email,
							is_email_verified: res.data.is_email_verified,
							access_token: res.token,
						},
					});
				}
			})
			.catch((error) => {
				const errorCode = error?.response?.data?.code;
				if (errorCode === '1005' || errorCode === '1010') {
					showNotification('Oops, something went wrong!', errorMessages['1005']);
				}
			})
			.finally(() => setIsLoading(false));
	};

	const validationSchema = Yup.object({
		// TODO: Once Password min lenght validation updated everywhere,
		//  increase the min char limit to 8
		password: Yup.string()
			.required('Required')
			.min(6, 'Password must be between 6 to 32 characters.')
			.max(32, 'Password must be between 6 to 32 characters.'),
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
			const payload = {
				email,
				password: values.password,
			};
			// * LOGIN INTO DASHBOARD IF PASSWORD ALREADY SET
			if (isPasswordSet) {
				setIsLoading(true);
				loginIntoDashboard(payload);
			} else {
				// * SET PASSWORD IF PASSWORD IS NOT SET
				setIsLoading(true);
				invitationResetPasswordAPI({
					data: { email, password: values.password },
					headers: { 'x-encrypted-token': token },
				})
					.then((data) => {
						if (data.code === 200) {
							// * BRAND IS CLAIMED AND PASSWORD IS RECENTLY SET SO REDIRECT TO DASHBOARD
							if (isClaimed) {
								onContinue('SUCCESS');
								setTimeout(() => {
									loginIntoDashboard(payload);
								}, 3000);
							} else {
								// * GO TO NEXT STEP (Link Number)
								onContinue('LINK_PHONE_NUMBER');
							}
						}
					})
					.finally(() => setIsLoading(false));
			}
		},
	});

	return (
		<>
			<div className='col-12'>
				<CardLabel className='justify-content-center'>
					<CardTitle tag='h5' className='text-gray-900 fw-semibold text-center mb-3'>
						{isPasswordSet ? 'Enter your password' : 'Set up your password'}
					</CardTitle>
					{isPasswordSet ? (
						<CardSubTitle tag='p' className='text-gray-900 fw-normal text-center'>
							You're accepting an invitation sent to
							<br />
							<span className='fw-semibold'>{truncateEmail(email, 30)}.</span>
						</CardSubTitle>
					) : (
						<CardSubTitle tag='p' className='fw-normal text-center'>
							Confirmed as &nbsp;
							<span className='fw-semibold'>{truncateEmail(email, 30)}.</span>
						</CardSubTitle>
					)}
				</CardLabel>
			</div>

			<div className='col-12 position-relative'>
				<Icon
					icon='RemoveRedEye'
					className={classNames('eye-icon notlabel', {
						'text-primary': showPassword,
						'text-body-tertiary': !showPassword,
					})}
					forceFamily='material'
					onClick={() => setShowPassword(!showPassword)}
				/>
				<FormGroup id='password' label='Enter Password'>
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
						placeholder='Enter password'
						className='padding-right-40'
						autoFocus
					/>
				</FormGroup>
			</div>

			{isPasswordSet && (
				<div className='col-12 m-0 text-center'>
					<CardLabel className='justify-content-end'>
						<CardSubTitle tag='small' className='text-end'>
							<Link
								href='/forgot-password'
								className='fw-semibold text-decoration-none text-primary'>
								Forgot password
							</Link>
						</CardSubTitle>
					</CardLabel>
				</div>
			)}

			<div className='col-12'>
				<Button
					color='dark'
					type='submit'
					className='w-100'
					isDisable={isLoading}
					onClick={formik.handleSubmit}>
					{isLoading && <Spinner color='light' isSmall inButton />}
					{isPasswordSet ? 'Log In' : 'Agree and continue'}
				</Button>
			</div>

			{!isPasswordSet && (
				<div className='col-12'>
					<CardLabel className='justify-content-center'>
						<CardSubTitle tag='small' className='text-gray-700 text-center'>
							By signing up, you agree to our publisher's agreement, information
							collection notice and{' '}
							<Link
								href={EXTERNAL_LINKS.BEGENUIN.PRIVACY}
								rel='noreferrer'
								target='_blank'
								className='text-decoration-none'>
								privacy policy.
							</Link>
						</CardSubTitle>
					</CardLabel>
				</div>
			)}

			<div className='col-12 text-center'>
				<small className='fw-semibold text-gray-700'>
					{isPasswordSet ? "Don't have an account? " : 'Already have an account?'}
					&nbsp;
					<Link href='/signup' className='fw-semibold text-decoration-none text-primary'>
						{isPasswordSet ? 'Sign up' : 'Log in'}
					</Link>
				</small>
			</div>
		</>
	);
};

export default LoginForm;
