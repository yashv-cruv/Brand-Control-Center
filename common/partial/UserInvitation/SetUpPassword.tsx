import { FC, useState } from 'react';
import * as Yup from 'yup';
import Link from 'next/link';
import { useFormik } from 'formik';
import classNames from 'classnames';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Spinner from '@components/bootstrap/Spinner';
import { TInviteBrandDetails } from '@common/partial/UserInvitation/type';
import { invitationResetPasswordAPI } from '@lib/api/invitations';
import { loginByEmail } from '@lib/api/onbording';
import { EXTERNAL_LINKS } from '@common/data/externalLinks';
import { encryptText } from '../../../helpers/helpers';

interface IPassword {
	invitationsDetails: TInviteBrandDetails | null;
	encryptedToken: any;
	setOnStep: (step: string) => void;
	onSetResponseToken: (token: string) => void;
	loginIntoDashboard: (token: string) => void;
}

const SetUpPassword: FC<IPassword> = ({
	invitationsDetails,
	encryptedToken,
	setOnStep,
	onSetResponseToken,
	loginIntoDashboard,
}) => {
	const [showPassword, setShowPassword] = useState<boolean>(false);
	const [isLoading, setIsLoading] = useState(false);

	const handleLogin = (payload: any) => {
		setIsLoading(true);
		loginByEmail(payload)
			.then((res) => {
				onSetResponseToken(res.token);
				if (
					invitationsDetails?.user?.is_password_set &&
					invitationsDetails?.user?.is_mobile_number_set
				) {
					setOnStep('SUCCESS');
					loginIntoDashboard(res.token);
				} else {
					setOnStep('LINK_PHONE_NUMBER');
				}
			})
			.catch((err: any) => {
				console.log('error::', err);
			})
			.finally(() => setIsLoading(false));
	};

	const loginValidationSchema = Yup.object({
		loginPassword: Yup.string()
			.required('Required')
			.min(8, 'Password must be at least 8 characters long.')
			.max(32, 'Password must be between 8 to 32 characters.')
			.matches(/[A-Z]/, 'Password must contain at least one capital letter.')
			.matches(/[0-9]/, 'Password must contain at least one number.')
			.matches(
				/[!@#$%^&*(),.?":{}|<>]/,
				'Password must contain at least one special character.',
			),
	});

	const formik = useFormik({
		enableReinitialize: true,
		initialValues: {
			loginEmail: invitationsDetails?.user?.email || '',
			loginPassword: '',
		},
		validationSchema: loginValidationSchema,
		validateOnChange: true,
		validateOnMount: true,

		onSubmit: async (values) => {
			setIsLoading(true);
			invitationResetPasswordAPI({
				data: { email: values.loginEmail, password: values.loginPassword },
				headers: { 'x-encrypted-token': encryptedToken },
			})
				.then((data) => {
					if (data.code === 200) {
						const payload = {
							brand_id: invitationsDetails?.brand?.brand_id,
							formFields: [
								{
									id: 'email',
									value: encryptText(values.loginEmail, false),
								},
								{
									id: 'password',
									value: encryptText(values.loginPassword, false),
								},
							],
						};
						handleLogin(payload);
					}
				})
				.catch((err: any) => {
					console.log('error::', err);
				});
		},
	});

	return (
		<form onSubmit={formik.handleSubmit}>
			<div className='col-lg-12 mb-3'>
				<h4 className='text-gray-900 fw-semibold text-center'>Set up your password</h4>
			</div>

			<div className='col-12 text-center mb-4'>
				<p>
					Signing up as{' '}
					<span className='fw-semibold'>{invitationsDetails?.user?.email}</span>
				</p>
			</div>

			<div className='col-12 position-relative'>
				<Icon
					icon='RemoveRedEye'
					className={classNames('eye-icon notlabel', {
						'text-primary': showPassword,
						'text-body-tertiary': !showPassword,
					})}
					size='2x'
					forceFamily='material'
					onClick={() => setShowPassword(!showPassword)}
				/>
				<FormGroup id='loginPassword'>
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
						placeholder='Set up password'
						className='padding-right-40'
					/>
				</FormGroup>
			</div>
			<div className='col-lg-12 mb-2 mt-4'>
				<Button
					color='dark'
					type='submit'
					className='w-100'
					isDisable={isLoading}
					onClick={formik.handleSubmit}>
					{isLoading && <Spinner color='light' isSmall inButton />}
					Accept and Continue
				</Button>
			</div>
			<div className='col-lg-12 text-center mt-2'>
				<small className='fw-semibold text-gray-700'>
					By continuing, you agree to our
					<Link
						href={EXTERNAL_LINKS.BEGENUIN.TERMS}
						rel='noreferrer'
						target='_blank'
						className='fw-semibold text-decoration-none text-primary ms-1'>
						Terms of Use
					</Link>{' '}
					and{' '}
					<Link
						href={EXTERNAL_LINKS.BEGENUIN.PRIVACY}
						rel='noreferrer'
						target='_blank'
						className='fw-semibold text-decoration-none text-primary ms-1'>
						Privacy Policy.
					</Link>
				</small>
			</div>
			<div className='col-lg-12 text-center mt-4'>
				<small className='fw-semibold text-gray-700'>
					Already have an account?
					<Link
						href='/login'
						className='fw-semibold text-decoration-none text-primary ms-1'>
						Log in
					</Link>
				</small>
			</div>
		</form>
	);
};

export default SetUpPassword;
