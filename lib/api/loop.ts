/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable no-console */

import showNotification from '@components/extras/showNotification';
import api from '@lib/axios-middleware';
import routes from '@lib/constants';
import { errorMessages } from '../../public/locales/errors';

export async function getLoopByIdAPI(chat_id: any) {
	return api
		.get(routes.loopDetails, { params: { chat_id } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET LOOP DETAILS ERROR::', error);
			throw error;
		});
}

export async function updateLoopAPI(payload: any, id: string) {
	return api
		.patch(`${routes.updateLoop}/${id}`, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('UPDATE LOOP DETAILS ERROR::', error);
			throw error;
		});
}

export async function deleteLoopAPI(chat_id: string) {
	return api
		.delete(routes.loop, { params: { chat_id } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			showNotification(
				'Error',
				errorMessages[error.response.data.code] || 'Oops, Something went wrong!',
			);
			console.error('DELETE GROUP ERROR::', error);
			throw error;
		});
}

export async function pinUnpinVideoAPI(payload: any) {
	return api
		.post(routes.pinUnpinPostVideo, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			showNotification(
				'Error',
				errorMessages[error.response.data.code] || 'Oops, Something went wrong!',
			);
			console.error('VIDEO PIN UNPIN ERROR::', error);
			throw error;
		});
}

export async function deleteVideoAPI(payload: any) {
	return api
		.delete(routes.postVideo, { params: { ...payload } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			showNotification(
				'Error',
				errorMessages[error.response.data.code] || 'Oops, Something went wrong!',
			);
			console.error('VIDEO DELETE ERROR::', error);
			throw error;
		});
}

export async function loopCreatedAPI(payload: any) {
	return api
		.post(routes.loopCreated, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			showNotification(
				'Error',
				errorMessages[error.response.data.code] || 'Oops, Something went wrong!',
			);
			throw error;
		});
}

export async function updateLoopOrderAPI(payload: any) {
	return api
		.post(routes.updateLoopOrder, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in update loop order api::', error);
		});
}
