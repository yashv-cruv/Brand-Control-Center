import api from '@lib/axios-middleware';
import routes from '@lib/constants';

export async function getCommentsAPI(payload: any) {
	return api
		.get(routes.getComments, {
			params: payload,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function deleteCommentAPI(payload: any) {
	return api
		.delete(routes.getComments, {
			params: payload,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}
