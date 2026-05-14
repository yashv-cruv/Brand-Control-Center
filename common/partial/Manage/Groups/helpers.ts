export const DEFAULT_PAGINATION_CONFIG = {
	pageNo: 1,
	limit: 10,
	sortBy: null,
	sortDir: null,
	queryString: '',
};

export const GROUPS_TABLE_COLUMNS = [
	{ key: 'loop', label: 'Groups', isSort: true, style: { width: '20%' } },
	{ key: 'community', label: 'Community', isSort: true, style: { width: '15%' } },
	{ key: 'leader', label: 'Created By', isSort: true, style: { width: '15%' } },
	{ key: 'brands', label: 'Brand Destination', isSort: true, style: { width: '15%' } },
	{ key: 'date_created', label: 'Date Created', isSort: true, style: { width: '15%' } },
	{ key: 'posts', label: 'Posts', isSort: true, style: { width: '6.66%' } },
	{ key: 'members', label: 'Members', isSort: true, style: { width: '6.66%' } },
	{ key: 'subscribers', label: 'Subscribers', isSort: true, style: { width: '6.66%' } },
	{ key: 'action', label: '', action: true },
];

export const POSTS_TABLE_COLUMNS = [
	{ key: 'index', label: '#', style: { width: '5%' } },
	{ key: 'post', label: 'Posts', isSort: true, style: { width: '30%' } },
	{ key: 'posted_by', label: 'Posted By', isSort: true, style: { width: '25%' } },
	{ key: 'no_of_views', icon: 'PlayArrow1', style: { width: '5%' } },
	{ key: 'no_of_comments', icon: 'Comment1', style: { width: '5%' } },
	{ key: 'no_of_sparks', icon: 'Lightbulb1', style: { width: '5%' } },
	{ key: 'no_of_shares', icon: 'Share1', style: { width: '5%' } },
	{ key: 'no_of_reposts', icon: 'Repost', style: { width: '5%' } },
	{ key: 'action', label: '', action: true, style: { width: '15%' } },
];

export const SUBSCRIBERS_TABLE_COLUMNS = [
	{ key: 'subscriber', label: 'Name', isSort: true },
	{ key: 'action', label: '', action: true },
];
