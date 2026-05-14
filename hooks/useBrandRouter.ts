import { useRouter } from 'next/router';
import { useCallback } from 'react';
import { useOptionsStore } from '@providers/store';
import { normalizePath, removeBrandIdFromPath } from '../helpers';

type QueryValue = string | number | boolean | null | undefined | Array<string | number | boolean>;

type QueryParams = Record<string, QueryValue>;

const brandId = useOptionsStore.getState().brand?.brand_id;

export const generatePath = (path: string, queryParams?: QueryParams): string => {
	const normalizedPath = normalizePath(`/${brandId}/${path}`);

	if (!queryParams) return normalizedPath;

	const searchParams = new URLSearchParams();

	Object.entries(queryParams).forEach(([key, value]) => {
		if (Array.isArray(value)) {
			value.forEach((v) => searchParams.append(key, String(v)));
		} else if (value !== null && value !== undefined) {
			searchParams.append(key, String(value));
		}
	});

	const queryString = searchParams.toString();
	return queryString ? `${normalizedPath}?${queryString}` : normalizedPath;
};

export const useBrandRouter = () => {
	const router = useRouter();

	// 1. Safe extraction of brandId
	// It will be undefined on public pages (e.g. /login)
	// const brandId = useMemo(() => {
	// 	return isReady ? (query.brandId as string) : undefined;
	// }, [isReady, query.brandId]);

	/**
	 * Helper to construct the path based on context
	 */
	const getContextAwarePath = (path: string) => {
		// SCENARIO A: Public Page or Absolute URL
		// If we are on a public page (no brandId) OR the path is external
		if (!brandId || path.startsWith('http')) {
			return path;
		}
		// PUBLIC_PATHS

		// SCENARIO B: Private Page
		// Don't double-scope if the path already has the ID
		if (path.startsWith(`/${brandId}`)) {
			return path;
		}

		const cleanPath = path.startsWith('/') ? path.slice(1) : path;
		return `/${brandId}/${cleanPath}`;
	};

	/**
	 * Wrapper for Push
	 */
	// Todo: Use actual push function params instead this static for all functions need to change
	const push = async (path: string, as?: string, options?: any) => {
		const finalPath = getContextAwarePath(path);
		return router.push(finalPath, as, options);
	};

	/**
	 * Wrapper for Replace
	 */
	const replace = async (path: string, as?: string, options?: any) => {
		const finalPath = getContextAwarePath(path);
		return router.replace(finalPath, as, options);
	};

	// 5. Get the current pathname without the brand ID segment
	const getPathWithoutBrandId = useCallback(() => {
		return removeBrandIdFromPath(router.pathname);
	}, [router.pathname]);

	return {
		...router,
		brandId, // Will be undefined on public pages
		push,
		replace,
		getPathWithoutBrandId,
		generatePath,
	};
};
