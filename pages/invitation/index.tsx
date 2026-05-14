import { useEffect, useState } from 'react';
import Head from 'next/head';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import Card from '@components/bootstrap/Card';
import { GenuinLogo } from '@assets/icons/genuinIcons';
import LinkNumber from '@common/partial/CreateBrand/LinkNumber';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Page from '@layout/Page/Page';
import Spinner from '@components/bootstrap/Spinner';
import { getInvitationsListAPI, linkPhoneNumberAPI } from '@lib/api/invitations';
import JoinCommunityMediaNetwork from '@common/partial/BrandInvitation/JoinCommunityMediaNetwork';
import ClaimYourBrandProfile from '@common/partial/BrandInvitation/ClaimYourBrandProfile';
import VerifyYourEmail from '@common/partial/BrandInvitation/VerifyYourEmail';
import Success from '@common/partial/BrandInvitation/Success';
import LoginForm from '@common/partial/BrandInvitation/LoginForm';
import { login, updateLastAuthChangeTime } from '@common/auth';
import { TInvitationDetail } from '@common/partial/BrandInvitation/type';

const Invite: NextPage = () => {
	const router = useRouter();

	const [step, setStep] = useState<
		| 'IVITATIONS'
		| 'PASSWORD_FORM'
		| 'CLAIM_BRAND'
		| 'VERIFY_EMAIL'
		| 'LINK_PHONE_NUMBER'
		| 'SUCCESS'
		| null
	>(null);
	const [invitationsDetails, setInvitationsDetails] = useState<TInvitationDetail | null>(null);
	const [otpRetryTime, setOtpRetryTime] = useState<number | null>(null);
	const [encryptedToken, setEncryptedToken] = useState('');
	const [authDetails, setAuthDetails] = useState({ authToken: '', apiKey: '' });
	const [ssoDetails, setSsoDetails] = useState<{
		ssoDeviceId: string;
		preAuthSessionId: string;
	} | null>(null);

	useEffect(() => {
		const { token }: any = router.query;

		if (token) {
			const modifiedToken = token.replace(/ /g, '+');
			setEncryptedToken(modifiedToken);
			getInvitationsListAPI(decodeURIComponent(modifiedToken))
				.then((data) => {
					if (data.code === 200) {
						setStep('IVITATIONS');
						setInvitationsDetails(data.data);
					}
				})
				.catch(() => setInvitationsDetails(null));
		}
	}, [router.query]);

	const loginIntoDashboard = async (token: string) => {
		if (invitationsDetails) {
			updateLastAuthChangeTime();
			await login({
				brand: invitationsDetails?.brand,
				user: {
					user_id: invitationsDetails?.user?.id,
					email: invitationsDetails?.user?.email,
					is_email_verified: true,
					access_token: token,
				},
			});
		}
	};

	const linkPhoneNumber = (val: string) => {
		linkPhoneNumberAPI({ phone: val, send_cb_app_invite: true }, authDetails.authToken).then(
			(data) => {
				if (data.code === 200) {
					setStep('SUCCESS');
					loginIntoDashboard(authDetails.authToken);
				}
			},
		);
	};

	return (
		<PageWrapper className='public-page'>
			<Head>
				<title>Invitation</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>
			<Page>
				<GenuinLogo className='logo' redirectTo='/login' />

				<Card className='m-sm-auto main-card'>
					{invitationsDetails === null ? (
						<div className='row'>
							<div className='col-12 h-100 w-100 d-flex align-items-center justify-content-center spinner-container'>
								<Spinner color='primary' />
							</div>
						</div>
					) : (
						<div className='row g-4'>
							{step === 'IVITATIONS' && (
								<JoinCommunityMediaNetwork
									invitationList={invitationsDetails.invitations.brands}
									invitationEmail={invitationsDetails.user.email}
									onContinue={() =>
										setStep(
											invitationsDetails.brand.is_claimed
												? 'PASSWORD_FORM'
												: 'CLAIM_BRAND',
										)
									}
								/>
							)}

							{step === 'PASSWORD_FORM' && (
								<LoginForm
									isPasswordSet={invitationsDetails.user.is_password_set}
									isClaimed={invitationsDetails.brand.is_claimed}
									email={invitationsDetails.user.email}
									token={encryptedToken}
									onContinue={(nextStep: 'SUCCESS' | 'LINK_PHONE_NUMBER') =>
										setStep(nextStep)
									}
								/>
							)}

							{step === 'CLAIM_BRAND' && (
								<ClaimYourBrandProfile
									brand={invitationsDetails.brand}
									email={invitationsDetails.user.email}
									claimSource={6}
									onContinue={(arg) => {
										setStep('VERIFY_EMAIL');
										setOtpRetryTime(arg?.retryTime || 0);
										if (arg?.ssoDeviceId) {
											setSsoDetails({
												ssoDeviceId: arg?.ssoDeviceId,
												preAuthSessionId: arg?.preAuthSessionId,
											});
										}
									}}
								/>
							)}

							{step === 'VERIFY_EMAIL' && (
								<VerifyYourEmail
									brand={invitationsDetails.brand}
									user={invitationsDetails.user}
									otpRetryTime={otpRetryTime}
									ssoDetails={ssoDetails}
									onContinue={(args: { authToken: string; apiKey: string }) => {
										setAuthDetails(args);
										if (!invitationsDetails.user.is_password_set) {
											setStep('PASSWORD_FORM');
										} else if (!invitationsDetails.user.is_mobile_number_set) {
											setStep('LINK_PHONE_NUMBER');
										}

										// * OPTIONAL
										if (
											invitationsDetails.user.is_password_set &&
											invitationsDetails.user.is_mobile_number_set
										) {
											setStep('SUCCESS');
											setTimeout(() => {
												loginIntoDashboard(authDetails.authToken);
											}, 3000);
										}
									}}
								/>
							)}

							{step === 'LINK_PHONE_NUMBER' && (
								<LinkNumber
									brandProfileUserName={invitationsDetails.brand.nickname}
									onSubmitForm={(val: string) => linkPhoneNumber(val)}
									isModalOpenSignup
									isLoading={false}
									isSkippable={false}
									isSkipAdminInvite={false}
								/>
							)}

							{step === 'SUCCESS' && <Success />}
						</div>
					)}
				</Card>
			</Page>
		</PageWrapper>
	);
};

export default Invite;
