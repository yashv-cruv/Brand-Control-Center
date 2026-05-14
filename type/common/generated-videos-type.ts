export type TClipIt = {
	task_id: string;
	name: string;
	url: string;
	source: 'local' | 'gdrive' | 'dropbox' | 's3' | 'url';
	status: 'processing' | 'completed' | 'failed';
	created_at: string;
	total_count: number;
	approved_count: number;
	note: string | null;
	is_viewed: boolean;
	thumbnail: string;
};

export type TViralScore = {
	hook: number;
	flow: number;
	value: number;
	trend: number;
	final_score: number;
};

export type TCommunity = {
	id: string;
	name: string;
	handle: string;
	description: string;
	is_new: boolean;
	profile_image: string;
	type: number;
} & {
	slug: string;
	social_links: {
		reddit: string | null;
		discord: string | null;
		linkedin: string | null;
		instagram: string | null;
		twitter: string | null;
		custom_url: string | null;
	};
};

export type TLoop = {
	id: string;
	name: string;
	description: string;
	slug: string;
	is_new: boolean;
	actions: {
		access_type_id: number;
		action_id: number;
	}[];
};

export type TClipItVideo = {
	id: string;
	post_id: string;
	nickname: string;
	status: 'pending' | 'approved' | 'rejected' | 'failed';
	description: string;
	description_data: string;
	duration: number;
	linkouts: any;
	viral_score: TViralScore;
	error: string | null;
	community: TCommunity;
	loop: TLoop;
	thumbnail: string;
	title: string;
	transcript: string;
	source: string;
	restored: boolean;
	source_brand: {
		brand_id: number;
		name: string;
		logo: string;
		subdomain: string;
		nickname: string;
	};
	destination_brand: {
		brand_id: number;
		name: string;
		logo: string;
		subdomain: string;
		nickname: string;
	};
	created_at: string;
	video: string;
	reject_reason: string | null;
	res: number[];
	scheduled: boolean;
	reviewer_email: string | null;
};
