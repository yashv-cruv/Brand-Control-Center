export interface IEmbedDetails {
	_id: string;
	name: string;
	style: string;
	type: string;
	brand_id: number;
	__v: number;
	customization: Customization;
	is_live: boolean;
	octo_settings?: {
		content_order: string[];
	};
}

export interface Customization {
	dimensions: Dimensions;
	cta_button: CtaButton;
	links: Links;
	autoplay: boolean;
	heading: string;
	sub_heading: string;
	is_floating_view: boolean;
	is_expanded_view: boolean;
	is_show_username: boolean;
	is_show_view_count: boolean;
	is_enable_engagement_tools: boolean;
	is_loop_video: boolean;
	is_show_social_interaction_data: boolean;
	communities: any[];
	community_ids: any[];
	community_loop_ids: CommunityLoopId[];
	community_loops: CommunityLoop[];
}

export interface Dimensions {
	width: number;
	height: number;
}

export interface CtaButton {
	text: string;
	url: string;
}

export interface Heading {
	is_shown: boolean;
	text: string;
}

export interface Links {
	is_show_links: boolean;
	position: string;
}

export interface CommunityLoopId {
	loop_id: string;
	community_id: string;
}

export interface CommunityLoop {
	community_name: string;
	community_id: string;
	loop_name: string;
	loop_id: string;
}
