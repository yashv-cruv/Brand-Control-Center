import { useRouter } from 'next/router';
import { parseQueryBySchema, serializeBySchema } from './queryFilterUtils';

export const createUseQueryFilters = (schema: any) => {
	return function useQueryFilters() {
		const router = useRouter();

		const filters = parseQueryBySchema(router.query, schema);

		const setFilters = (
			updates: Record<string, any>,
			options?: { replace?: boolean; resetPage?: boolean },
		) => {
			const nextQuery = {
				...router.query,
				...serializeBySchema(updates, schema),
			};

			if (options?.resetPage && 'page' in schema) {
				delete nextQuery.page;
			}

			const method = options?.replace ? router.replace : router.push;

			method(
				{
					pathname: router.pathname,
					query: nextQuery,
				},
				undefined,
				{ shallow: true },
			);
		};

		const clearFilters = () => {
			router.push(
				{
					pathname: router.pathname,
					query: {},
				},
				undefined,
				{ shallow: true },
			);
		};

		return {
			filters,
			setFilters,
			clearFilters,
		};
	};
};
