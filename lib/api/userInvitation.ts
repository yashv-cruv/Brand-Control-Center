import showNotification from '@components/extras/showNotification';
import api from '@lib/axios-middleware';
import routes from '@lib/constants';
import { errorMessages } from '../../public/locales/errors';

export async function getUserInvitationDetailsAPI(token: string) {
	return api
		.get(routes.brandUserInvitation, { headers: { 'x-encrypted-token': token } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in get brand user invitation details API::', error);
			throw error;
		});
}

export async function acceptUserInvitationAPI(config: any) {
	return api
		.post(routes.acceptBrandUserInvitation, null, {
			headers: { ...config.headers },
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in accept user invitation API::', error);
			showNotification(
				'Error',
				errorMessages[error.response.data.code] || 'Oops, Something went wrong!',
			);
			throw error;
		});
}
