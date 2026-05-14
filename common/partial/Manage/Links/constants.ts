import { TPagination } from './types';

export const LINKS_UPLOAD_PATH = 'linkouts_links';
export const BLOCK_LINKS_UPLOAD_PATH = 'blocked_linkouts_links';

export const MAX_URL_LENGTH = 2000;
export const MAX_URLS_PER_BATCH = 10;

export const DEFAULT_CONFIG: TPagination = {
	sidebarQueryString: '', // Sidebar search input query string
	selectedItem: null, // Sidebar selected card details
	pageNo: 1,
	limit: 10,
	queryString: '',
	sortBy: null,
	sortDir: null,
	filters: [],
	selectedBlockedTab: 'blocked-links',
};
