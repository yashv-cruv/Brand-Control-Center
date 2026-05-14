import api from '../axios-middleware';
import routes from '../constants';

export async function addBigQueryDetailsAPI(payload: { [key: string]: any }) {
	return api
		.post(routes.bigQuery, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in add big query details api::', error);
		});
}

export async function updateBigQueryDetailsAPI({ ...payload }: { sync_frequency: string }) {
	return api
		.patch(routes.bigQuery, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in update big query details api::', error);
		});
}

export async function removedBigQueryDetailsAPI() {
	return api
		.delete(routes.bigQuery)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in removed big query details api::', error);
		});
}
