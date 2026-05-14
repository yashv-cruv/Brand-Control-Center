import { TFilterConfig } from './type';

export interface IFilter {
	id: string;
	label: string;
	type?: string;
}
export interface IFilterTab {
	id: string;
	label: string;
	filters: IFilter[];
}

export const FILTER_TABS_QUEUED_MODERATION: IFilterTab[] = [
	{
		id: 'flaggedBy',
		label: 'Flagged by',
		filters: [
			{ id: 'flagged_ai', label: 'AI', type: 'flagged_by' },
			{ id: 'flagged_user', label: 'User', type: 'flagged_by' },
		],
	},
	{
		id: 'guideline',
		label: 'Guideline',
		filters: [
			{
				id: 'guideline_platform',
				label: 'Platform',
				type: 'guideline',
			},
			{ id: 'guideline_brand', label: 'Brand', type: 'guideline' },
			{
				id: 'guideline_community',
				label: 'Community',
				type: 'guideline',
			},
		],
	},
	{
		id: 'type',
		label: 'Type',
		filters: [
			{ id: 'type_post', label: 'Post', type: 'type' },
			{ id: 'type_user', label: 'User', type: 'type' },
			{
				id: 'type_community',
				label: 'Community',
				type: 'type',
			},
			{ id: 'type_group', label: 'Group', type: 'type' },
			{ id: 'type_comment', label: 'Comment', type: 'type' },
		],
	},
];

export const FILTER_TABS_HISTORY_MODERATION: IFilterTab[] = [
	{
		id: 'action',
		label: 'Action',
		filters: [
			{ id: 'action_deleted', label: 'Deleted', type: 'action' },
			{ id: 'action_approved', label: 'Approved', type: 'action' },
		],
	},
	{
		id: 'type',
		label: 'Type',
		filters: [
			{
				id: 'type_post',
				label: 'Post',
				type: 'type',
			},
			{ id: 'type_community', label: 'Community', type: 'type' },
			{
				id: 'type_group',
				label: 'Group',
				type: 'type',
			},
			{
				id: 'type_comment',
				label: 'Comment',
				type: 'type',
			},
			{
				id: 'type_user',
				label: 'User',
				type: 'type',
			},
		],
	},
];

export const QUEUED_COLUMNS_MODERATION = [
	{
		key: 'checkbox',
		label: '',
		isSort: false,
		style: { width: 'auto' },
		checkbox: true,
	},
	{ key: 'Date', label: 'Latest reported time', isSort: false, style: { width: '15%' } },
	{ key: 'Flagged', label: 'Flagged by', isSort: false, style: { width: '10%' } },
	{ key: 'Content', label: 'Content Type', isSort: false, style: { width: '10%' } },
	{
		tooltipText: 'Number of times the post has been reported',
		key: 'Reports',
		label: 'Reports',
		isSort: true,
		style: { width: '5%' },
	},
	{ key: 'FlaggedContent', label: 'Flagged Content', isSort: false, style: { width: '17%' } },
	{ key: 'Owner', label: 'Owner', isSort: false, style: { width: '8%' } },
	{
		tooltipText: 'Type of guideline violated by the flagged content',
		key: 'Guideline',
		label: 'Guideline',
		isSort: false,
		style: { width: '8%' },
	},
	{ key: 'Reason', label: 'Reason', isSort: false, style: { width: '15%' } },
	{ key: '', label: '', isSort: false, style: { width: 'auto' } },
];

export const HISTORY_COLUMNS_MODERATION = [
	{ key: 'Reviewed', label: 'Reviewed Date', isSort: false, style: { width: '15%' } },
	{ key: 'Reviewed', label: 'Reviewed by', isSort: false, style: { width: '10%' } },
	{ key: 'Action', label: 'Action', isSort: false, style: { width: '5%' } },
	{ key: 'Content Type', label: 'Content Type', isSort: false, style: { width: '10%' } },
	{ key: 'Content', label: 'Content', isSort: true, style: { width: '17%' } },
	{ key: 'Reason', label: 'Reason', isSort: true, style: { width: '17%' } },
];

export const USER_REQ_HISTORY_FILTER_CONFIG: TFilterConfig = {
	action: {
		label: 'Action',
		categories: [
			{ id: 'approved', label: 'Approved' },
			{ id: 'rejected', label: 'Rejected' },
		],
		allowMultipleSelection: true,
	},
};

export const INITIAL_START_DATE = new Date(new Date().setMonth(new Date().getMonth() - 3));
export const INITIAL_END_DATE = new Date();

export const USER_REQ_QUEUED_COLUMNS = {
	creator: [
		{ key: 'checkbox', label: '', isSort: false, style: { width: 'auto' }, checkbox: true },
		{ key: 'Date', label: 'Date', isSort: false, style: { width: '20%' } },
		{ key: 'Requests', label: 'Requests', isSort: false, style: { width: '50%' } },
		{ key: 'Type', label: 'Type', isSort: false, style: { width: '20%' } },
		{ key: 'action', label: '', isSort: false, style: { width: 'auto' } },
	],
	other: [
		{ key: 'checkbox', label: '', isSort: false, style: { width: 'auto' }, checkbox: true },
		{ key: 'Date', label: 'Date', isSort: false, style: { width: '15%' } },
		{ key: 'Requests', label: 'Requests', isSort: false, style: { width: '35%' } },
		{
			key: 'brands',
			label: 'Brand Destination',
			isSort: true,
			style: { width: '20%' },
		},
		{ key: 'Type', label: 'Type', isSort: false, style: { width: '20%' } },
		{ key: 'action', label: '', isSort: false, style: { width: 'auto' } },
	],
};

export const USER_REQ_HISTORY_COLUMNS = [
	{ key: 'Date', label: 'Date', isSort: false, style: { width: '20%' } },
	{ key: 'ReviewedBy', label: 'Reviewed By', isSort: false, style: { width: '25%' } },
	{ key: 'Action', label: 'Action', isSort: false, style: { width: '15%' } },
	{ key: 'RequestedBy', label: 'Requested By', isSort: false, style: { width: '20%' } },
	{ key: 'Type', label: 'Type', isSort: false, style: { width: '20%' } },
];
