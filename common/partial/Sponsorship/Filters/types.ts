export type PaginationConfigDataLogType = {
	brand_id?: number | undefined;
	filter_social_ids?: string[] | undefined;
	filter_brand_ids?: string[] | undefined;
	app?: 'social_import' | 'daily_curation' | 'link_to_video';
	from_date?: string | null;
	to_date?: string | null;
	status?: string | null;
	page: number;
	limit: number;
};

export interface IBrandCategory {
	category: string;
	brands: {
		id: number;
		name: string;
		logo: string | null;
		selected: boolean;
	}[];
}

export interface IBrand {
	brand_id: number;
	name: string;
	logo: string;
	type: number;
	is_login_brand: boolean;
}

export interface ICommunity {
	name: string;
	dp_s: string;
	community_id: string;
	brand: {
		name: string;
		logo: string;
		brand_seq_id: number;
	};
	// selected: boolean;
}

export interface IGroup {
	name: string;
	chat_id: string;
}

export interface IOwner {
	owner_id: string;
	name: string;
	profile_image: string;
	nickname: string;
	// selected: boolean;
	is_avatar: boolean;
}

export interface IManageFilter {
	brands: IBrand[];
	communities: ICommunity[];
	groups?: IGroup[];
	owners: IOwner[];
	modules?: { module_id: string; name?: string }[];
}

export interface IFilterOption {
	id: string;
	name: string;
	disabled?: boolean;
}

export interface ISponsorshipFilters {
	brands: IBrand[];
	status: string[];
	sponsorship: string[];
}
