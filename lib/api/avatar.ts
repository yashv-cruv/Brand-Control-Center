import api from '../axios-middleware';
import routes from '../constants';

export async function getAvatarDataAPI(payload: any) {
	return api
		.get(routes.getAvatarData, {
			params: payload,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function deleteAvatarAPI(payload: any) {
	return api
		.delete(routes.deleteAvatar, {
			params: payload,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function updateAvatarStatusAPI(payload: any) {
	return api
		.put(
			routes.updateAvatarStatus,
			{},
			{
				params: payload,
			},
		)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function createAvatarAPI(payload: any) {
	return api
		.post(routes.createAvatar, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function uploadAvatarAssetsAPI(payload: any) {
	return api
		.get(routes.uploadAvatarAssets, {
			params: {
				...payload,
				extensions: payload.extensions.join(','),
			},
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function deleteAvatarAssetsAPI(payload: any) {
	return api
		.delete(routes.deleteAvatarAssets, {
			params: payload,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getAvatarDetailsAPI(payload: any) {
	return api
		.get(routes.getAvatarDetails, {
			params: payload,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function updateAvatarDetailsAPI(payload: any) {
	return api
		.patch(routes.updateAvatarDetails, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getAvatarPersonaTraitsAPI(payload: any) {
	return api
		.get(routes.getAvatarPersonaTraits, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}
