/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable import/no-cycle */
import axios from 'axios';
import api from '../axios-middleware';
import routes from '../constants';

export async function getBrandProfileAPI(param?: any) {
	return api
		.get(routes.getBrandProfile, { params: { ...param } })
		.then(({ data, ...el }) => {
			const brandProfileToken = el.headers['x-auth-brand-profile-token'];
			return { ...data, brand_profile_token: brandProfileToken };
		})
		.catch((error) => {
			throw error;
		});
}

export async function loginIntoAdreelsAPI(payload: any) {
	const newInstance = axios.create({
		baseURL: process.env.NEXT_PUBLIC_ADREELS_API_URL,
		headers: payload.headers,
	});
	return newInstance
		.post(routes.loginIntoAdreels, payload.data)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function updateBrandProfileAPI(payload: any) {
	return api
		.patch(routes.getBrandProfile, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function cbksActionAPI(payload: any) {
	return api
		.post(routes.cbksAction, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Failed to remove user', error);
			throw error;
		});
}

export async function getCommunitiesByUser(payload: any) {
	return api
		.get(routes.getCommunitiesByUser, {
			params: payload,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getLoopsByUser(payload: any) {
	return api
		.get(routes.getLoopsByUser, {
			params: payload,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getFontsAPI(token?: string) {
	// Handled initially branch choose from the login screen case
	if (token) {
		try {
			const apiEndpoint = `${process.env.NEXT_PUBLIC_API_URL}/api/v1${routes.fonts}`;
			const response = await fetch(apiEndpoint, {
				headers: { Authorization: `Bearer ${token}` },
			});
			const result = await response.json();
			return result;
		} catch (error) {
			console.error('Error in get fonts API::', error);
			throw error;
		}
	}

	// For general cases
	return api
		.get(routes.fonts)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in get fonts API::', error);
			throw error;
		});
}

export async function removeAdminAPI(payload: any) {
	return api
		.post(routes.removeAdmin, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getBrandCommunitiesAPI(payload: any) {
	return api
		.get(routes.brandCommunities, {
			params: payload,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getBrandCommunitiesDSAPI(payload: any) {
	return api
		.get(routes.BrandCommunitiesDS, {
			params: payload,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}
