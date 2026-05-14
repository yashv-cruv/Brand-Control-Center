import { IPlacementItem, IEmbedItem } from '../AdPlacementFilter';

export interface IPresetListItem {
	id: string;
	name: string;
	description: string;
	isDefault: boolean;
	activePlacements?: string[];
	platforms: string[];
	createdAt: string;
	updatedAt: string;
	onDelete?: (id: string, name: string) => void;
	onDuplicate?: (id: string, name: string) => void;
}

// API Response structure
export interface IPresetAPIResponse {
	_id: string;
	is_default: boolean;
	name: string;
	description: string;
	active_platforms: string[];
	createdAt?: string;
	updatedAt?: string;
}

export interface IPresetsListAPIResponse {
	code: number;
	message: string;
	data: {
		presets: IPresetAPIResponse[];
		totalDocs: number;
		totalPages: number;
		currentPage: number;
	};
}

export interface IPlatformItem {
	_id: string;
	name: string;
	value: string;
}

export interface IAdTypeItem {
	_id: string;
	name: string;
	value: string;
}

export interface IPresetFilters {
	platform: string[];
	placements: string[];
	embeds: string[];
	adsType: string[];
}

export interface IPresetFilterValues {
	platforms: IPlatformItem[];
	adTypes: IAdTypeItem[];
	placements: IPlacementItem[];
	embeds: IEmbedItem[];
}

export const PLATFORMS: IPlatformItem[] = [
	{ _id: 'android', name: 'Android', value: 'android' },
	{ _id: 'web', name: 'Web', value: 'web' },
	{ _id: 'mobileweb', name: 'Mobile Web', value: 'mobileweb' },
	{ _id: 'ios', name: 'iOS', value: 'ios' },
];

export const AD_TYPES: IAdTypeItem[] = [
	{ _id: 'infeed', name: 'In-Feed', value: 'infeed' },
	{ _id: 'instream', name: 'In-Stream', value: 'instream' },
	{ _id: 'sponsored_takeover', name: 'Sponsored Takeover', value: 'sponsored_takeover' },
];
