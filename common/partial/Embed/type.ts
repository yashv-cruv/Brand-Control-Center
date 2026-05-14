export type SegmentFormValues = {
	showNavigation: boolean;
	headline: string;
	headingTextColor: string;
	subHeadline: string;
	subHeadingTextColor: string;
	checkedHideButton: boolean;
	buttonColor: string;
	buttonText: string;
	buttonTextColor: string;
	buttonURL: string;
	width: number;
	height: number;
	enableFloatingView: boolean;
	enableExpandedView: boolean;
	enablePopUpView: boolean;
	showUsername: boolean;
	showViewCount: boolean;
	enableEngagementTools: boolean;
	showSocialInteractionData: boolean;
	showLinks: boolean;
	linkPosition: string;
	autoplayVideo: boolean;
	feedDisplayPref: string;
	loopVideo: boolean;
	carouselIcon: boolean;
	position: boolean;
	carouselStyle: string;
	showSidePanel: boolean;
	showJoinCommunityButton: boolean;
	showCommunityShareButton: boolean;
	VideoCrop: boolean;
	enableRedirection: boolean;
	repost: boolean;
	spark: boolean;
	comment: boolean;
	share: boolean;
	octo: boolean;
	octoContentOrder: string[];
	community: boolean;
	group: boolean;
	user: boolean;
	feedScrollingBehavior: string;
};

export type ShowFieldSchema = {
	show_navigation: boolean;
	heading_text_color: boolean;
	heading: boolean;
	sub_heading: boolean;
	sub_heading_text_color: boolean;
	button: boolean;
	button_color: boolean;
	button_text_color: boolean;
	embed_size: boolean;
	floating_view: boolean;
	expanded_view: boolean;
	popup_view: boolean;
	show_username: boolean;
	show_view_count: boolean;
	engagement_options: boolean;
	show_links: boolean;
	position_link: boolean;
	autoplay: boolean;
	loop_video: boolean;
	carousel_icon: boolean;
	carousel_style: boolean;
	position: boolean;
	social_interaction: boolean;
	show_side_panel: boolean;
	show_join_community_button: boolean;
	show_community_share_button: boolean;
	enable_redirection: boolean;
	video_crop: boolean;
	feed_scrolling_behavior: boolean;
	// Uncomment and modify as needed:
	// responsive: boolean;
	// add_button: boolean;
	// width_height: boolean;
	// padding: boolean;
	// show_background: boolean;
	// show_heading: boolean;
};

export type TOption = {
	title: string;
	description: string;
	toggle: string;
};

export type TFormValues = {
	show_navigation: boolean;
	responsive: boolean;
	autoplay: boolean;
	width: number | undefined;
	height: number | undefined;
	padding: string | undefined;
	show_heading: boolean;
	heading_text: string;
	carousel_icon: boolean;
};

export type TShowField = {
	[key: string]: boolean;
};
