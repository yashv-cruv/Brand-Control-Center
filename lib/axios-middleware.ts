'use client';

import axios from 'axios';
// eslint-disable-next-line import/no-cycle
import { useOptionsStore } from '@providers/store';
import { TUser } from '@type/common/global';
// eslint-disable-next-line import/no-cycle
import { logout } from '@common/auth';
import routes from './constants';
// eslint-disable-next-line import/no-cycle

const api = axios.create({
	baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v1`,
});

export const apiV2 = axios.create({
	baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2`,
});

// Flag to prevent logout loops
let isPerformingLogout = false;
// Flag to prevent token refresh loops
let isRefreshingToken = false;

// Enhanced logout function to ensure consistent behavior
const performLogout = async () => {
	// Prevent logout loops by checking if already in process
	if (isPerformingLogout) {
		return;
	}

	isPerformingLogout = true;

	try {
		await logout();
	} catch (error) {
		// Fallback redirect using window.location
		try {
			window.location.href = '/login';
		} catch (fallbackError) {}
	} finally {
		// Reset flag after a short delay to allow redirect to complete
		setTimeout(() => {
			isPerformingLogout = false;
		}, 1000);
	}
};

function applyRequestInterceptor(instance: typeof api, token: string) {
	instance.interceptors.request.clear();
	instance.interceptors.request.use(
		(config) => {
			if (token && !config.url?.includes(routes.logout)) {
				config.headers.Authorization = `Bearer ${token}`;
			}
			return config;
		},
		(error) => {
			return Promise.reject(error);
		},
	);
}

export function setAuthTokenInApiObject(token: string) {
	applyRequestInterceptor(api, token);
	applyRequestInterceptor(apiV2, token);
}

const refreshToken = async (prevRequest: any) => {
	// Prevent refresh loops
	if (isRefreshingToken) {
		return false;
	}

	const REFRESH_TOKEN = localStorage.getItem('auth-refresh-token');
	if (!REFRESH_TOKEN) {
		await performLogout();
		return false;
	}

	isRefreshingToken = true;

	try {
		// Use a clean axios instance for refresh token to avoid interceptors
		const refreshAxios = axios.create({
			baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v1`,
		});

		const res = await refreshAxios.post(
			`${process.env.NEXT_PUBLIC_API_URL}/api/v1${routes.authRefreshToken}`,
			{},
			{
				headers: {
					Authorization: `Bearer ${REFRESH_TOKEN}`,
					'x-brand-id': useOptionsStore.getState().brand?.brand_id,
				},
			},
		);

		const newAccessToken = res.headers['gn-access-token'];
		const newRefreshToken = res.headers['gn-refresh-token'];

		if (!newAccessToken || !newRefreshToken) {
			await performLogout();
			return false;
		}

		// Clear existing interceptors
		api.interceptors.request.clear();
		apiV2.interceptors.request.clear();

		// eslint-disable-next-line @typescript-eslint/no-use-before-define
		updateAuthTokens(newAccessToken, newRefreshToken, prevRequest);

		return true;
	} catch (error) {
		console.error('Error refreshing token:', error);
		// Only logout if the refresh token is unauthorized or invalid
		if (axios.isAxiosError(error) && error.response?.status === 401) {
			await performLogout();
		}
		return false;
	} finally {
		// Reset refresh flag
		isRefreshingToken = false;
	}
};

export const updateAuthTokens = (
	newAccessToken: string,
	newRefreshToken: string,
	prevRequest?: any,
) => {
	localStorage.setItem('auth-token', newAccessToken);
	localStorage.setItem('auth-refresh-token', newRefreshToken);
	setAuthTokenInApiObject(newAccessToken);

	if (prevRequest) {
		prevRequest.headers.Authorization = `Bearer ${newAccessToken}`;
	}

	try {
		const userData = useOptionsStore.getState()?.user;
		useOptionsStore
			.getState()
			.setUser({ ...(userData as TUser), access_token: newAccessToken });
	} catch (error) {
		console.error('Error updating store with new token:', error);
	}

	// Update axios default headers
	api.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;
	apiV2.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;
};

export function resetAxiosInstance() {
	api.interceptors.request.clear();
	apiV2.interceptors.request.clear();
}

// Track requests that have already been retried
const retriedRequests = new Set();

// Shared response interceptor for handling 401 and token refresh
function applyResponseInterceptor(instance: typeof api) {
	instance.interceptors.response.use(
		(response) => response,
		async (error) => {
			// Handle case when there's no response at all (network error)
			if (!error.response) {
				console.error('Network error:', error);
				return Promise.reject(error);
			}

			const prevRequest = error.config;
			const requestId = `${prevRequest.method}:${prevRequest.url}:${Date.now()}`;

			// Skip handling if we're in logout or refresh process
			if (isPerformingLogout || isRefreshingToken) {
				return Promise.reject(error);
			}

			// Check for specific routes that should bypass token refresh
			const bypassRefreshRoutes = [
				routes.loginByEmail,
				routes.logout,
				routes.authRefreshToken,
			];

			const shouldBypassRefresh = bypassRefreshRoutes.some((route) =>
				prevRequest.url.includes(route),
			);

			// Handle 401 error for regular API calls that need token refresh
			if (
				error.response.status === 401 &&
				!shouldBypassRefresh &&
				!retriedRequests.has(requestId)
			) {
				retriedRequests.add(requestId);

				const refreshTokenRes = await refreshToken(prevRequest);

				/* Check if the refresh token has expired as well, redirect to login if it has */
				if (!refreshTokenRes) {
					// Clear from retried set after reasonable timeout
					setTimeout(() => {
						retriedRequests.delete(requestId);
					}, 60000);

					return Promise.reject(error);
				}

				// Clear from retried set after request completes
				setTimeout(() => {
					retriedRequests.delete(requestId);
				}, 5000);

				return instance(prevRequest);
			}

			return Promise.reject(error);
		},
	);
}

applyResponseInterceptor(api);
applyResponseInterceptor(apiV2);

export default api;
