import { TPaginationConfig } from '@type/common/pagination-config-type';

export type TPagination = Omit<TPaginationConfig, 'startDate' | 'endDate' | 'filters'>;

type Comment = {
	id: string;
	comment_text: string;
	comment: string[];
	created_at: string;
	no_of_sparks: number;
	type: number;
	video_url_m3u8: string | null;
	url: string | null;
	thumbnail: string | null;
	metadata: any | null;
};

type Brand = {
	brand_id: number;
	brand_slug: string;
};

type CommentOwner = {
	id: string;
	name: string;
	nickname: string;
	is_avatar: boolean;
	profile_image: string;
	profile_image_s: string;
	is_brand_system_user: boolean;
	brand: Brand;
};

type ConversationVideo = {
	id: string;
	description_text: string | null;
	description_data: any | null;
	created_at: string;
	thumbnail_url: string;
	thumbnail_url_s: string;
	thumbnail_url_l: string;
};

type Group = {
	id: string;
	name: string;
	description: string;
};

type Community = {
	community_id: string;
	name: string;
	handle: string;
	color_code: string;
	text_color_code: string;
	dp: string | null;
	dp_s: string | null;
	dp_m: string | null;
	dp_l: string | null;
};

type TBrand = {
	brand_seq_id: number;
	logo: string;
	master_user_uuid: string;
	name: string;
	nickname: string;
	_id: string;
	subdomain: string;
};

export type CommentData = {
	brand: TBrand;
	comment: Comment;
	comment_owner: CommentOwner;
	conversation_video: ConversationVideo;
	group: Group;
	community: Community;
};
