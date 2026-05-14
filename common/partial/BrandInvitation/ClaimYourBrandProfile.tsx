import { useState } from 'react';
import Avatar from '@components/Avatar';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import ClipboardCopyIcon from '@components/ClipboardCopyIcon';
import { CardLabel, CardSubTitle, CardTitle } from '@components/bootstrap/Card';
import { sendOtpAPI } from '@lib/api/invitations';
import { useOptionsStore } from '@providers/store';
import { encryptText } from '../../../helpers/helpers';
import { TBrandInvite } from './type';

interface IClaimYourBrandProfile {
	brand: TBrandInvite;
	email: string;
	withoutSendOTP?: boolean;
	claimSource: 3 | 6;
	onContinue: (arg?: any) => void;
}

const ClaimYourBrandProfile = ({
	brand,
	email,
	withoutSendOTP,
	claimSource,
	onContinue,
}: IClaimYourBrandProfile) => {
	const [otpSending, setOtpSending] = useState(false);
	const { deviceId } = useOptionsStore();

	const handleSendOTP = () => {
		const payload = {
			email: encryptText(email, false),
			encrypted_device_id: encryptText(deviceId ?? '', true),
			is_brand_claim: true,
			brand_id: brand.brand_id,
			claim_source: claimSource,
		};
		setOtpSending(true);
		sendOtpAPI(payload)
			.then((data: any) => {
				if (data.code === 200) {
					const { retryTime, deviceId: ssoDeviceId, preAuthSessionId } = data.data;
					onContinue({ retryTime, ssoDeviceId, preAuthSessionId });
				}
			})
			.finally(() => setOtpSending(false));
	};

	const handleFormSubmit = () => {
		if (withoutSendOTP) {
			onContinue();
		} else {
			handleSendOTP();
		}
	};

	const brandURL: any = `${brand.subdomain}${process.env.NEXT_PUBLIC_BRAND_SUBDOMAIN}`;

	return (
		<>
			<div className='col-12 mb-2'>
				<CardLabel className='justify-content-center'>
					<CardTitle tag='h5' className='text-gray-900 fw-semibold text-center mb-3'>
						Claim your brand profile
					</CardTitle>
					<CardSubTitle tag='p' className='text-gray-700 fw-normal text-center'>
						Your brand already has a profile on the Brand Control Center. You can claim
						it to create and manage communities, and much more.
					</CardSubTitle>
				</CardLabel>
			</div>

			<div className='col-12 d-flex justify-content-center align-items-center mb-2'>
				<div className='row'>
					<div className='col-auto'>
						<Avatar src={brand.logo} size={100} />
					</div>
				</div>
			</div>

			<div className='col-6'>
				<CardLabel>
					<CardSubTitle tag='p' className='text-gray-600 fw-semibold mb-2'>
						Brand Username
					</CardSubTitle>
					<CardSubTitle tag='p' className='text-gray-900 fw-semibold'>
						@{brand.nickname}
					</CardSubTitle>
				</CardLabel>
			</div>

			<div className='col-6'>
				<CardLabel>
					<CardSubTitle tag='p' className='text-gray-600 fw-semibold mb-2'>
						Brand URL &nbsp; <ClipboardCopyIcon content={brandURL} iconSize='lg' />
					</CardSubTitle>
					<CardSubTitle tag='p' className='text-gray-900 fw-semibold text-break'>
						{brandURL}
					</CardSubTitle>
				</CardLabel>
			</div>

			<div className='col-12 mt-4'>
				<Button color='dark' className='w-100' onClick={handleFormSubmit}>
					{otpSending && <Spinner color='light' isSmall inButton />}
					Continue
				</Button>
			</div>
		</>
	);
};

export default ClaimYourBrandProfile;
