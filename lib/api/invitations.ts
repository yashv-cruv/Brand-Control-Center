import showNotification from '@components/extras/showNotification';
import api from '@lib/axios-middleware';
import routes from '@lib/constants';
import { errorMessages } from '../../public/locales/errors';
import { formatTime } from '../../helpers/helpers';

export async function getInvitationsListAPI(token: string) {
	return api
		.get(routes.getInvitations, { headers: { 'x-encrypted-token': token } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET INVITATION LIST ERROR::', error);
			throw error;
		});
}

export async function sendOtpAPI(payload: any) {
	return api
		.post(routes.newSendOTP, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('SEND OTP ERROR::', error);
			if (error.response.status === 412 && error.response.data.code === '1021') {
				showNotification(
					'Error',
					`Email verification is already in progress. please try again after ${formatTime(
						error.response.data.data.retryTime,
						true,
					)}`,
				);
			} else {
				showNotification('Error', 'Oops, something went wrong! Please try again later.');
			}
			throw error;
		});
}

export async function verifyOTPAPI(payload: any) {
	return api
		.post(routes.newVerifyOTP, payload)
		.then((data) => {
			const authToken = data.headers['gn-access-token'];
			return { authToken, ...data.data };
		})
		.catch((error) => {
			console.error('VERIFY OTP ERROR::', error);
			showNotification(
				'Error',
				errorMessages[error.response.data.code] || 'Oops, Something went wrong!',
			);
			throw error;
		});
}

export async function invitationResetPasswordAPI(config: any) {
	return api
		.post(routes.resetPassword, config.data, { headers: { ...config.headers } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('RESET PASSWORD ERROR::', error);
			showNotification(
				'Error',
				errorMessages[error.response.data.code] || 'Oops, Something went wrong!',
			);
			throw error;
		});
}

export async function linkPhoneNumberAPI(payload: any, token: string) {
	return api
		.patch(routes.getBrandProfile, payload, {
			// headers: { 'x-auth-token': token },
			headers: { Authorization: `Bearer ${token}` },
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('LINK MOBILE NUMBER ERROR::', error);
			showNotification(
				'Error',
				errorMessages[error.response.data.code] || 'Oops, Something went wrong!',
			);
			throw error;
		});
}
