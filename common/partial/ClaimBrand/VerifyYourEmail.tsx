import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Button from '@components/bootstrap/Button';
import OTPInput from '@components/forms/OTPInput';
import { CardLabel, CardSubTitle, CardTitle } from '@components/bootstrap/Card';
import { useOptionsStore } from '@providers/store';
import { sendOtpAPI, verifyOTPAPI } from '@lib/api/invitations';
import Spinner from '@components/bootstrap/Spinner';
import { encryptText, formatTime, truncateEmail } from '../../../helpers/helpers';

interface IVerifyYourEmail {
	email: string;
	brandId: string;
	otpRetryTime: number | null;
	ssoDetails: { ssoDeviceId: string; preAuthSessionId: string } | null;
	onContinue: (args: any) => void;
}

type TOtpStatus = 'VALID' | 'INVALID' | null;

const VerifyYourEmail = ({
	email,
	brandId,
	otpRetryTime,
	ssoDetails,
	onContinue,
}: IVerifyYourEmail) => {
	const { deviceId } = useOptionsStore();
	const [retryTime, setRetryTime] = useState(otpRetryTime);
	const [isOTPValid, setIsOTPValid] = useState<TOtpStatus>(null);
	const [otpInputVal, setOtpInputVal] = useState('');
	const [isVerifying, setIsVerifying] = useState(false);

	const resendOTP = () => {
		const payload = {
			brand_id: Number(brandId),
			email: encryptText(email, false),
			encrypted_device_id: encryptText(deviceId ?? '', true),
			is_brand_claim: true,
			claim_source: 3,
		};
		sendOtpAPI(payload)
			.then((data: any) => {
				if (data?.code === 200) {
					setRetryTime(data.data.retryTime);
				}
			})
			.catch((error) => {
				if (error.response.data.data.retryTime) {
					setRetryTime(error.response.data.data.retryTime);
				}
			});
	};

	const verifyOTP = () => {
		const payload = {
			deviceId: ssoDetails?.ssoDeviceId,
			preAuthSessionId: ssoDetails?.preAuthSessionId,
			encrypted_device_id: encryptText(deviceId ?? '', true),
			is_brand_claim: true,
			claim_source: 3,
			brand_id: Number(brandId),
			userInputCode: otpInputVal,
		};
		if (otpInputVal.length === 6) {
			setIsVerifying(true);
			verifyOTPAPI(payload)
				.then((data) => {
					if (data?.code === 200) {
						setIsOTPValid('VALID');
						onContinue({
							authToken: data.authToken,
							brand: data?.data?.brands[0],
							user_id: data.data.user_id,
							is_email_verified: data.data.is_email_verified,
						});
					}
				})
				.catch((error) => {
					if (error.response.data.code === '5259') {
						setIsOTPValid('INVALID');
					}
				})
				.finally(() => setIsVerifying(false));
		}
	};

	const tick = useCallback(() => {
		setRetryTime((prevTime: any) => (prevTime > 0 ? prevTime - 1 : 0));
	}, []);

	// eslint-disable-next-line consistent-return
	useEffect(() => {
		if (retryTime && retryTime > 0) {
			const timerId = setInterval(tick, 1000);
			return () => clearInterval(timerId); // Cleanup interval on component unmount or when retryTime changes
		}
	}, [retryTime, tick]);

	return (
		<>
			<div className='col-lg-12'>
				<CardLabel>
					<CardTitle tag='h5' className='text-gray-900 fw-semibold text-center mb-3'>
						Verify Your Email
					</CardTitle>
					<CardSubTitle tag='p' className='text-gray-700 fw-normal text-center'>
						Please enter the 6-digit verification code that was sent to your email{' '}
						<span className='text-black fw-semibold'>{truncateEmail(email, 30)}</span>
					</CardSubTitle>
				</CardLabel>
			</div>

			<div className='col-lg-12'>
				<OTPInput
					length={6}
					className='otp-container d-flex'
					inputClassName='form-control otp-input'
					isNumberInput
					autoFocus
					onChangeOTP={(val: string) => {
						setOtpInputVal(val);
						setIsOTPValid(null);
					}}
				/>
				{isOTPValid === 'INVALID' && (
					<small className='text-danger fw-medium'>
						The OTP you entered is invalid. Please enter the correct OTP.
					</small>
				)}
			</div>

			<div className='col-lg-12'>
				<Button
					color='dark'
					type='submit'
					className='w-100'
					isDisable={otpInputVal.length < 6 || isOTPValid === 'INVALID' || isVerifying}
					onClick={() => verifyOTP()}>
					{isVerifying && <Spinner color='light' isSmall inButton />}
					Continue
				</Button>
			</div>

			<div className='col-lg-12 text-center d-flex flex-column flex-nowrap gap-1'>
				{retryTime && retryTime > 0 ? (
					<small className='fw-semibold text-gray-700'>
						Resend code in{' '}
						<span className='text-gary-800'>{formatTime(retryTime || 0)}</span>
					</small>
				) : (
					<small className='fw-semibold text-gray-700'>
						Didn't receive an email? &nbsp;
						{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus, jsx-a11y/no-static-element-interactions */}
						<span
							className='text-primary cursor-pointer'
							onClick={() => {
								if (retryTime === 0 || !isVerifying) resendOTP();
							}}>
							Resend
						</span>
					</small>
				)}

				<small className='fw-semibold text-gray-700'>
					Wanted to use different email? &nbsp;
					<Link href='/login' className='fw-semibold text-decoration-none text-primary'>
						Try another email
					</Link>
				</small>
			</div>
		</>
	);
};

export default VerifyYourEmail;
