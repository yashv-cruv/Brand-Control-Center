import api, { apiV2 } from '@lib/axios-middleware';
import type { InternalAxiosRequestConfig, AxiosResponse } from 'axios';

type RouteMap = Record<string, { method?: 'get' | 'post' | 'patch' | 'delete'; response: unknown }>;

function attachInterceptor(instance: typeof apiV2, routes: RouteMap): () => void {
	const id = instance.interceptors.request.use(
		(config: InternalAxiosRequestConfig) => {
			const url = config.url ?? '';
			// For requests that override baseURL, check the full resolved URL too
			const fullUrl = config.baseURL ? `${config.baseURL}${url}` : url;
			const method = (config.method ?? 'get').toLowerCase() as
				| 'get'
				| 'post'
				| 'patch'
				| 'delete';

			// Sort longest pattern first so specific routes beat generic prefix matches
			const sorted = Object.entries(routes).sort((a, b) => b[0].length - a[0].length);
			for (const [pattern, { method: expectedMethod, response }] of sorted) {
				const methodMatches = !expectedMethod || expectedMethod === method;
				const urlMatches = url.includes(pattern) || fullUrl.includes(pattern);
				if (methodMatches && urlMatches) {
					const mockResponse: AxiosResponse = {
						data: response,
						status: 200,
						statusText: 'OK',
						headers: {},
						config,
					};
					(config as any).adapter = () => Promise.resolve(mockResponse);
					break;
				}
			}
			return config;
		},
		undefined,
		{ synchronous: true },
	);
	return () => instance.interceptors.request.eject(id);
}

/**
 * Adds axios interceptors on both api (v1 instance with baseURL overrides) and apiV2
 * so mocks work regardless of which instance the component uses.
 * Returns a cleanup function — call it in the decorator teardown or story loader.
 */
export function mockApiRoutes(routes: RouteMap): () => void {
	const cleanupV1 = attachInterceptor(api as typeof apiV2, routes);
	const cleanupV2 = attachInterceptor(apiV2, routes);
	return () => {
		cleanupV1();
		cleanupV2();
	};
}
