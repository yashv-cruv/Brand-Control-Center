import { BrandType } from '@common/partial/Manage/Brands/type';

export type SocialMediaDetails = {
	social_id: string;
	handle: string;
	platform: string;
	status: string;
	error: any;
	num_processing: number;
	disabled: boolean;
};

export type SocialData = {
	handle: string;
	platform: string;
	social_id?: string;
};

export type TransformedSocialData = {
	inputValue: string;
	value: string;
	id?: string;
	isDisable: boolean;
};

export type SocialArrayItem = {
	handle: string;
	platform: string;
};

export type Suggestion = {
	brand_id: number;
	nickname: string;
	name: string;
	logo: string;
	website: string;
	youtube: Youtube;
	email: string;
};
export type Youtube = {
	id: string;
	url: string;
};

export type InputValues = {
	brand_id: number;
	name: string;
	nickname?: string;
	cpm?: number;
	website?: string;
	brand_name?: string;
	youtube_handle?: string;
	instagram_handle?: string;
	tiktok_handle?: string;
	parent_brand_id?: number;
	brand_URL: string;
	email?: string;
	startDate?: string;
	endDate?: string;
	handles?: string;
};

export type PayloadExistBrand = {
	brands: {
		brand_id: number;
		cpm?: number;
		website: string;
		start_date?: string;
		end_date?: string;
		socials?: {
			handle: string;
			platform: string;
		}[];
		add_user_as_admin?: string[];
	}[];
};

export type PayloadNotExistBrand = {
	parent_brand_id?: number;
	cpm?: number;
	brand_name: string;
	brand_url: string;
	email_id: string;
	logged_in_user_id?: string;
	add_user_as_admin?: string[];
	socials?: {
		handle: string;
		platform: string;
	}[];
	start_date?: string;
	end_date?: string;
};

export type SocialOptions = {
	value: string;
	icon: string;
	placeholder: string;
};

export type IEditDetails = {
	brand_id?: number;
	brand_handle: string;
	brand_name: string;
	cpm: number;
	socials: SocialMediaDetails[];
	add_user_as_admin: string[];
	website: string;
	start_date: any;
	end_date: string;
};

export type IinitialEmails = {
	editEmailAddress: string;
	removeIcon: boolean;
};

export type BrandDataType = {
	type?: number;
	traffic?: string;
	auto_accept_ks_to_cb_request?: {
		code_of_conduct?: string;
		donts?: string[];
		dos?: string[];
		knowledge_base_files?: string[];
		mission?: string;
		policies?: string;
		procedures?: string;
		values?: string[];
		vision?: string;
		working_conditions?: string;
	};
	completed_onboarding_steps?: {
		step?: string;
		timestamp?: number;
	}[];
	brand_elements?: {
		website?: string;
		favicon?: string;
		brand_web_logo?: string;
		slogan?: {
			font?: {
				_id?: string | null;
				style?: string | null;
				weight?: string | null;
			};
			image?: string | null;
			text?: string | null;
		};
		web_meta_data?: {
			description?: string | null;
			preview_image?: string | null;
			title?: string;
		};
		brand_colors?: {
			primary?: Record<string, string>;
			secondary?: Record<string, string>;
			tertiary?: Record<string, string>;
		};
		logo?: string;
	};
	[key: string]: any; // Allows additional properties
};

export type IConsumerListData = {
	brand_id: number;
	nickname: string;
	name: string;
	logo: string;
	cpm: number;
	website?: string;
	youtube: {
		id: string;
		url: string;
	};
};

export type PaginationConfigConsumerBrandType = {
	query_string?: string | null;
	limit: number;
	page_no: number;
};

export type BrandsData = {
	brands: BrandType[];
	total_data: number;
};
