import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Card from '@components/bootstrap/Card';
import LinkNumber from '@common/partial/CreateBrand/LinkNumber';
import Spinner from '@components/bootstrap/Spinner';
import { linkPhoneNumberAPI } from '@lib/api/invitations';
import { login, updateLastAuthChangeTime } from '@common/auth';
import EnterEmailForm from '@common/partial/ClaimBrand/EnterEmailForm';
import ClaimYourBrandProfile from '@common/partial/BrandInvitation/ClaimYourBrandProfile';
import Success from '@common/partial/BrandInvitation/Success';
import SetupPasswordForm from '@common/partial/ClaimBrand/SetupPasswordForm';
import VerifyYourEmail from '@common/partial/ClaimBrand/VerifyYourEmail';

const ClaimBrand = () => {
	const router = useRouter();
	const { domain, brand_id: brandId }: any = router.query;

	const [step, setStep] = useState<
		| 'EMAIL'
		| 'PASSWORD_FORM'
		| 'CLAIM_BRAND'
		| 'VERIFY_EMAIL'
		| 'LINK_PHONE_NUMBER'
		| 'SUCCESS'
		| null
	>(null);

	const [otpRetryTime, setOtpRetryTime] = useState<number | null>(null);
	const [brandDetials, setBrandDetails] = useState<any>(null);
	const [email, setEmail] = useState('');
	const [ssoDetails, setSsoDetails] = useState<{
		ssoDeviceId: string;
		preAuthSessionId: string;
	} | null>(null);

	useEffect(() => {
		if (domain) {
			setStep('EMAIL');
		}
	}, [domain]);

	const linkPhoneNumber = (val: string) => {
		linkPhoneNumberAPI({ phone: val }, brandDetials.authToken).then(async (data) => {
			if (data.code === 200) {
				setStep('SUCCESS');
				if (!brandDetials) return;

				await new Promise<void>((resolve) => {
					setTimeout(resolve, 3000);
				});

				updateLastAuthChangeTime();
				await login({
					brand: brandDetials.brand,
					user: {
						user_id: brandDetials.user_id,
						email,
						is_email_verified: true,
						access_token: brandDetials.authToken,
					},
				});
			}
		});
	};

	return (
		<Card className='m-sm-auto main-card'>
			{!domain ? (
				<div className='row'>
					<div className='col-12 h-100 w-100 d-flex align-items-center justify-content-center spinner-container'>
						<Spinner color='primary' />
					</div>
				</div>
			) : (
				<div className='row g-4'>
					{step === 'EMAIL' && (
						<EnterEmailForm
							brandId={brandId}
							onContinue={(arg: {
								retryTime: number;
								email: string;
								ssoDeviceId: string;
								preAuthSessionId: string;
							}) => {
								setStep('VERIFY_EMAIL');
								setOtpRetryTime(arg.retryTime);
								setEmail(arg.email);
								setSsoDetails({
									ssoDeviceId: arg.ssoDeviceId,
									preAuthSessionId: arg.preAuthSessionId,
								});
							}}
						/>
					)}

					{step === 'VERIFY_EMAIL' && (
						<VerifyYourEmail
							brandId={brandId}
							email={email}
							ssoDetails={ssoDetails}
							otpRetryTime={otpRetryTime}
							onContinue={(args: {
								authToken: string;
								brand: any;
								is_email_verified: boolean;
								user_id: string;
							}) => {
								setBrandDetails(args);
								setStep('CLAIM_BRAND');
							}}
						/>
					)}

					{step === 'CLAIM_BRAND' && (
						<ClaimYourBrandProfile
							brand={{
								brand_id: brandDetials.brand.brand_id,
								logo: brandDetials.brand.logo,
								nickname: brandDetials.brand.brand_profile_username || '',
								subdomain: brandDetials.brand.subdomain,
							}}
							claimSource={3}
							email={email}
							onContinue={() => setStep('PASSWORD_FORM')}
							withoutSendOTP
						/>
					)}

					{step === 'PASSWORD_FORM' && (
						<SetupPasswordForm
							email={email}
							token={brandDetials.authToken}
							onContinue={() => setStep('LINK_PHONE_NUMBER')}
						/>
					)}

					{step === 'LINK_PHONE_NUMBER' && (
						<LinkNumber
							brandProfileUserName={brandDetials.brand.nickname || ''}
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
	);
};

export default ClaimBrand;
