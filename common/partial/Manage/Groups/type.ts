export type TDate = Date | undefined;

export interface IFetchGroupPayload {
	page_no: number;
	limit: number;
	sort_by: string | null;
	sort_dir: string | null;
	query_string?: string;
	start_date?: string;
	end_date?: string;
	community_ids?: string[];
	owner_ids?: string[];
	brand_ids?: number[];
	group_ids?: string[];
}

export interface IGroupBrand {
	_id: string;
	brand_seq_id: number;
	name: string;
	subdomain: string;
	type: number;
	master_user_uuid: string;
	logo: string;
	nickname: string;
}

export interface IGroupCommunity {
	community_id: string;
	type: number;
	handle: string;
	name: string;
	color_code: string;
	share_string: string;
	slug: string;
	text_color_code: string;
	dp: string;
	dp_s: string;
	dp_m: string;
	dp_l: string;
}

export interface IGroupLeader {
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
	brand: {
		brand_user_logo: number;
		brand_id: number;
		brand_slug: string;
	};
}

export interface IGroup {
	chat_id: string;
	name: string;
	description: string;
	share_url: string;
	no_of_videos: number;
	no_of_members: number;
	no_of_subscribers: number;
	created_at: string;
	is_ai_generated: boolean;
	brand: IGroupBrand;
	community: IGroupCommunity;
	leader: IGroupLeader;
}

export interface IGroupDetails {
	chat_id: string;
	is_welcome_loop: boolean;
	type: number;
	share_url: number;
	settings: {
		discoverable: boolean;
	};
	slug: string;
	is_ai_generated: boolean;
	position: number;
	group: {
		group_id: string;
		group_name: string;
		group_description: string;
		color_code: string;
		text_color_code: string;
		dp: string;
		dp_s: string;
		dp_m: string;
		dp_l: string;
		no_of_views: number;
		no_of_videos: number;
		no_of_members: number;
		no_of_subscribers: number;
		no_of_comments: number;
		no_of_reactions: number;
		created_at: string;
	};
	logged_in_user_status: number;
	owner: {
		member_id: string;
		name: string;
		bio: string;
		username: string;
		phone: string;
		is_avatar: boolean;
		is_brand_system_user: boolean;
		brand: {
			brand_user_logo: number;
			brand_id: number;
			brand_slug: string;
		};
		profile_image: string;
		profile_image_s: string;
		profile_image_m: string;
		profile_image_l: string;
	};
	actions: [
		{
			action_id: number;
			access_type_id: number;
		},
		{
			action_id: number;
			access_type_id: number;
		},
	];
	community: {
		community_id: string;
		slug: string;
		handle: string;
		name: string;
		description: string;
		color_code: string;
		text_color_code: string;
		dp: string;
		dp_s: string;
		dp_m: string;
		dp_l: string;
		share_url: string;
		type: number;
		pinned_groups_count: number;
	};
}

export interface IGroupStats {
	posts: number;
	members: number;
	subscribers: number;
}

export interface IGroupPost {
	no_of_views: number;
	no_of_comments: number;
	no_of_sparks: number;
	no_of_reposts: number;
	no_of_shares: number;
	slug: string;
	is_pinned: boolean;
	brand: {
		_id: string;
		brand_seq_id: number;
		name: string;
		subdomain: string;
		type: number;
		master_user_uuid: string;
		logo: string;
		nickname: string;
	};
	share_url: string;
	meta_data: {
		size: string;
		duration: string;
		media_type: string;
		resolution: string;
		aspect_ratio: string;
		video_source: string;
		contains_external_videos: boolean;
	};
	thumbnail_url: string;
	thumbnail_url_s: string;
	thumbnail_url_l: string;
	post_id: string;
	created_at: string;
	description_text: string;
	description_data: string;
	community_slug: string;
	loop_slug: string;
	owner: {
		member_id: string;
		name: string;
		bio: string;
		nickname: string;
		is_avatar: boolean;
		profile_image: string;
		is_brand_system_user: boolean;
		share_url: string;
	};
	category: string;
	category_id: string;
	topic: string;
	topic_id: string;
}

export interface IGroupMember {
	is_active_user: boolean;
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
	share_url: string;
}

export interface IGroupSubscriber {
	is_active_user: boolean;
	member_id: string;
	name: string;
	bio: string;
	nickname: string;
	is_avatar: boolean;
	profile_image: string;
	is_brand_system_user: boolean;
	share_url: string;
}
