import api from '../axios-middleware';
import routes from '../constants';

export async function getAdCreativeAPI(payload?: any) {
	return api
		.get(routes.getAdCreative, {
			params: payload,
		})
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function postAdCreativeAPI(payload?: any) {
	return api
		.post(routes.getAdCreative, payload)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getAdCreativePostsAPI(payload?: any) {
	return api
		.get(routes.getAdCreativePosts, {
			params: payload,
		})
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function updateAdCreativeAPI(payload?: any) {
	return api
		.patch(routes.getAdCreative, payload)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getAdCreativeDetailAPI(payload?: any) {
	return api
		.get(routes.getAdCreativeDetail, {
			params: payload,
		})
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}
