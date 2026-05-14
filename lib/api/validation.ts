import api from '@lib/axios-middleware';
import routes from '@lib/constants';

export async function validateSocialAPI(payload: any, options: { signal?: AbortSignal } = {}) {
	return api
		.post(routes.validateSocial, {
			...payload,
			signal: options.signal,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}
