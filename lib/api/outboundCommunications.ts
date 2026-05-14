import api from '../axios-middleware';
import routes from '../constants';

export async function fetchNotificationProvidersAPI() {
	return api
		.get(routes.fetchNotificationProviders)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function upsertNotificationProvidersAPI(payload: any) {
	return api
		.post(routes.upsertNotificationProviders, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}
