import { useOptionsStore } from '@providers/store';
import api from '../axios-middleware';
import routes from '../constants';

export async function getSocialImportStatusAPI() {
	return api
		.get(routes.getSocialImportStatus)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getOnboardingSIStatusAPI() {
	return api
		.get(routes.getOnboardingSIStatus)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getSocialImportDetailsAPI() {
	return api
		.get(routes.getSocialImportDetails)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function socialImportAPI(payload: any) {
	return api
		.post(routes.socialImport, {
			...payload,
			imported_by: useOptionsStore?.getState()?.user?.email,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function addSocialAPI(payload: any) {
	return api
		.post(routes.addSocial, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function updateSocialAPI(payload: any) {
	return api
		.patch(routes.updateSocial, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function updateBulkSocialAPI(payload: any) {
	return api
		.patch(routes.bulkSocial, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function deleteSocialAPI(payload: any) {
	return api
		.delete(routes.deleteSocial, {
			data: payload,
			headers: {
				'Content-Type': 'application/json',
			},
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getCommunitiesFromDsAPI() {
	return api
		.get(routes.getCommunitySearch)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Failed to fetch communities from ds:', error);
			throw error;
		});
}

export async function getGroupsFromDsAPI(payload: { community_id: any }, signal?: AbortSignal) {
	return api
		.get(routes.getLoopSearch, { params: payload, signal })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Failed to fetch groups from ds:', error);
			throw error;
		});
}
