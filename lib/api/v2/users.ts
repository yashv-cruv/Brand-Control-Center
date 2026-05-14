import { apiV2 } from '@lib/axios-middleware';
import routes from '@lib/constants';

export async function getBrandUsersByTypeAPI(payload: any) {
	return apiV2
		.get(routes.brandUsers, {
			params: payload,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in get brand users by type API:', error);
			throw error;
		});
}
