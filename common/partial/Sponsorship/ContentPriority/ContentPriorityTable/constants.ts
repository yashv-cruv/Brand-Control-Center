import { ColumnDef, TableRow, CSSProperties } from './types';

export const COLUMNS: ColumnDef[] = [
	{ key: 'posts', label: 'Posts', isSort: false },
	{ key: 'brand_handle', label: 'Brand Handle', isSort: false },
	{ key: 'video_description', label: 'Video Description', isSort: false },
	{ key: 'linkout', label: 'Linkout', isSort: false },
	{
		key: 'pixel_url',
		label: 'Pixel URL',
		isSort: false,
		tooltip: 'A video view will be counted when a user watches at least 3 seconds of content',
	},
	{
		key: 'gtm_tracking',
		label: 'GTM Tracking',
		isSort: false,
		tooltip: 'A video view will be counted when a user watches at least 3 seconds of content',
	},
];

export const CELL_STYLES: CSSProperties = {
	padding: '8px',
	border: '1px solid #ddd',
	borderRadius: '4px',
	fontSize: '14px',
	width: '100%',
	fontFamily: 'inherit',
};

export const SCROLL_SPEED = 5;
export const SCROLL_INTERVAL = 50;
