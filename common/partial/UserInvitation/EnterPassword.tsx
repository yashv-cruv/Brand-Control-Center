import { FC, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import Link from 'next/link';
import classNames from 'classnames';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import { TInviteBrandDetails } from '@common/partial/UserInvitation/type';
import { loginByEmail } from '@lib/api/onbording';
import ContinueWithGoogle from '@common/partial/Google/ContinueWithGoogle';
import { login, updateLastAuthChangeTime } from '@common/auth';
import { encryptText } from '../../../helpers/helpers';
import { errorMessages } from '../../../public/locales/errors';

interface IEnterPassword {
	invitationsDetails: TInviteBrandDetails | null;
}

const EnterPassword: FC<IEnterPassword> = ({ invitationsDetails }) => {
	const [isSsoLoading, setIsSsoLoading] = useState(false);
	const [showPassword, setShowPassword] = useState<boolean>(false);
	const [isLoading, setIsLoading] = useState(false);

	const loginValidationSchema = Yup.object({
		// TODO: Once Password min lenght validation updated everywhere,
		//  increase the min char limit to 8
		loginPassword: Yup.string()
			.required('Required')
			.min(6, 'Password must be between 6 to 32 characters.')
			.max(32, 'Password must be between 6 to 32 characters.'),
	});

	const formik = useFormik({
		enableReinitialize: true,
		initialValues: {
			loginEmail: invitationsDetails?.user?.email ?? '',
			loginPassword: '',
		},
		validationSchema: loginValidationSchema,
		validateOnChange: true,
		validateOnMount: true,
		onSubmit: async (values) => {
			const payload = {
				brand_id: invitationsDetails?.brand?.brand_id,
				formFields: [
					{ id: 'email', value: encryptText(values.loginEmail, false) },
					{ id: 'password', value: encryptText(values.loginPassword, false) },
				],
			};
			setIsLoading(true);
			loginByEmail(payload)
				.then(async (res) => {
					if (!invitationsDetails) return;
					// loginIntoDashboard(res, res.token);
					const { brand } = invitationsDetails;
					updateLastAuthChangeTime();
					await login({
						brand,
						user: {
							user_id: res.data.user_id,
							email: res.data.email,
							is_email_verified: res.data.is_email_verified,
							access_token: res.token,
						},
					});
				})
				.catch((err) => {
					const errorCode = err?.response?.data?.code;
					if (errorCode === '1005' || errorCode === '1010') {
						showNotification('Oops, something went wrong!', errorMessages['1005']);
					} else {
						showNotification('Authentication Failed', 'Invalid email or password');
					}
				})
				.finally(() => {
					setIsLoading(false);
				});
		},
	});

	return (
		<form onSubmit={formik.handleSubmit}>
			<div className='col-lg-12 mb-3'>
				<h4 className='text-gray-900 fw-semibold text-center'>Enter your password</h4>
			</div>

			<div className='col-12 text-center mb-4'>
				<p>
					You're accepting an invitation sent to
					<span className='fw-semibold d-block'>{invitationsDetails?.user?.email}</span>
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
						placeholder='Enter password'
						className='padding-right-40'
					/>
				</FormGroup>
			</div>
			<div className='col-lg-12 text-end mb-4 mt-2'>
				<Link
					href='/forgot-password'
					className='fw-semibold text-decoration-none text-primary ms-1'>
					Forgot password
				</Link>
			</div>
			<div className='col-lg-12 mb-2 mt-2'>
				<Button
					color='dark'
					className='w-100'
					onClick={formik.handleSubmit}
					type={!isLoading || formik.isValid ? 'submit' : 'button'}
					isDisable={isLoading || !formik.isValid}>
					{isLoading && <Spinner isSmall inButton />}
					Log In
				</Button>
			</div>
			<div className='col-12 text-center text-gray-600 mt-4 mb-4'>OR</div>

			<div className='col-12 mb-2'>
				<ContinueWithGoogle
					isLoading={isLoading}
					isSsoLoading={isSsoLoading}
					setIsSsoLoading={setIsSsoLoading}
				/>
			</div>

			<div className='col-lg-12 text-center mt-4'>
				<small className='fw-semibold text-gray-700'>
					Don't have an account?
					<Link
						href='/signup'
						className='fw-semibold text-decoration-none text-primary ms-1'>
						Sign up
					</Link>
				</small>
			</div>
		</form>
	);
};

export default EnterPassword;
