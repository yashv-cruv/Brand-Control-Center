// types.ts
export type Item = {
	value: string;
	label: string;
	checked: boolean;
	platform?: string;
	editable?: boolean;
	handle?: string;
	logo?: string;
	mixed?: boolean;
	children?: Item[];
	socialImg?: string;
	kind?: string;
	error?: string;
};

export type TTabs = 'All' | 'My Brand' | 'Consumer brands';

export type ITabs = {
	[key: string]: TTabs;
};

export type SocialData = {
	social_id: string;
	handle: string;
	limit: number;
	platform: string;
	status: string;
	error?: string;
	disabled: boolean;
};

export type User = {
	user_uuid: string;
	nickname: string;
	username: string;
	dp: string;
};

export type Brand = {
	brand_id: number;
	name: string;
	type: string;
};

export type BrandSocials = {
	brand: Brand;
	user: User;
	social_data: SocialData[];
};

// Define the transformed structure
export type TransformedSocialData = {
	value: string;
	label: string;
	checked: boolean;
	platform?: string;
	editable: boolean;
	error?: string;
	brandName?: string;
	brandHandle?: string;
};

export type TransformedBrandData = {
	kind: string;
	value: string;
	label: string;
	checked: boolean;
	handle: string;
	logo: string;
	brandId: number;
	children: TransformedSocialData[];
};

export type CommunityItemsData = {
	id: string;
	name: string;
	handle: string;
	description: string;
	is_new: boolean;
	profile_image: string;
	subOptions: any;
};

export type LoopsItemsData = {
	id: string;
	name: string;
	handle: string;
	description: string;
	is_new: boolean;
	profile_image: string;
	subOptions: any;
};

export type TChildItem = { value: string; label: string };

export type TSelectedItems = {
	[communityId: string]: { value: string; label: string }[];
};

export type TDropdownProps = {
	defaultCommunityId?: string[];
	defaultGroupId?: string[];
	defaultSelectedItems?: TSelectedItems;
	hasPermission: boolean;
	handleSelectCommunity: (items: TChildItem[]) => void;
	handleSelectGroup: (items: TChildItem[]) => void;
	isValid?: boolean;
	options?: {
		hiddenCountSuffix: string;
		menu?: {
			showCTAButton?: boolean; // To show cta button on bottom
			showSearchBar?: boolean; // To show searchbar
			showItemCountWithLabel?: boolean; // To show below searchbar items count with label
		};
	};
	isOpen: boolean;
	isOpenOption: 'top' | 'bottom';
	isSpinner?: boolean;
};

export type TQueryParams = {
	offset?: {
		value: string;
		max_value: number;
	};
	page: {
		key: string;
		value: string;
		max_value: number;
	};
	size: {
		value: string;
		max_value: number;
	};
};

export type TQueryParamsFormValues = {
	is_query_available: boolean;
	query_params: TQueryParams;
};

export type TQueryParamsSelection = {
	is_query_available: boolean;
	query_params: {
		page?: {
			value: string;
			max_value: number;
		};
		offset?: {
			value: string;
			max_value: number;
		};
		size: {
			value: string;
			max_value: number;
		};
	};
};

export type TAuthorisationValues = {
	type: string;
	username?: string;
	password?: any;
	token?: string;
};

export type TAuthorisation = {
	is_query_available: boolean;
	authorization: TAuthorisationValues;
};

export type TAuthorisationFormValues = {
	is_authorisation_available: boolean;
	authorization: TAuthorisationValues;
};

export type SelectOption = {
	label: string;
	value: string;
	confidence?: number;
};

export type FieldConfig = {
	key: string;
	label: string;
	required?: boolean;
};
