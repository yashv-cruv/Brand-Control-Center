import React, { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { createUseStyles } from 'react-jss';
import Card from '@components/bootstrap/Card';
import { GenuinLogo } from '@assets/icons/genuinIcons';
import SetupAccount from '@common/partial/CreateBrand/SetupAccount';
import SetupBrandProfile from '@common/partial/CreateBrand/SetupBrandProfile';
import BrandUsername from '@common/partial/CreateBrand/BrandUsername';
import LinkNumber from '@common/partial/CreateBrand/LinkNumber';
import showNotification from '@components/extras/showNotification';
import { registrationAPI } from '@lib/api/onbording';
import { login, updateLastAuthChangeTime } from '@common/auth';
import { errorMessages } from '../../../public/locales/errors';
import UserProfileUpgrade from './UserProfileUpgrade';
import SuccessScreen from './SuccessScreen';

const useStyles = createUseStyles(
	{
		userProfileUpgrade: {
			boxShadow: '0 1.6rem 3rem rgba(0, 0, 0, 0.1)',
		},
	},
	{ link: true },
);

const SignUp = () => {
	const searchParams = useSearchParams();

	// Get domain
	const subdomainURL: any = process.env.NEXT_PUBLIC_BRAND_SUBDOMAIN;
	const theme = { theme: { right: subdomainURL === '.qa.begenuin.com' ? 160 : 136 } };
	const classes = useStyles(theme);
	const isSsoFlow = searchParams.get('authMethod') === 'sso';

	const [step, setStep] = useState(isSsoFlow ? 2 : 1);
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [setupAccountDetails, setSetupAccountDetails] = useState<any>({});
	const [brandProfileDetails, setBrandProfileDetails] = useState<any>({});
	const [brandProfileUserName, setBrandProfileUserName] = useState<any>({});

	// Get username & utm_source from URL params
	const fromUsername = searchParams.get('from_username');
	const utmSource = searchParams.get('utm_source');
	const authToken = searchParams.get('token');

	const handleRegistration = (phoneNumber?: string) => {
		const formData = new FormData();

		const appendIfExists = (key: string, value: any) => {
			if (value) formData.append(key, value);
		};

		const { email, password } = setupAccountDetails;
		const { name, subdomain, logo } = brandProfileDetails;
		const { username } = brandProfileUserName;

		if (!isSsoFlow) {
			formData.append('email', email);
			formData.append('password', password);
			appendIfExists('cb_username', fromUsername);
			appendIfExists('utm_source', utmSource);
		}

		formData.append('name', name);
		formData.append('subdomain', subdomain);
		appendIfExists('brand_profile_phone_number', phoneNumber);
		appendIfExists('from_username', fromUsername);
		appendIfExists('logo', logo);

		if (subdomain !== fromUsername) {
			formData.append('brand_profile_username', username);
		}

		setIsLoading(true);
		registrationAPI(formData, authToken as string)
			.then(async ({ data: response }) => {
				if (response?.code === 200) {
					setStep(6);
					if (response.data.brands.length > 0) {
						const primaryBrand = response.data?.brands[0];

						// Store deeplink if available
						if (response.data.url) {
							localStorage.setItem('deeplink', response.data.url);
						}

						await new Promise<void>((resolve) => {
							setTimeout(resolve, 1000);
						});

						updateLastAuthChangeTime();
						await login({
							brand: primaryBrand,
							user: {
								user_id: response.data.user_id,
								email: response.data.email,
								is_email_verified: response.data.is_email_verified,
								access_token: response.token,
							},
						});
					}
				}
			})
			.catch((error: any) => {
				showNotification(
					'Oops, something went wrong!',
					errorMessages[error?.response?.data?.code],
				);
			})
			.finally(() => setIsLoading(false));
	};
	return (
		<>
			<GenuinLogo className='logo' redirectTo='/login' />

			<div className='m-sm-auto'>
				<Card className='main-card'>
					{step === 1 && (
						<SetupAccount
							onSetStep={(next: number) => setStep(next)}
							onFormDetails={(details: object) => setSetupAccountDetails(details)}
						/>
					)}

					{step === 2 && (
						<SetupBrandProfile
							onSetStep={(next: number) => setStep(next)}
							onFormDetails={(details: object) => setBrandProfileDetails(details)}
							isModalOpenSignup
							fromUsername={fromUsername}
						/>
					)}

					{/**
					 * CASE 1 | 2: SCREENS
					 */}
					{step === 3 && (
						<BrandUsername
							onSetStep={(next: number) => setStep(next)}
							onFormDetails={(details: object) => setBrandProfileUserName(details)}
							fromUsername={fromUsername}
						/>
					)}

					{/**
					 * PHONE NUMBER SCREEN
					 */}
					{step === 4 && (
						<LinkNumber
							brandProfileUserName={brandProfileUserName?.username}
							onSubmitForm={(phoneNumber: string) => {
								handleRegistration(phoneNumber);
							}}
							isModalOpenSignup
							isLoading={isLoading}
						/>
					)}

					{/**
					 * * CASE 3: IF USER NAME AND SUBDOMAIN DOES ARE EQUAL
					 */}
					{step === 5 && (
						<UserProfileUpgrade
							classes={{ userProfileUpgrade: classes.userProfileUpgrade }}
							subdomain={fromUsername}
							isLoading={isLoading}
							onSubmitForm={() => handleRegistration()}
						/>
					)}

					{/**
					 * SUCCESS SCREEN
					 */}
					{step === 6 && <SuccessScreen shouldRedirect={!isLoading} />}
				</Card>
			</div>
		</>
	);
};

export default SignUp;
