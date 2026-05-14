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
	master_user_uuid?: string;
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

export interface IModule {
	module_id: string;
	name?: string;
}

export interface IDuration {
	id: string;
	label?: string;
}

export interface ICategory {
	category_id: string;
	category: string;
}

export interface ITopic {
	topic_id: string;
	topic: string;
}

export interface IManageFilter {
	brands: IBrand[];
	communities: ICommunity[];
	groups?: IGroup[];
	owners?: IOwner[];
	modules?: IModule[];
	durations?: IDuration[];
	categories?: ICategory[];
	topics?: ITopic[];
	monetizations?: string[];
}

export type TOpenedFrom = 'community' | 'loop' | 'post' | 'curate' | 'sponsorship';
