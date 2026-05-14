import { useState } from 'react';
import { useRouter } from 'next/router';
import { useFormik } from 'formik';
import Link from 'next/link';
import * as Yup from 'yup';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import Input from '@components/bootstrap/forms/Input';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import { CardLabel, CardSubTitle, CardTitle } from '@components/bootstrap/Card';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import { useOptionsStore } from '@providers/store';
import { sendOtpAPI } from '@lib/api/invitations';
import { EXTERNAL_LINKS } from '@common/data/externalLinks';
import { encryptText } from '../../../helpers/helpers';

type TArg = {
	retryTime: number;
	email: string;
	ssoDeviceId: string;
	preAuthSessionId: string;
};

const EnterEmailForm = ({
	onContinue,
	brandId,
}: {
	onContinue: (arg: TArg) => void;
	brandId: string;
}) => {
	const router = useRouter();
	const { domain }: any = router.query;
	const { deviceId } = useOptionsStore();
	const [isLoading, setIsLoading] = useState(false);

	const handleSendOTP = (val: string) => {
		const payload = {
			brand_id: Number(brandId),
			email: encryptText(val, false),
			encrypted_device_id: encryptText(deviceId ?? '', true),
			is_brand_claim: true,
			claim_source: 3,
		};
		setIsLoading(true);
		sendOtpAPI(payload)
			.then((data: any) => {
				if (data.code === 200) {
					const { retryTime, deviceId: ssoDeviceId, preAuthSessionId } = data.data;
					onContinue({ email: val, retryTime, ssoDeviceId, preAuthSessionId });
				}
			})
			.finally(() => setIsLoading(false));
	};

	const validationSchema = Yup.object({
		email: Yup.string()
			.required('Required')
			.matches(/^[a-zA-Z0-9._+]+$/g, 'Please enter a valid email'),
	});

	const formik = useFormik({
		initialValues: {
			email: '',
		},
		validationSchema,
		validateOnBlur: true,
		validateOnChange: true,
		validateOnMount: true,
		onSubmit: ({ email }) => handleSendOTP(`${email}@${domain}`),
	});

	return (
		<div className='col-12'>
			<form className='row g-4' onSubmit={formik.handleSubmit}>
				<div className='col-12'>
					<CardLabel className='justify-content-center'>
						<CardTitle tag='h5' className='text-gray-900 fw-semibold text-center mb-3'>
							Enter your email
						</CardTitle>
					</CardLabel>
				</div>

				<div className='col-12'>
					<FormGroup id='email' label='Email address'>
						<InputGroup>
							<Input
								id='email'
								value={formik.values.email}
								isTouched={formik.touched.email}
								invalidFeedback={formik.errors.email}
								isValid={formik.isValid}
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								validFeedback='Looks good!'
								type='email'
								placeholder='Enter email address'
								autoFocus
							/>
							<InputGroupText className='text-gray-600'>{`@${domain}`}</InputGroupText>
						</InputGroup>
					</FormGroup>
				</div>

				<div className='col-12'>
					<CardLabel className='justify-content-center'>
						<CardSubTitle tag='small' className='text-gray-700 text-center'>
							By continuing, you agree to our{' '}
							<Link
								href={EXTERNAL_LINKS.BEGENUIN.PRIVACY}
								rel='noreferrer'
								target='_blank'
								className='text-decoration-none'>
								Terms of Use
							</Link>{' '}
							and{' '}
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

				<div className='col-12 text-center'>
					<Button
						color='dark'
						type='submit'
						isDisable={isLoading || !formik.dirty}
						onClick={formik.handleSubmit}>
						{isLoading && <Spinner color='light' isSmall inButton />}
						Verify Email
					</Button>
				</div>
			</form>
		</div>
	);
};

export default EnterEmailForm;
