import React, { useEffect, useRef, useState } from 'react';
import { IEmbedDetails } from '@type/common/embed-details-type';
import { useOptionsStore } from '@providers/store';
import { normalizeOctoSettings } from '@common/utils/octoSettingsHelper';
import { COLORS } from '@styles/colors';

// Define Interface
interface IEmbedLayout {
	embedId: string;
	embedStyle: string;
	embedDetails: IEmbedDetails | null;
	activeView: string;
}

// Standard wall and carousel HTML
const html = (id: string, key: string, detail: any, sdkUrl: string) => {
	const height = detail?.customization?.dimensions?.height;
	const width = detail?.customization?.dimensions?.width;
	const customization = { ...detail?.customization };

	// Deleting these values from the shallow copy
	delete customization.communities;
	delete customization.community_ids;
	delete customization.community_loop_ids;

	// Include octo_settings with proper normalization
	const octoSettings = normalizeOctoSettings(detail?.octo_settings);
	const liveCustomizationData = {
		...customization,
		octo_settings: octoSettings,
	};

	return `
<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>Iframe with Single Scroll</title>
	
	<style>
		.iframe-container {
			width: 1080px;
			overflow: auto;
			border: 2px solid #ccc;
			box-sizing: border-box;
			margin: 0 auto;
		}

		.iframe-container iframe {
			width: 1080px;
			border: none;
			display: block;
			zoom: 0.75;
		}
	</style>
</head>
<body>
	<div id="gen-sdk" class="gen-sdk-class" style="width: ${width}px; height: ${height}px; background: #efefef"></div>
	<script src="${sdkUrl}/gen_sdk.min.js"></script>
	<script>
		window.genuin.init({
			live: {
				hide_navbar: 1,
				embed_id: "${id.replace(/"/g, '&quot;')}",
				api_key: '${key}',
				"style": '${detail?.style}',
				"type": '${detail?.type}',
				live_customization_data: ${JSON.stringify(liveCustomizationData, null, 2)}
			}
		});
	</script>
</body>
</html>`;
};

// Define Feed HTML
const feedhtml = (id: string, key: string, detail: any, sdkUrl: string) => {
	const height = detail?.customization?.dimensions?.height;

	const customization = { ...detail?.customization };

	// Deleting these values as not requires
	delete customization.communities;
	delete customization.community_ids;
	delete customization.community_loop_ids;

	// Include octo_settings with proper normalization
	const octoSettings = normalizeOctoSettings(detail?.octo_settings);
	const liveCustomizationData = {
		...customization,
		octo_settings: octoSettings,
	};

	return `
<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8" />
	<meta name="viewport" content="width=device-width, initial-scale=1.0" />
	<title>Genuin sdk demo</title>

	<style>
		.main-wrap {
			display: flex;
			gap: 9px;
			height: ${height}px;
		}
		
		.skeleton {
			background-color: #E7E7E7;
			background-size: 100% 100%;
			background-repeat: no-repeat;
			border: 1px solid var(--BCC-Neutral-Gray-100, ${COLORS.gray100});
			box-shadow: 0px 1px 2px 0px rgba(0, 0, 0, 0.08) inset;
		}
		
		.col {
			display: flex;
			flex-direction: column;
			gap: 12px;
			overflow: hidden;
		}
		
		.col-feed {
			width: auto;
		}
		
		@media screen and (min-width: 1200px) {
			.col-feed {
				width: 30%;
			}
		}
	</style>
</head>
<body>
	<div class="main-wrap">
		<div class="col" style="width: 25%;">
			<div class="skeleton" style="height: 500px;"></div>
			<div class="skeleton" style="height: 250px;"></div>
		</div>
		<div class="col" style="width: 10%;">
			<div class="skeleton" style="height: 203px;"></div>
			<div class="skeleton" style="height: 28px;"></div>
			<div class="skeleton" style="height: 28px;"></div>
			<div class="skeleton" style="height: 225px;"></div>
			<div class="skeleton" style="height: 28px;"></div>
			<div class="skeleton" style="height: 28px;"></div>
			<div class="skeleton" style="height: 140px;"></div>
		</div>
		<div class="col col-feed">
			<div 
				id="gen-sdk" 
				class="gen-sdk-class" 
				style="width: 100%; height: ${height}px; background: #efefef; margin: 0 auto; aspect-ratio: 6 / 9;">
			</div>
		</div>
		<div class="col" style="width: 25%;">
			<div class="skeleton" style="height: 400px;"></div>
			<div class="skeleton" style="height: 28px; margin-top: 30px;"></div>
			<div class="skeleton" style="height: 28px;"></div>
			<div class="skeleton" style="height: 28px; margin-top: 30px;"></div>
			<div class="skeleton" style="height: 28px;"></div>
			<div class="skeleton" style="height: 28px; margin-top: 30px;"></div>
			<div class="skeleton" style="height: 28px;"></div>
		</div>
		<div class="col" style="width: 10%;">
			<div class="skeleton" style="height: 200px;"></div>
			<div class="skeleton" style="height: 200px;"></div>
			<div class="skeleton" style="height: 200px;"></div>
			<div class="skeleton" style="height: 200px;"></div>
		</div>
	</div>
	<script src="${sdkUrl}/gen_sdk.min.js"></script>
	<script>
		// Callback function that can be used to initiate the SDK
		window.genuin.init({
			live: {
				hide_navbar: 1,
				embed_id: "${id.replace(/"/g, '&quot;')}",
				api_key: '${key}',
				"style": '${detail?.style}',
				"type": '${detail?.type}',
				live_customization_data: ${JSON.stringify(liveCustomizationData, null, 2)}
			}
		});
	</script>
</body>
</html>`;
};

const EmbedView: React.FC<IEmbedLayout> = ({ embedId, embedStyle, embedDetails, activeView }) => {
	const [iframeContent, setIframeContent] = useState('');
	const API_KEY = useOptionsStore.getState()?.brand?.api_key || '';
	const iframeRef = useRef<HTMLIFrameElement>(null);
	const SDK_URL = process.env.NEXT_PUBLIC_GEN_SDK ?? '';

	// set id and and api key
	useEffect(() => {
		if (embedStyle === 'feed') {
			setIframeContent(feedhtml(embedId, API_KEY, embedDetails, SDK_URL));
		} else {
			setIframeContent(html(embedId, API_KEY, embedDetails, SDK_URL));
		}
	}, [embedId, API_KEY, embedStyle, embedDetails, SDK_URL]);

	// on change embed style load iframe
	useEffect(() => {
		if (iframeRef.current) {
			if (embedStyle === 'feed') {
				iframeRef.current.srcdoc = feedhtml(embedId, API_KEY, embedDetails, SDK_URL);
			} else {
				iframeRef.current.srcdoc = html(embedId, API_KEY, embedDetails, SDK_URL);
			}
		}
	}, [embedStyle, API_KEY, embedId, embedDetails, SDK_URL]);

	return (
		<iframe
			ref={iframeRef}
			title='Genuin SDK Demo'
			width={activeView === 'mobile' ? '300' : '100%'}
			height={embedDetails?.customization?.dimensions?.height}
			srcDoc={iframeContent}
			style={{
				border: 'none',
				backgroundColor: embedStyle === 'carousel' ? '#E7E7E7' : '',
				margin: activeView === 'mobile' ? '0 auto' : 'auto',
				display: activeView === 'mobile' ? 'block' : 'inherit',
			}}
		/>
	);
};

export default EmbedView;
