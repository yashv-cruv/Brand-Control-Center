import { useEffect, useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useFormik } from 'formik';
import Link from 'next/link';
import * as Yup from 'yup';
import classNames from 'classnames';
import Card, { CardBody } from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Spinner from '@components/bootstrap/Spinner';
import Icon from '@components/icon/Icon';
import { GenuinLogo } from '@assets/icons/genuinIcons';
import { brandAuthentication, loginByEmail } from '@lib/api/onbording';
import showNotification from '@components/extras/showNotification';
import { useOptionsStore } from '@providers/store';
import ChooseBrand from '@common/partial/ChooeseBrand';
import ContinueWithGoogle from '@common/partial/Google/ContinueWithGoogle';
import { ssoLoginAPI, continueWithThirdpartyAPI } from '@lib/api/sso';
import { resetAxiosInstance } from '@lib/axios-middleware';
import UnsupportedMobileView from '@common/partial/Login/UnsupportedMobileView';
import { autoBrandSwitch } from '@common/auth/autoBrandSwitch';
import { login, updateLastAuthChangeTime } from '@common/auth';
import PageWrapper from '../../layout/PageWrapper/PageWrapper';
import Page from '../../layout/Page/Page';
import { errorMessages } from '../../public/locales/errors';
import { encryptText } from '../../helpers/helpers';
import { extractBrandId } from '../../helpers';

const Login: NextPage = () => {
	const router = useRouter();
	const {
		code,
		accessToken,
		refreshToken,
		brandID,
		state,
		third_party_id: thirdPartyId,
		redirect,
	} = router.query;
	const { isMobile } = useOptionsStore();

	const [isLoading, setIsLoading] = useState(false);
	const [isSsoLoading, setIsSsoLoading] = useState(typeof code === 'string' || false);
	const [showPassword, setShowPassword] = useState<boolean>(false);
	const [authToken, setAuthToken] = useState('');
	const [step, setStep] = useState<'LOGIN' | 'CHOOSE_BRAND' | null>('LOGIN');
	const [isMobileUnsupported, setIsMobileUnsupported] = useState(false);

	const loginIntoDashboard = async (data: any, token: string) => {
		if (Object.keys(data).length === 0) return;
		const primaryBrand = data.brands[0];

		updateLastAuthChangeTime();
		await login({
			brand: primaryBrand,
			user: {
				user_id: data.user_id,
				email: data.email,
				is_email_verified: data.is_email_verified,
				access_token: token,
			},
		});
	};

	const loginValidationSchema = Yup.object({
		loginEmail: Yup.string()
			.required('Required')
			.email('Invalid email address')
			// eslint-disable-next-line no-useless-escape
			.matches(/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/g, 'Invalid email address format'),
		// TODO: Once Password min lenght validation updated everywhere,
		//  increase the min char limit to 8
		loginPassword: Yup.string()
			.required('Required')
			.min(6, 'Password must be between 6 to 32 characters.')
			.max(32, 'Password must be between 6 to 32 characters.'),
	});

	// Post-login: Find brand is belongs to the user
	const resolveBrand = (brands: [], brandId: number | null) => {
		if (!brandId) return null;
		return brands.find((b: any) => b.brand_id === brandId) ?? null;
	};

	// Post-login: Fallback function to continue
	const handleBrandSelectionFallback = (data: any, token: string) => {
		if (data.brands.length > 1) {
			setStep('CHOOSE_BRAND');
			return;
		}

		// Check: if single brand so switch into that brand
		if (data.brands.length === 1) {
			loginIntoDashboard(data, token);
		}
	};

	// Post-login Helper
	const resolvePostLoginBrand = async (
		data: Record<string, any>,
		token: string,
		targetedPath: string,
	) => {
		if (!data) return;

		const brands = data?.brands ?? [];
		if (!brands.length) return;

		const brandIdFromPath = extractBrandId(targetedPath);
		const selectedBrand = resolveBrand(brands, Number(brandIdFromPath));

		// Validate brand belongs to the user or validate brandId from query params
		if (!selectedBrand) {
			handleBrandSelectionFallback(data, token);
			return;
		}

		updateLastAuthChangeTime();
		await autoBrandSwitch({
			targetBrandId: Number(brandIdFromPath),
			userToken: token,
			redirectTo: targetedPath.replace(/^\/?\d+(?=\/|$)/, ''), // Removed brand-id intially append on path
			callback: (status) => {
				if (status === 'failed') {
					handleBrandSelectionFallback(data, token);
				}
			},
		});
	};

	const formik = useFormik({
		initialValues: {
			loginEmail: '',
			loginPassword: '',
		},
		validationSchema: loginValidationSchema,
		enableReinitialize: true,
		validateOnChange: true,
		validateOnMount: true,

		onSubmit: async (values) => {
			const payload = {
				formFields: [
					{ id: 'email', value: encryptText(values.loginEmail, false) },
					{ id: 'password', value: encryptText(values.loginPassword, false) },
				],
			};
			setIsLoading(true);
			loginByEmail(payload)
				.then(async (res) => {
					if (isMobile) {
						setIsMobileUnsupported(true);
						return;
					}
					const hasMultipleBrand = res?.data?.brands?.length > 1;
					const hasNoBrands = res?.data?.brands?.length === 0;

					// Post-login: Redirect to redirect path to continue after authentication
					if (redirect) {
						await resolvePostLoginBrand(res.data, res.token, redirect as string);
						return;
					}

					if (hasMultipleBrand) {
						setAuthToken(res.token);
						setStep('CHOOSE_BRAND');
					} else if (hasNoBrands) {
						setStep('CHOOSE_BRAND');
					} else {
						loginIntoDashboard(res.data, res.token);
					}
				})
				.catch((err) => {
					const errorCode = err?.response?.data?.code;
					if (errorCode === '1005' || errorCode === '1010') {
						showNotification('Error!', errorMessages['1005']);
					}
					if (errorCode === '1003') {
						showNotification(
							"You've been invited as an admin.",
							'Check your email and accept the invite to log in.',
						);
					}
				})
				.finally(() => {
					setIsLoading(false);
				});
		},
	});

	useEffect(() => {
		if (code && typeof code === 'string') {
			setIsSsoLoading(true);
			ssoLoginAPI({ code, thirdPartyId: state as 'okta' | 'google' })
				.then(async ({ code: statusCode, data }) => {
					if (statusCode === 200) {
						const hasMultipleBrand = data.brands.length > 1;
						const hasSingleBrand = data.brands.length === 1;

						// Post-login: Redirect to stored path once successfully authenticated
						const redirectTo = sessionStorage.getItem('redirect');
						if (redirectTo) {
							await resolvePostLoginBrand(data, data.token, redirectTo);
							sessionStorage.removeItem('redirectTo');
							return;
						}

						if (hasMultipleBrand) {
							setAuthToken(data.token);
							setStep('CHOOSE_BRAND');
						} else if (hasSingleBrand) {
							loginIntoDashboard(data, data.token);
						} else {
							// Redirect to signup if no brands are available
							router.push(`/signup?authMethod=sso&token=${data.token}`);
						}
					}
				})
				.catch((error) => {
					setIsSsoLoading(false);
					console.error('Error in sso login API::', error);
				});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [code]);

	// Handle Okta SSO redirection
	useEffect(() => {
		if (thirdPartyId && thirdPartyId === 'okta') {
			const initOkta = async () => {
				setIsSsoLoading(true);
				continueWithThirdpartyAPI(thirdPartyId)
					.then((data) => {
						if (data.code !== 200 || !data?.data) {
							setIsSsoLoading(false);
							return;
						}

						const { url } = data.data;
						router.replace(url).then(() => {
							setTimeout(() => {
								setIsSsoLoading(false);
							}, 500);
						});
					})
					.catch(() => setIsSsoLoading(false));
			};

			initOkta();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [thirdPartyId]);

	useEffect(() => {
		if (accessToken && refreshToken && brandID) {
			setIsSsoLoading(true);
			brandAuthentication(accessToken as string, refreshToken as string, brandID as string)
				.then(() => {
					// setIsSsoLoading(false);
				})
				.catch(() => {
					setIsSsoLoading(false);
				});
		}
	}, [accessToken, refreshToken, brandID]);

	return (
		<PageWrapper className='public-page'>
			<Head>
				<title>Log In</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>
			<Page>
				<GenuinLogo className='logo' />

				{/* Mobile view unsupported screen */}
				{isMobileUnsupported && <UnsupportedMobileView />}

				{/* Displaying loading spinner during Google login process */}
				{step === 'LOGIN' && isSsoLoading && (
					<div className='m-sm-auto'>
						<Card className='main-card'>
							<CardBody
								className='d-flex justify-content-center align-items-center m-0 p-0'
								style={{ minHeight: 320, minWidth: 320 }}>
								<Spinner color='primary' />
							</CardBody>
						</Card>
					</div>
				)}

				{step === 'LOGIN' && !isSsoLoading && !isMobileUnsupported && (
					<form className='m-sm-auto'>
						<Card className='main-card'>
							<div className='row g-4'>
								<div className='col-lg-12 text-center'>
									<h5 className='fw-semibold'>Log Into Your Account</h5>
								</div>

								<div className='col-12 mt-5'>
									<FormGroup id='loginEmail' label='Enter Email Address'>
										<Input
											type='email'
											autoComplete='email'
											onChange={formik.handleChange}
											onBlur={formik.handleBlur}
											value={formik.values.loginEmail}
											isValid={formik.isValid}
											isTouched={formik.touched.loginEmail}
											invalidFeedback={formik.errors.loginEmail}
											validFeedback='Looks good!'
											disabled={isSsoLoading}
										/>
									</FormGroup>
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
									<FormGroup id='loginPassword' label='Enter Password'>
										<Input
											type={showPassword ? 'text' : 'password'}
											autoComplete='current-password'
											value={formik.values.loginPassword}
											isTouched={formik.touched.loginPassword}
											invalidFeedback={formik.errors.loginPassword}
											validFeedback='Looks good!'
											isValid={formik.isValid}
											onChange={formik.handleChange}
											onBlur={formik.handleBlur}
											disabled={isSsoLoading}
											className='padding-right-40'
										/>
									</FormGroup>
								</div>
								<div className='col-12 text-end mb-0 mt-2'>
									<Link
										href='/forgot-password'
										className='fw-semibold text-decoration-none'>
										Forgot password
									</Link>
								</div>
								<div className='col-12 d-flex justify-content-center mb-4'>
									<Button
										color='dark'
										className='w-100'
										onClick={formik.handleSubmit}
										type={!isLoading || formik.isValid ? 'submit' : 'button'}
										isDisable={isLoading || !formik.isValid || isSsoLoading}>
										{isLoading && <Spinner isSmall inButton />}
										Log In
									</Button>
								</div>

								<div className='col-12 text-center text-gray-600'>OR</div>

								<div className='col-12'>
									<ContinueWithGoogle
										isLoading={isLoading}
										isSsoLoading={isSsoLoading}
										setIsSsoLoading={setIsSsoLoading}
									/>
								</div>

								<div className='col-12 text-center'>
									<p className='m-0'>
										Don&apos;t have an account?{' '}
										<Link
											href='/signup'
											className='fw-semibold text-decoration-none'>
											Sign up
										</Link>
									</p>
								</div>
							</div>
						</Card>
					</form>
				)}

				{step === 'CHOOSE_BRAND' && (
					<ChooseBrand
						authToken={authToken}
						onTryDifferentEmail={() => {
							setAuthToken('');
							resetAxiosInstance();
							setStep('LOGIN');
						}}
					/>
				)}
			</Page>
		</PageWrapper>
	);
};

export default Login;
