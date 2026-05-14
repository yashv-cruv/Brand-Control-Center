import showNotification from '@components/extras/showNotification';
import api from '../axios-middleware';
import routes from '../constants';

export async function handleVerifiedSenderRequest(
	method: 'get' | 'post' | 'patch' | 'delete',
	payload?: any,
	query?: any,
) {
	const config = {
		params: query,
		...(method === 'delete' ? { data: payload } : { ...payload }),
	};

	return api[method](routes.verifiedSender, config)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function resendVerifiedSender(payload: any) {
	return api
		.post(routes.verifiedSenderResend, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			showNotification('Oops! Something went wrong.', '');
			throw error;
		});
}

export async function checkStatus() {
	return api
		.post(routes.verifySender)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}
