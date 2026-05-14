import { useOptionsStore } from '@providers/store';

export const getBasePath = (): string => {
	const brandId = useOptionsStore.getState().brand?.brand_id;
	return `/${brandId}`;
};

export const basePath = getBasePath();

/**
 * Normalizes a path by removing consecutive forward slashes (e.g., "path//to//file" => "path/to/file")
 * Preserves the protocol slashes (http:// remains unchanged)
 */
export const normalizePath = (path: string): string => {
	return path.replace(/([^:]\/)\/+/g, '$1');
};

/**
 * Removes the [brand-id] segment from a path
 * e.g., "/[brand-id]/settings" => "/settings"
 */
export const removeBrandIdFromPath = (path: string): string => {
	if (!path && typeof path !== 'string') {
		return '/';
	}
	return path.replace(/^\/[^/]+/, '') || '/';
};

/**
 * Updates the query parameters in the URL without a full page reload
 * @param router - Next.js router instance
 * @param newParams - Object containing query parameters to merge
 */
export const updateQuery = (router: any, newParams: Record<string, string | string[]>): void => {
	router.push(
		{ pathname: router.pathname, query: { ...router.query, ...newParams } },
		undefined,
		{ shallow: true },
	);
};
