import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useOptionsStore } from '@providers/store';
import useDebounce from '@hooks/useDebounce';
import { normalizeOctoSettings } from '@common/utils/octoSettingsHelper';
import { PlacementDetailsWithData } from '../types';

// Define Interface
interface IPlacementLayout {
	placementId: string;
	placementDetails: PlacementDetailsWithData;
	activeView: string | null;
	styletype: 'with_section' | 'without_section';
}

// Helper function to transform placement details to API structure
const transformToAPIStructure = (details: PlacementDetailsWithData): any => {
	const transformEnvironment = (env: any) => {
		const {
			overlay_on_top: overlayOnTop,
			overlay_on_bottom: overlayOnBottom,
			outside_on_bottom: outsideOnBottom,
			...restConfigureView
		} = env.configure_view;

		// Initialize all possible elements as null
		let sectionDetails: any = null;
		let videoDetails: any = null;
		let socialInteractionCounts: any = null;

		// Process overlayOnTop - can contain: sectionDetails, videoDetails, or None
		if (
			overlayOnTop &&
			typeof overlayOnTop === 'object' &&
			Object.keys(overlayOnTop).length > 0
		) {
			const overlayTop = overlayOnTop as any;

			// Check for section_details in overlayOnTop
			if (overlayTop.section_details) {
				sectionDetails = {
					title: overlayTop.section_details.title || false,
					sub_title: overlayTop.section_details.sub_title || false,
					cover: overlayTop.section_details.cover || false,
					thumbnail: overlayTop.section_details.thumbnail || false,
					no_of_clips: overlayTop.section_details.no_of_clips || false,
					position: 'overlay_on_top',
				};
			}

			// Check for video_details in overlayOnTop
			if (overlayTop.video_details || overlayTop.linkouts) {
				videoDetails = {
					orientation: overlayTop.linkouts || 'landscape',
					position: 'overlay_on_top',
					post_date: overlayTop.video_details?.post_date || false,
					video_duration: overlayTop.video_details?.video_duration || false,
					post_description: overlayTop.video_details?.post_description || false,
					show_linkouts: !!overlayTop.linkouts,
				};
			}
		}

		// Process overlayOnBottom - can contain: sectionDetails, videoDetails, linkouts, social interaction, or None
		if (
			overlayOnBottom &&
			typeof overlayOnBottom === 'object' &&
			Object.keys(overlayOnBottom).length > 0
		) {
			const overlayBottom = overlayOnBottom as any;

			// Check for section_details in overlayOnBottom (only if not already set)
			if (overlayBottom.section_details && !sectionDetails) {
				sectionDetails = {
					title: overlayBottom.section_details.title || false,
					sub_title: overlayBottom.section_details.sub_title || false,
					cover: overlayBottom.section_details.cover || false,
					thumbnail: overlayBottom.section_details.thumbnail || false,
					no_of_clips: overlayBottom.section_details.no_of_clips || false,
					position: 'overlay_on_bottom',
				};
			}

			// Check for video_details/linkouts in overlayOnBottom (only if not already set)
			if ((overlayBottom.video_details || overlayBottom.linkouts) && !videoDetails) {
				videoDetails = {
					orientation: overlayBottom.linkouts || 'landscape',
					position: 'overlay_on_bottom',
					post_date: overlayBottom.video_details?.post_date || false,
					video_duration: overlayBottom.video_details?.video_duration || false,
					post_description: overlayBottom.video_details?.post_description || false,
					show_linkouts: !!overlayBottom.linkouts,
				};
			}

			// Check for social interaction counts in overlayOnBottom (only if not already set)
			if (overlayBottom.social_interaction_counts && !socialInteractionCounts) {
				socialInteractionCounts = {
					views: overlayBottom.social_interaction_counts.views || false,
					reactions: overlayBottom.social_interaction_counts.reactions || false,
					comments: overlayBottom.social_interaction_counts.comments || false,
					position: 'overlay_on_bottom',
				};
			}
		}

		// Process outsideOnBottom - can contain: social interaction or None
		if (
			outsideOnBottom &&
			typeof outsideOnBottom === 'object' &&
			Object.keys(outsideOnBottom).length > 0
		) {
			const outsideBottom = outsideOnBottom as any;

			// Check for social interaction counts in outsideOnBottom (only if not already set)
			if (outsideBottom.social_interaction_counts && !socialInteractionCounts) {
				socialInteractionCounts = {
					views: outsideBottom.social_interaction_counts.views || false,
					reactions: outsideBottom.social_interaction_counts.reactions || false,
					comments: outsideBottom.social_interaction_counts.comments || false,
					position: 'outside_on_bottom',
				};
			}
		}

		// Set defaults for required fields if they are still null
		if (!sectionDetails) {
			sectionDetails = {
				title: false,
				sub_title: false,
				cover: false,
				thumbnail: false,
				no_of_clips: false,
				position: 'overlay_on_top', // default position
			};
		}

		if (!videoDetails) {
			videoDetails = {
				orientation: 'landscape',
				position: 'overlay_on_bottom', // default position
				post_date: false,
				video_duration: false,
				post_description: false,
				show_linkouts: false,
			};
		}

		// Transform configure_view to match API structure
		const transformedConfigureView: any = {
			...restConfigureView,
			section_details: sectionDetails,
			video_details: videoDetails,
			...(socialInteractionCounts && { social_interaction_counts: socialInteractionCounts }),
			// Remove old overlay fields that are not in API structure
			carousel_style: 'default',
			is_carousel_icon: false,
			is_expanded_view: false,
			is_floating_view: false,
			is_navigation_control_enabled: true,
			is_show_metrics: true,
			is_show_social_interaction_data:
				restConfigureView.show_social_interaction_data || false,
			is_show_username: restConfigureView.show_username || false,
			is_show_video_thumbnail: true,
			is_show_view_count: true,
			scroll_behavior: 'free_scroll',
			show_community_share_button: true,
			show_join_community_button: true,
			show_navigation: true,
			aspect_ratio: '9:16',
		};

		// Transform expand_view engagement tools
		const transformedExpandView: any = {
			...env.expand_view,
			enable_engagement_tools: {
				comment: env.expand_view.enable_engagement_tools?.comment || false,
				repost: env.expand_view.enable_engagement_tools?.repost || false,
				share: env.expand_view.enable_engagement_tools?.share || false,
				spark: env.expand_view.enable_engagement_tools?.spark || false,
				octo: env.expand_view.enable_engagement_tools?.octo || false,
			},
			orientation: 'portrait',
		};

		return {
			configure_view: transformedConfigureView,
			expand_view: transformedExpandView,
			implementation_guide: env.implementation_guide,
		};
	};

	// Transform both web and app environments
	const transformedData = {
		...details,
		environments: {
			web: transformEnvironment(details.environments.web),
			app: transformEnvironment(details.environments.app),
		},
		// Include octo_settings with proper normalization to ensure agent_text is always present
		octo_settings: normalizeOctoSettings(details.octo_settings),
	};

	return transformedData;
};

// Standard wall and carousel HTML
const html = (
	id: string,
	key: string,
	detail: PlacementDetailsWithData,
	sdkUrl: string,
	styleId: string,
) => {
	const { height, width } = detail.environments.web.configure_view.dimensions;

	// Transform the data to API structure before passing to SDK
	const transformedDetail = transformToAPIStructure(detail);

	return `
<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>Iframe with Single Scroll</title>
	<style>
		body {
			margin: 0;
			padding: 0;
			overflow-y: auto;
			overflow-x: hidden;
		}
		
		.placement-container {
			width: ${width}px;
			height: ${height}px;
			background: #efefef;
			margin: 0 auto;
			box-sizing: border-box;
		}
		
		#gen-sdk {
			width: ${width}px;
			height: ${height}px;
			background: #efefef;
		}

		/* Custom scrollbar styling for body */
		body::-webkit-scrollbar {
			width: 8px;
		}

		body::-webkit-scrollbar-track {
			background: #f1f1f1;
		}

		body::-webkit-scrollbar-thumb {
			background: #c1c1c1;
			border-radius: 4px;
		}

		body::-webkit-scrollbar-thumb:hover {
			background: #a8a8a8;
		}
	</style>
</head>
<body>
	<div class="placement-container">
		<div id="gen-sdk" class="gen-sdk-class"></div>
	</div>
	<script src="${sdkUrl}/gen_sdk.min.js"></script>
	<script>
		window.genuin.init({
			live: {
				placement_id: '${detail._id}',
				style_id: '${styleId}',
				api_key: '${key}',
				live_customization_data: ${JSON.stringify(transformedDetail, null, 2)},
				contextual_params: {
					brand_ids: ${JSON.stringify(
						Array.isArray(detail.placement_brand_ids) ? detail.placement_brand_ids : [],
					)}
				}
			}
		});
	</script>
</body>
</html>`;
};

const PlacementView: React.FC<IPlacementLayout> = ({
	placementId,
	placementDetails,
	activeView,
	styletype,
}) => {
	const [iframeContent, setIframeContent] = useState('');
	const API_KEY = useOptionsStore.getState()?.brand?.api_key || '';
	const iframeRef = useRef<HTMLIFrameElement>(null);
	const SDK_URL = process.env.NEXT_PUBLIC_PLACEMENT_SDK ?? '';

	// Debounced placement details to prevent excessive iframe reloads
	const [debouncedPlacementDetails, setDebouncedPlacementDetails] =
		useState<PlacementDetailsWithData>(placementDetails);

	const serializedRef = useRef<string>(JSON.stringify(placementDetails));

	// Debounce function for updating placement details used in iframe
	const debouncedUpdatePlacementDetails = useDebounce((details: PlacementDetailsWithData) => {
		const serialized = JSON.stringify(details);
		if (serialized !== serializedRef.current) {
			serializedRef.current = serialized;
			setDebouncedPlacementDetails(details);
		}
	}, 500); // 500ms delay

	// Update debounced placement details when placementDetails change
	useEffect(() => {
		debouncedUpdatePlacementDetails(placementDetails);
	}, [placementDetails, debouncedUpdatePlacementDetails]);

	// Function to derive style_id based on styletype
	const deriveStyleId = useCallback(() => {
		const styles = debouncedPlacementDetails.styles || [];
		if (styles.length === 0) {
			// Fallback to default if no styles available
			return '';
		}

		if (styletype === 'with_section') {
			// Find style with maximum sections
			const styleWithMaxSections = styles.reduce((prev, current) => {
				return (current.sections?.length || 0) > (prev.sections?.length || 0)
					? current
					: prev;
			});
			return styleWithMaxSections._id;
		}

		if (styletype === 'without_section') {
			// Find style with no sections
			const styleWithoutSections = styles.find(
				(style) => !style.sections || style.sections.length === 0,
			);
			return styleWithoutSections?._id || styles[0]?._id || '';
		}

		// Default fallback
		return styles[0]?._id || '';
	}, [debouncedPlacementDetails.styles, styletype]);

	// set id and and api key
	useEffect(() => {
		const styleId = deriveStyleId();
		if (debouncedPlacementDetails.type === 'feed') {
			setIframeContent(
				html(placementId, API_KEY, debouncedPlacementDetails, SDK_URL, styleId),
			);
		} else {
			setIframeContent(
				html(placementId, API_KEY, debouncedPlacementDetails, SDK_URL, styleId),
			);
		}
	}, [placementId, API_KEY, debouncedPlacementDetails, SDK_URL, styletype, deriveStyleId]);

	// on change embed style load iframe
	useEffect(() => {
		const styleId = deriveStyleId();
		if (iframeRef.current) {
			iframeRef.current.srcdoc = html(
				placementId,
				API_KEY,
				debouncedPlacementDetails,
				SDK_URL,
				styleId,
			);
		}
	}, [API_KEY, placementId, debouncedPlacementDetails, SDK_URL, styletype, deriveStyleId]);
	// Calculate a fixed maximum height for the iframe
	const maxIframeHeight = Math.min(
		debouncedPlacementDetails?.environments.web.configure_view.dimensions.height || 600,
		600,
	);

	return (
		<iframe
			ref={iframeRef}
			title='Genuin SDK Demo'
			width='100%'
			height={maxIframeHeight}
			srcDoc={iframeContent}
			style={{
				border: 'none',
				backgroundColor: '#E7E7E7',
				margin: activeView === 'mobile' ? '0 auto' : 'auto',
				display: activeView === 'mobile' ? 'block' : 'inherit',
				overflow: 'auto', // This ensures the iframe itself can scroll
			}}
		/>
	);
};

export default PlacementView;
