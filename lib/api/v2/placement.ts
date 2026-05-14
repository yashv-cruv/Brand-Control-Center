import { apiV2 } from '@lib/axios-middleware';
import routes from '@lib/constants';

export async function updatePlacementAPI(payload: any, id: string) {
	return apiV2
		.patch(`${routes.placement}/${id}`, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in update placement configure details API:', error);
			throw error;
		});
}
