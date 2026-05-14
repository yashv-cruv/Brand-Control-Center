import showNotification from '@components/extras/showNotification';
import api from '@lib/axios-middleware';
import routes from '@lib/constants';

export async function agreementAcceptAPI() {
	return api
		.post(routes.agreementAccept)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			const { code } = error.response.data;
			if (code === '5282') {
				showNotification('Attention!', 'The agreement has already been signed.');
			} else {
				showNotification('Error', 'Please try again later');
			}
			throw new Error('Error in agreement accept v2 api::', error);
		});
}

export async function updateBrandShareAPI(payload: any) {
	return api
		.patch(routes.brandShare, payload)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw new Error('Error in brand share update v2 api::', error);
		});
}
