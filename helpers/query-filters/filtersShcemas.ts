import { createUseQueryFilters } from './createUseQueryFilters';
import { dateFilter, numberFilter, stringFilter } from './filterHelpers';

export const useManageCommunitiesFilters = createUseQueryFilters({
	page_no: numberFilter(1),
	limit: numberFilter(10),

	sort_by: stringFilter(undefined),
	sort_dir: stringFilter(undefined),

	query_string: stringFilter(''),

	start_date: dateFilter(null),
	end_date: dateFilter(null),

	filters: stringFilter(undefined),
});
