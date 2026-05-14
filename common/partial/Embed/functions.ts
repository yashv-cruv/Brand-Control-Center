import { ShowFieldSchema } from './type';

type TEmbedCustomisation = {
	activeTab: string;
	eType: string;
	eStyle: string;
};

export const embedTypes = [
	{ label: 'Brand Feed', value: 'brand_feed' },
	{ label: 'Community Feed', value: 'community_feed' },
	{ label: 'Group Feed', value: 'loop_feed' },
];

export const embedStyles = [
	{ label: 'Standard Wall', value: 'standard_wall' },
	{ label: 'Feed', value: 'feed' },
	{ label: 'Carousel', value: 'carousel' },
];

export const embedPadding = [
	{ label: '8 px', value: '8px' },
	{ label: '16 px', value: '16px' },
	{ label: '24 px', value: '24px' },
	{ label: '32 px', value: '32px' },
];

export type EmbedStyle = 'standard_wall' | 'carousel' | 'feed';

export interface Dimensions {
	width: number;
	height: number;
}

export const getDimensions = (embedStyle: EmbedStyle): Dimensions => {
	const dimensionsMap: Record<EmbedStyle, Dimensions> = {
		standard_wall: { width: 1080, height: 800 },
		carousel: { width: 800, height: 600 },
		feed: { width: 300, height: 600 },
	};

	// Return the dimensions for the specified embedStyle, or a default
	return dimensionsMap[embedStyle] || { width: 1080, height: 800 };
};

const generateSchema = (overrides: Partial<ShowFieldSchema> = {}): ShowFieldSchema => ({
	show_navigation: false,
	heading_text_color: false,
	heading: false,
	sub_heading: false,
	sub_heading_text_color: false,
	button: false,
	button_color: false,
	button_text_color: false,
	embed_size: true,
	floating_view: false,
	expanded_view: false,
	popup_view: false,
	show_username: false,
	show_view_count: false,
	engagement_options: false,
	show_links: false,
	position_link: false,
	autoplay: false,
	loop_video: false,
	carousel_icon: false,
	carousel_style: false,
	position: false,
	social_interaction: false,
	show_side_panel: false,
	show_join_community_button: false,
	show_community_share_button: false,
	enable_redirection: false,
	video_crop: true,
	feed_scrolling_behavior: false,
	...overrides,
});

const FeedConstants = {
	heading: true,
	heading_text_color: true,
	sub_heading: true,
	sub_heading_text_color: true,
	button: true,
	button_color: true,
	button_text_color: true,
	floating_view: true,
	popup_view: true,
	show_username: true,
	show_view_count: true,
	engagement_options: true,
	social_interaction: true,
	show_links: true,
	position_link: true,
	autoplay: true,
	loop_video: true,
	enable_redirection: true,
	feed_scrolling_behavior: true,
};

const CarouselConstants = {
	heading: true,
	heading_text_color: true,
	sub_heading: true,
	sub_heading_text_color: true,
	button: true,
	button_color: true,
	button_text_color: true,
	floating_view: true,
	popup_view: true,
	show_username: true,
	show_view_count: true,
	engagement_options: true,
	social_interaction: true,
	show_links: true,
	position_link: true,
	autoplay: true,
	loop_video: true,
	carousel_icon: true,
	carousel_style: true,
	enable_redirection: true,
};
const StandardWallConstants = {
	show_navigation: true,
	engagement_options: true,
	show_links: true,
	loop_video: true,
	show_side_panel: true,
	show_join_community_button: true,
	show_community_share_button: true,
	enable_redirection: true,
};

const customisationMap: Record<string, Record<string, ShowFieldSchema>> = {
	brand_feed: {
		standard_wall: generateSchema({
			...StandardWallConstants,
		}),
		feed: generateSchema({
			...FeedConstants,
		}),
		carousel: generateSchema({
			...CarouselConstants,
		}),
		list: generateSchema({
			heading: true,
			sub_heading: true,
			button: true,
		}),
	},
	community_feed: {
		standard_wall: generateSchema({
			...StandardWallConstants,
		}),
		feed: generateSchema({
			...FeedConstants,
		}),
		carousel: generateSchema({
			...CarouselConstants,
		}),
		list: generateSchema({
			heading: true,
			sub_heading: true,
			button: true,
		}),
	},
	community_page: {
		standard_wall: generateSchema({
			engagement_options: true,
		}),
	},
	loop_feed: {
		standard_wall: generateSchema({
			...StandardWallConstants,
			show_navigation: false,
		}),
		feed: generateSchema({
			...FeedConstants,
		}),
		carousel: generateSchema({
			...CarouselConstants,
		}),
		list: generateSchema({
			heading: true,
			sub_heading: true,
			button: true,
		}),
	},
	loop_page: {
		standard_wall: generateSchema({
			engagement_options: true,
		}),
	},
	post: {
		standard_wall: generateSchema({
			...StandardWallConstants,
		}),
		feed: generateSchema({
			...FeedConstants,
		}),
		carousel: generateSchema({
			...CarouselConstants,
		}),
		list: generateSchema({
			heading: true,
			sub_heading: true,
			button: true,
		}),
	},
};

export const embedCustomisation = ({
	eType,
	eStyle,
	activeTab,
}: TEmbedCustomisation): ShowFieldSchema => {
	let schema = customisationMap[eType]?.[eStyle] || generateSchema();

	const isEmbedView = activeTab === 'Embed View';
	const isPopUpView = activeTab === 'Expand View';

	const defaultValues =
		eStyle === 'feed' || eStyle === 'carousel'
			? {
					heading: isEmbedView,
					heading_text_color: isEmbedView,
					sub_heading: isEmbedView,
					sub_heading_text_color: isEmbedView,
					button: isEmbedView,
					button_color: isEmbedView,
					button_text_color: isEmbedView,
					embed_size: isEmbedView,
					floating_view: isEmbedView,
					popup_view: isPopUpView,
					expanded_view: isPopUpView,
					show_username: isEmbedView,
					show_view_count: isEmbedView,
					engagement_options: isPopUpView,
					enable_redirection: isPopUpView,
					social_interaction: isEmbedView,
					position_link: isEmbedView,
					autoplay: isEmbedView,
					loop_video: isEmbedView,
					carousel_style: isEmbedView,
			  }
			: {};

	schema = generateSchema({
		...schema,
		...defaultValues,
	});

	return schema;
};
