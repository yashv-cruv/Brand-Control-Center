import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Card from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import { TInviteBrandDetails } from '@common/partial/UserInvitation/type';
import LinkNumber from '@common/partial/CreateBrand/LinkNumber';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { GenuinLogo } from '@assets/icons/genuinIcons';
import { ssoLoginAPI } from '@lib/api/sso';
import { getUserInvitationDetailsAPI } from '@lib/api/userInvitation';
import { updateBrandSettingsAPI } from '@lib/api/v2/brand';
import { login, updateLastAuthChangeTime } from '@common/auth';
import JoinAsBrand from './JoinBrand';
import SetUpPassword from './SetUpPassword';
import EnterPassword from './EnterPassword';
import Success from '../BrandInvitation/Success';
import InvalidInvitation from './InvalidInvitation';

const UserInvitation = () => {
	const router = useRouter();
	const { track } = useRudderEvents();
	const [encryptedToken, setEncryptedToken] = useState('');
	const [step, setStep] = useState<
		| 'INVALID_INVITATION'
		| 'JOIN_BRAND'
		| 'SETUP_PASSWORD'
		| 'ENTER_PASSWORD'
		| 'LINK_PHONE_NUMBER'
		| 'SUCCESS'
		| null
	>(null);
	const [invitationsDetails, setInvitationsDetails] = useState<TInviteBrandDetails | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [responseToken, setResponseToken] = useState('');

	const loginIntoDashboard = async (token?: string) => {
		if (!invitationsDetails) return;
		const { brand, user } = invitationsDetails;

		await new Promise<void>((resolve) => {
			setTimeout(resolve, 3000);
		});

		updateLastAuthChangeTime();
		await login({
			brand,
			user: {
				user_id: user.id,
				email: user.email,
				is_email_verified: true,
				access_token: token || responseToken,
			},
		});
	};

	useEffect(() => {
		const { code, token } = router.query;
		if (typeof token === 'string') {
			const modifiedToken = token.replace(/ /g, '+');
			setEncryptedToken(modifiedToken);
			setIsLoading(true);
			getUserInvitationDetailsAPI(decodeURIComponent(modifiedToken))
				.then(({ code: statusCode, data }) => {
					if (statusCode === 200) {
						setStep(data.role ? 'JOIN_BRAND' : 'INVALID_INVITATION');
						setInvitationsDetails(data);
						setIsLoading(false);
						localStorage.setItem('invitation_brand', JSON.stringify(data.brand));
					}
				})
				.catch((err: any) => {
					if (err.response?.status === 500) {
						router.replace('/login');
					}
					setIsLoading(false);
				});
		}

		if (code && typeof code === 'string') {
			setIsLoading(true);
			const invitationBrand = JSON.parse(localStorage.getItem('invitation_brand') || '{}');
			ssoLoginAPI({ code, brand_id: invitationBrand?.brand_id })
				.then(async (data: any) => {
					if (data.code === 200) {
						const brands = data?.data?.brands || [];
						const referringBrandId = invitationBrand?.brand_id;
						const primaryBrand =
							brands.find((brand: any) => brand?.brand_id === referringBrandId) ||
							brands[0] ||
							{};

						updateLastAuthChangeTime();
						await login({
							brand: primaryBrand,
							user: {
								user_id: data.data.user_id,
								email: data.data.email,
								is_email_verified: data.data.is_email_verified,
								access_token: data.data.token,
							},
						});
						localStorage.removeItem('invitation_brand');
					}
				})
				.catch((error) => {
					console.error('Error in SSO login API:', error);
				});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [router.query]);

	const linkPhoneNumber = (val: string) => {
		updateBrandSettingsAPI({ phone: val }, responseToken).then((data) => {
			if (data.code === 200) {
				setStep('SUCCESS');
				track('BrandAdminJoined', {
					email_id: invitationsDetails?.user?.email,
					phone_number: val,
				});
				loginIntoDashboard();
			}
		});
	};

	return (
		<>
			<GenuinLogo className='logo' redirectTo='/login' />
			{isLoading || !invitationsDetails ? (
				<div className='m-auto'>
					<Spinner />
				</div>
			) : (
				<Card className='m-sm-auto main-card'>
					{step === 'INVALID_INVITATION' && (
						<InvalidInvitation
							data={invitationsDetails}
							goToLogin={() => router.replace('/login')}
						/>
					)}

					{step === 'JOIN_BRAND' && (
						<JoinAsBrand
							// @ts-ignore
							invitationsDetails={invitationsDetails}
							encryptedToken={encryptedToken}
							setOnStep={(value: any) => setStep(value)}
						/>
					)}

					{/* If password is not set execute SetUpPassword component */}
					{step === 'SETUP_PASSWORD' && (
						<SetUpPassword
							invitationsDetails={invitationsDetails}
							encryptedToken={encryptedToken}
							setOnStep={(value: any) => setStep(value)}
							onSetResponseToken={setResponseToken}
							loginIntoDashboard={loginIntoDashboard}
						/>
					)}

					{/* If already password is set execute SetUpPassword component */}
					{step === 'ENTER_PASSWORD' && (
						<EnterPassword invitationsDetails={invitationsDetails} />
					)}

					{/* Set mobile number */}
					{step === 'LINK_PHONE_NUMBER' && (
						<LinkNumber
							// @ts-ignore
							brandProfileUserName={invitationsDetails.brand.name}
							onSubmitForm={(val: string) => linkPhoneNumber(val)}
							isLoading={false}
							isSkippable={false}
							isSkipAdminInvite
							onSetSkipAdminInvite={() => {
								track('BrandAdminJoined', {
									email_id: invitationsDetails?.user?.email,
								});
								setStep('SUCCESS');
								loginIntoDashboard();
							}}
						/>
					)}

					{step === 'SUCCESS' && <Success />}
				</Card>
			)}
		</>
	);
};

export default UserInvitation;
