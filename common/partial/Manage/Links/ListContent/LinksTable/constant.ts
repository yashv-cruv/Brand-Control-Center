export const DEFAULT_COLUMNS = [
	{ label: '', key: 'selection', width: '5%' },
	{ label: 'URL', key: 'url', width: '40%' },
	{ label: 'Posts', key: 'posts_count', width: '9%', sort: true },
	{ label: 'In-View', key: 'in-view', width: '9%' },
	{ label: 'Clicks', key: 'clicks', width: '9%' },
	{ label: 'CTR (%)', key: 'ctr', width: '9%' },
	{ label: 'Added On', key: 'created_at', width: '15%', sort: true },
	{ label: 'Updated On', key: 'updated_at', width: '15%', sort: true },
	{ label: '', key: 'action', width: '4%' },
];

// Columns for blocked links can be customized here
export const BLOCKED_COLUMNS = [
	{ label: '', key: 'selection', width: '5%' },
	{ label: 'URL', key: 'url', width: '65%' },
	{ label: 'Added On', key: 'updated_at', width: '20%' },
	{ label: '', key: 'action', width: '10%' },
];

// Columns for blocked domains
export const BLOCKED_DOMAINS_COLUMNS = [
	{ label: '', key: 'selection', width: '5%' },
	{ label: 'URL', key: 'url', width: '50%' },
	{ label: 'Link Count', key: 'link_count', width: '15%', sort: true },
	{ label: 'Blocked on', key: 'updated_at', width: '20%' },
	{ label: '', key: 'download', width: '5%' },
	{ label: '', key: 'action', width: '5%' },
];
