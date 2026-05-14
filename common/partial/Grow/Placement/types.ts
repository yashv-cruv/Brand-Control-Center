// Base types
export type PlacementType = 'dynamic' | 'carousel' | 'feed' | 'grid';
export type EnvironmentType = 'web' | 'app';

export interface Dimensions {
	width: number;
	height: number;
	auto_fit_height: boolean;
}

export type ShowFieldSchema = {
	// Configure View
	configure_view: {
		heading_text_color: boolean;
		sub_heading_text_color: boolean;
		placement_size: boolean;
		grid_layout: boolean;
		show_username: boolean;
		show_video_duration: boolean;
		social_interaction: boolean;
		show_links: boolean;
		autoplay: boolean;
	};
	// Expand View
	expand_view: {
		engagement_options: boolean;
		is_enable_redirection: boolean;
		enable_report: boolean;
		show_links: boolean;
	};
};

export interface GridLayout {
	row: number; // 1, 2, 3
	column: number; // 1, 2, 3
	auto_adjust: boolean;
}

export interface CtaButton {
	text: string | null;
	url: string | null;
	color: string | null;
	text_color: string | null;
}

export interface MediaPlay {
	enable_autoplay: boolean;
	enable_loop_video?: boolean;
	auto_advance_playback?: number; // 0, 3, 5, 7
}

export type Overlay = {
	section_details?: {
		title: boolean;
		sub_title: boolean;
		cover: boolean;
		thumbnail: boolean;
	};
	video_details?: {
		post_date: boolean;
		video_duration: boolean;
		post_description: boolean;
	};
	no_of_clips?: boolean;
	social_interaction_counts?: {
		views: boolean;
		reactions: boolean;
		comments: boolean;
	};
	linkouts?: 'landscape' | 'portrait' | null;
};

// Configure View Schema
export interface ConfigureViewFormData {
	show_style_details: boolean;
	heading_text_color: string;
	sub_heading_text_color: string;
	cta_button?: CtaButton;
	dimensions: Dimensions;
	video_crop: boolean;
	grid_layout: GridLayout;
	enable_style_fallback: boolean;
	show_username: boolean;
	show_video_duration: boolean;
	show_social_interaction_data: boolean;
	social_metrics?: 'views' | 'reactions' | 'comments' | 'shares';
	media_play: MediaPlay;
	links: { is_show_links: boolean; position: 'Overlay' | 'Outside' };
	overlay_on_top: Overlay | {};
	overlay_on_bottom: Overlay | {};
	outside_on_bottom: Overlay | {};
}

// Expand View Schema (already defined - keeping it)
export interface EnableEngagementTools {
	repost: boolean;
	spark: boolean;
	comment: boolean;
	share: boolean;
	octo: boolean;
}

export interface RedirectionTools {
	community: boolean;
	group: boolean;
	user: boolean;
}

export interface ReportOptions {
	inappropriate_content: boolean;
	non_professional_content: boolean;
	spam: boolean;
	threatening_violent: boolean;
	other: boolean;
}

export interface OctoSettings {
	content_order: string[];
}

export interface ExpandViewFormData {
	is_enable_engagement_tools: boolean;
	enable_engagement_tools: EnableEngagementTools;
	is_enable_redirection: boolean;
	enable_redirection_tools: RedirectionTools;
	enable_report: boolean;
	report_options: ReportOptions;
	enable_linkout: boolean;
}

// Implementation Guide Schema
export interface ImplementationGuideFormData {
	show_style_id: boolean;
	show_location: boolean;
	show_place: boolean;
	show_time: boolean;
	show_user_segmentation: boolean;
	show_pdp_url: boolean;
	show_custom_context: boolean;
	show_brand_id: boolean;
	show_community_group_id: boolean;
	show_user_interests: boolean;
	show_posted_by_user: boolean;
	show_previous_page_context: boolean;
	// Context gathering toggles
	is_on_page_context_fetch?: boolean;
	is_real_time_context_fetch?: boolean;
	// Macro configurations
	show_style_title?: boolean;
	show_style_sub_title?: boolean;
	show_section_title?: boolean;
	show_section_sub_title?: boolean;
	show_section_cover?: boolean;
	show_section_thumbnail?: boolean;
}

// Environment Configuration
export interface EnvironmentConfigFormData {
	configure_view: ConfigureViewFormData;
	expand_view: ExpandViewFormData;
	implementation_guide: ImplementationGuideFormData;
}

// Main Placement Form Data
export interface PlacementFormData {
	name: string;
	feed_type: string;
	type: PlacementType;
	is_live: boolean;
	// Environment-specific configurations
	environments: {
		web: EnvironmentConfigFormData;
		app: EnvironmentConfigFormData;
	};
	// Current active environment for UI - can be 'global' or an object with type and environment
	activeEnvironment?: EnvironmentType | 'global';
	// New hierarchical environment selection
	environmentSelection?: {
		environment_type: 'global' | 'specific';
		environment?: EnvironmentType;
	};
	// Octo settings at root level (global to placement)
	octo_settings?: OctoSettings;
}

// API Response interface for placement data
export interface PlacementAPIResponse {
	name?: string;
	feed_type?: string;
	type?: PlacementType;
	is_live?: boolean;
	environments?: {
		web?: Partial<EnvironmentConfigFormData>;
		app?: Partial<EnvironmentConfigFormData>;
	};
	activeEnvironment?: EnvironmentType | 'global';
	// API can return environment_type directly
	environment_type?: 'global' | 'specific';
	environment?: EnvironmentType;
	// Or it can return environmentSelection object
	environmentSelection?: {
		environment_type: 'global' | 'specific';
		environment?: EnvironmentType;
	};
	// Additional API fields
	is_used_in_preset?: boolean;
	community_ids?: string[];
	placement_brand_ids?: string[];
	community_loop_ids?: string[];
	styles?: TStyleState[];
	placement_brands?: {
		_id: string;
		brand_seq_id: number;
		name: string;
		dp: string;
	}[];
	communities?: TCommunity[];
	community_loops?: {
		community: TCommunity;
		loop_id: string;
		loop_name: string;
	}[];
	octo_settings?: OctoSettings;
}

// Default values matching the backend model defaults
export const defaultConfigureView: ConfigureViewFormData = {
	show_style_details: true,
	heading_text_color: '#000000',
	sub_heading_text_color: '',
	dimensions: {
		width: 300,
		height: 600,
		auto_fit_height: false,
	},
	video_crop: true,
	grid_layout: {
		row: 2,
		column: 2,
		auto_adjust: false,
	},
	enable_style_fallback: false,
	show_username: false,
	show_video_duration: false,
	show_social_interaction_data: false,
	social_metrics: 'views',
	links: { is_show_links: true, position: 'Overlay' },
	media_play: {
		enable_autoplay: true,
		enable_loop_video: false,
		auto_advance_playback: 0,
	},
	overlay_on_top: {
		section_details: {
			title: true,
			sub_title: true,
			thumbnail: true,
			cover: true,
		},
	},
	overlay_on_bottom: {
		linkouts: 'landscape',
	},
	outside_on_bottom: {},
};

export const defaultExpandView: ExpandViewFormData = {
	is_enable_engagement_tools: true,
	enable_engagement_tools: {
		repost: true,
		spark: true,
		comment: true,
		share: true,
		octo: true,
	},
	is_enable_redirection: true,
	enable_redirection_tools: {
		community: true,
		group: true,
		user: true,
	},
	enable_report: true,
	report_options: {
		inappropriate_content: true,
		non_professional_content: true,
		spam: true,
		threatening_violent: true,
		other: true,
	},
	enable_linkout: true,
};

export const defaultImplementationGuide: ImplementationGuideFormData = {
	show_style_id: true,
	show_location: true,
	show_place: true,
	show_time: true,
	show_user_segmentation: true,
	show_pdp_url: true,
	show_custom_context: true,
	show_brand_id: true,
	show_community_group_id: true,
	show_user_interests: true,
	show_posted_by_user: true,
	is_on_page_context_fetch: true,
	is_real_time_context_fetch: true,
	show_previous_page_context: true,
	// Macro defaults
	show_style_title: true,
	show_style_sub_title: true,
	show_section_title: true,
	show_section_sub_title: true,
	show_section_cover: true,
	show_section_thumbnail: true,
};

export const defaultEnvironmentConfig: EnvironmentConfigFormData = {
	configure_view: defaultConfigureView,
	expand_view: defaultExpandView,
	implementation_guide: defaultImplementationGuide,
};

export type TConsumerData = {
	_id: string;
	title: string;
};

export const defaultPlacementForm: PlacementFormData = {
	name: '',
	feed_type: 'brand',
	type: 'grid',
	is_live: false,
	environments: {
		web: defaultEnvironmentConfig,
		app: defaultEnvironmentConfig,
	},
	activeEnvironment: 'web',
	environmentSelection: {
		environment_type: 'global',
		environment: 'web',
	},
	octo_settings: {
		content_order: ['agent_text'],
	},
};

// Legacy support - keeping for backward compatibility
export const defaultPlacementConfig = defaultExpandView;

// Helper types
export type TPlacementCustomisation = {
	eType: PlacementType;
};

// For styles list in placement data
export type TStyleState = {
	_id: string;
	title: string;
	sub_title: string;
	sections: { _id: string; title: string; description: string; position: number }[];
};

export type TCommunity = {
	uuid: string;
	name: string;
	dp: string;
	dp_m: string;
};

export type PlacementData = {
	community_ids: [];
	placement_brand_ids: [];
	community_loop_ids: [];
	styles: TStyleState[];
	placement_brands?: {
		_id: string;
		brand_seq_id: number;
		name: string;
		dp: string;
	}[];
	// When some of community is selected and recevied from API response
	communities?: TCommunity[];
	community_loops?: {
		community: TCommunity;
		loop_id: string;
		loop_name: string;
	};
};

// Extended placement details for preview components that need both form data and API data
export interface PlacementDetailsWithData extends PlacementFormData {
	_id?: string;
	styles?: TStyleState[];
	communities?: TCommunity[];
	community_loops?: {
		community: TCommunity;
		loop_id: string;
		loop_name: string;
	};
	placement_brands?: {
		_id: string;
		brand_seq_id: number;
		name: string;
		dp: string;
	}[];
	placement_brand_ids?: string[];
	community_ids?: string[];
	community_loop_ids?: string[];
	octo_settings?: OctoSettings;
}
