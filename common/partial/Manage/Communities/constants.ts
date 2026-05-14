import { TPagination } from './type';

export const DEFAULT_CONFIG: TPagination = {
	pageNo: 1,
	limit: 10,
	sortBy: null,
	sortDir: null,
	queryString: '',
	startDate: undefined,
	endDate: undefined,
	filters: { brands: [], communities: [], groups: [], owners: [], monetizations: [] },
};
