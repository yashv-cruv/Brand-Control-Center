import { TFilterConfig } from './types';

export const DEFAULT_FILTER_CONFIG = {
	communityId: null,
	page: 0,
	limit: 1000,
	importSource: null,
	appFilter: 'all',
	statusFilter: 'pending',
	fromDate: undefined,
	toDate: undefined,
	keyword: '',
	task_id: '',
} as TFilterConfig;
