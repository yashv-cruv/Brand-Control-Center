export type AdCreativeItem = {
	id: string;
	_id: string;
	name: string;
	videos: Array<any>;
	status: number;
	gtm_id: string;
	cta: {
		delay: number;
	};
	config: {
		disable_profile_redirect: boolean;
		auto_swipe: boolean;
	};
	auto_swipe: boolean;
	tag_id: string;
};

export type Payload = {
	all?: boolean;
	on_active?: boolean;
	on_deactive?: boolean;
	page: number;
};

export type CreativeItems = {
	videoId: string;
	communityDp: string;
	descriptionText: string;
	communityName: string;
	handle: string;
	groupName: string;
	videoThumbnailUrl: string;
	videoUrl: string;
	checkedStatus?: boolean;
};

export type TSelectedPostItems = {
	videoId: string;
	videoThumbnailUrl: string;
	videoUrl: string;
	cta?: {
		text: string;
		link: string;
		ad_copy: string;
		show_url_meta: boolean;
		hashtags: string;
		pixel_url: string;
	};
	config?: {
		size_mode?: string;
	};
};

export type TPostItems = {
	video_id: string;
	description_data: string;
	description_text: string;
	video_thumbnail_url: string;
	video_url: string;
	video_m3u8_url: any;
	community: TPostCommunity;
	group: TPostGroup;
	_id: string;
};

export type TPostCommunity = {
	uuid: string;
	handle: string;
	name: string;
	dp: any;
	dp_s: any;
	dp_m: any;
	dp_l: any;
};

export type TPostGroup = {
	name: string;
	uuid: string;
};

export type TCommunityItems = {
	community_id: string;
	handle: string;
	slug: string;
	name: string;
	description: string;
	color_code: string;
	text_color_code: string;
	dp: any;
	dp_s: string;
	dp_m: string;
	dp_l: string;
	share_url: string;
	no_of_members: number;
	no_of_loops: number;
	no_of_videos: number;
	no_of_moderator: number;
	created_at: string;
	type: number;
	position: any;
	leader: TCommunityLeader;
	is_ai_generated: boolean;
};

export type TCommunityLeader = {
	member_id: string;
	name: string;
	bio: string;
	nickname: string;
	is_avatar: boolean;
	profile_image: string;
	profile_image_s: string;
	profile_image_m: string;
	profile_image_l: string;
	is_brand_system_user: boolean;
	brand: TCommunityBrand;
};

export type TCommunityBrand = {
	brand_id: number;
	brand_slug: string;
};

export type TVideo = {
	video_id: string;
	cta?: {
		text: string;
		link: string;
		ad_copy: string;
		show_url_meta: boolean;
		hashtags: string;
		pixel_url: string;
	};
};

export type CreativeDetails = {
	_id: string;
	status: number;
	brand_seq_id: number;
	gtm_id: string;
	name: string;
	videos: Video[];
	delay: number;
	disable_profile_redirect: boolean;
	auto_swipe: boolean;
	enable_engagement_tools: boolean;
};

export type Video = {
	cta: CTA;
	config: Config;
	video_id: string;
	_id: string;
};

export type SelectedPost = CreativeItems & {
	cta?: Video['cta'];
};

interface CTA {
	text: string;
	link: string;
	ad_copy: string;
	show_url_meta: boolean;
	hashtags: string;
	pixel_url: string;
}

interface Config {
	size_mode?: string | null;
}

export type VideoPostType = {
	video_id?: string | null;
	cta: {
		pixel_url?: string | null;
		hashtags?: string | null;
		show_url_meta?: boolean | null;
		ad_copy?: string | null;
		link?: string | null;
		text?: string | null;
	};
	config: Config;
	video_url?: string | null;
	video_thumbnail_url?: string | null;
};
export type CustomizeFormValues = {
	adName: string;
	gtmi: string;
	size: string;
	buttonDelay: number;
	redirectToProfile: boolean;
	enableEngagementTools: boolean;
	autoplayVideo: boolean;
};

export type TSelectedPost = {
	video_id: string;
	video_thumbnail_url: string;
	video_url: string;
	checked: boolean;
};

export type PostData = {
	video_id: string;
	video_thumbnail_url: string;
	video_url: string;
	checked?: boolean;
};
