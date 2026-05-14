export type PaginationConfigConsumerBrandType = {
	query_string?: string | null;
	limit: number;
	page_no: number;
};

export type SocialLink = {
	social_id: string;
	handle: string;
	limit: number;
	platform: string;
	status: 'failed' | 'pending' | 'active';
	error: string | null;
	editable: boolean;
};

export type BrandType = {
	name: string;
	handle: string;
	cpm: number;
	link: string;
	dp: string;
	links: SocialLink[];
	status: 'active' | 'inactive'; // Assuming only 'active' and 'inactive' as possible values
	earnings: number;
	total_views: number;
	unique_viewers: number;
	avg_views_per_user: number;
	consumer_brand_id: number;
};

export type BrandsData = {
	brands: BrandType[];
	total_data: number;
};
