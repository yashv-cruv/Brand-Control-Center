/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable no-nested-ternary */
import React, { FC, useState } from 'react';
import PropTypes from 'prop-types';
import CopyToClipboard from '@components/CopyToClipboard';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import Button from '@components/bootstrap/Button';
import Image from 'next/image';
import { TABS_SDK } from '@common/data/onBoardSteps';
import { useOptionsStore } from '@providers/store';
import { PlacementDetailsWithData } from './types';

interface IPlacementCode {
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	placementId: string;
	placementDetails?: PlacementDetailsWithData | null;
	placementStyleId: string;
}
const PlacementCode: FC<IPlacementCode> = ({
	isOpen,
	setIsOpen,
	placementId,
	placementDetails,
	placementStyleId,
}) => {
	const [activeTab, setActiveTab] = useState<string>('TAB_1');
	const API_KEY = useOptionsStore.getState()?.brand?.api_key;

	// Helper function to get environment config based on platform
	const getEnvironmentConfig = (platform: 'web' | 'app') => {
		return placementDetails?.environments?.[platform];
	};

	// Get dimensions based on platform
	const webConfig = getEnvironmentConfig('web');
	const appConfig = getEnvironmentConfig('app');

	const height = webConfig?.configure_view?.dimensions?.height;
	const width = webConfig?.configure_view?.dimensions?.width;
	const SDK_URL = process.env.NEXT_PUBLIC_PLACEMENT_SDK;
	// Helper function to generate contextual parameters for Web platforms
	const generateWebContextualParams = (implementationGuide: any) => {
		const params: string[] = [];

		if (implementationGuide?.show_custom_context) {
			params.push(`					page_context: "<PAGE_CONTEXT>"`);
			params.push(`					user_context: "<CONTEXT>"`);
		}

		if (implementationGuide?.show_previous_page_context) {
			params.push(`					previous_page_context: "<PREVIOUS_PAGE_CONTEXT>"`);
		}

		if (implementationGuide?.show_location) {
			params.push(`					geo: {
						lat: XX.XXX,
						long: XX.XXX,
						radius_limit: <RADIUS_LIMIT>
					}`);
		}
		if (implementationGuide?.show_place) {
			params.push(`					place: {
						country: "<COUNTRY_CODE>",
						state: "<STATE>",
						city: "<CITY>",
						zipcode: <ZIP>
					}`);
		}
		if (implementationGuide?.show_time) {
			params.push(`\t\t\t\t\ttime: <timestamp>`);
		}
		if (implementationGuide?.show_user_segmentation) {
			params.push(`					user_segments: {
						age: <AGE>,
						min_age: <MIN_AGE>,
						max_age: <MAX_AGE>,
						segment: "<SEGMENT>",
						gender: "M/F/O",
						race: "<RACE>"
					}`);
		}
		if (implementationGuide?.show_pdp_url) {
			params.push(`					url: "https://url/"`);
		}
		if (implementationGuide?.show_brand_id) {
			params.push(`					brands_ids: [brandId1, brandId2]`);
		}
		if (implementationGuide?.show_user_interests) {
			params.push(`					user_interests: [""]`);
		}
		if (implementationGuide?.show_posted_by_user) {
			params.push(`					posted_by_user_ids: ["user_id1", "user_id2"]`);
		}
		if (implementationGuide?.show_community_group_id) {
			params.push(`					community_ids: ["comm_id1", "comm_id2"]`);
			params.push(`					loop_ids: ["loop_id1", "loop_id2"]`);
		}

		return params.join(',\n');
	};

	// Helper function to generate contextual parameters for iOS
	const generateIOSContextualParams = (implementationGuide: any) => {
		const params: string[] = [];

		if (implementationGuide?.show_custom_context) {
			params.push(`"page_context":"<PAGE_CONTEXT>"`);
			params.push(`"user_context":"<CONTEXT>"`);
		}
		if (implementationGuide?.show_previous_page_context) {
			params.push(`"previous_page_context":"<PREVIOUS_PAGE_CONTEXT>"`);
		}
		if (implementationGuide?.show_location) {
			params.push(`"geo":[
            "lat":XX.XXX, // value should be in FLOAT or DOUBLE
            "long":XX.XXX, // value should be in FLOAT or DOUBLE
            "radius_limit":<RADIUS_LIMIT>  // value should be in INT
        ]`);
		}
		if (implementationGuide?.show_place) {
			params.push(`"place":[
            "country":"<COUNTRY_CODE>",
            "state":"<STATE>",
            "city":"<CITY>",
            "zipcode":<ZIP> // value should be in INT
        ]`);
		}
		if (implementationGuide?.show_time) {
			params.push(`"time":<timestamp> // value should be in LONG`);
		}
		if (implementationGuide?.show_user_segmentation) {
			params.push(`"user_segments":[
            "age":"<AGE>",
            "min_age":"<MIN_AGE>",
            "max_age":"<MAX_AGE>",
            "segment":"<SEGMENT>",
            "gender":"M/F/O",
            "race":"<RACE>"
        ]`);
		}
		if (implementationGuide?.show_pdp_url) {
			params.push(`"url":"https://url/"`);
		}
		if (implementationGuide?.show_brand_id) {
			params.push(`"brands_ids":[
            brandId1, // value should be in INT
            brandId2 // value should be in INT
        ]`);
		}
		if (implementationGuide?.show_user_interests) {
			params.push(`"user_interests":[""]`);
		}
		if (implementationGuide?.show_posted_by_user) {
			params.push(`"posted_by_user_ids":[
            "user_id1",
            "user_id2"
        ]`);
		}
		if (implementationGuide?.show_community_group_id) {
			params.push(`"community_ids":["comm_id1","comm_id2"]`);
			params.push(`"loop_ids":["loop_id1", "loop_id2"]`);
		}

		return params.join(',\n        ');
	};

	// Helper function to generate contextual parameters for React Native
	const generateReactNativeContextualParams = (implementationGuide: any) => {
		const params: string[] = [];

		if (implementationGuide?.show_custom_context) {
			params.push(`page_context: "<PAGE_CONTEXT>"`);
			params.push(`user_context: "<CONTEXT>"`);
		}
		if (implementationGuide?.show_previous_page_context) {
			params.push(`previous_page_context: "<PREVIOUS_PAGE_CONTEXT>"`);
		}
		if (implementationGuide?.show_location) {
			params.push(`geo: {lat: XX.XXX, long: XX.XXX, radius_limit: <RADIUS_LIMIT>}`);
		}
		if (implementationGuide?.show_place) {
			params.push(
				`place: {country: "<COUNTRY_CODE>", state: "<STATE>", city: "<CITY>", zipcode: <ZIP>}`,
			);
		}
		if (implementationGuide?.show_time) {
			params.push(`time: <timestamp>`);
		}
		if (implementationGuide?.show_user_segmentation) {
			params.push(
				`user_segments: {age: "<AGE>", min_age: "<MIN_AGE>", max_age: "<MAX_AGE>", segment: "<SEGMENT>", gender: "M/F/O", race: "<RACE>"}`,
			);
		}
		if (implementationGuide?.show_pdp_url) {
			params.push(`url: "https://url/"`);
		}
		if (implementationGuide?.show_brand_id) {
			params.push(`brands_ids: [brandId1, brandId2]`);
		}
		if (implementationGuide?.show_user_interests) {
			params.push(`user_interests: [""]`);
		}
		if (implementationGuide?.show_posted_by_user) {
			params.push(`posted_by_user_ids: ["user_id1", "user_id2"]`);
		}
		if (implementationGuide?.show_community_group_id) {
			params.push(`community_ids: ["comm_id1", "comm_id2"]`);
			params.push(`loop_ids: ["loop_id1", "loop_id2"]`);
		}

		return params.join(',\n					');
	};

	// Helper function to generate contextual parameters for Android
	const generateAndroidContextualParams = (implementationGuide: any) => {
		const params: string[] = [];

		if (implementationGuide?.show_custom_context) {
			params.push(`contextualParams["page_context"] = "<PAGE_CONTEXT>"`);
			params.push(`contextualParams["user_context"] = "<CONTEXT>"`);
		}
		if (implementationGuide?.show_previous_page_context) {
			params.push(`contextualParams["previous_page_context"] = "<PREVIOUS_PAGE_CONTEXT>"`);
		}
		if (implementationGuide?.show_location) {
			params.push(`val geoJson = JSONObject()
geoJson.put("lat", XX.XXX) // value should be in FLOAT or DOUBLE
geoJson.put("long", XX.XXX) // value should be in FLOAT or DOUBLE
geoJson.put("radius_limit", <RADIUS_LIMIT>) // value should be in INT
contextualParams["geo"] = geoJson`);
		}
		if (implementationGuide?.show_place) {
			params.push(`val placeJson = JSONObject()
placeJson.put("country", "<COUNTRY_CODE>")
placeJson.put("state", "<STATE>")
placeJson.put("city", "<CITY>")
placeJson.put("zipcode", <ZIP>) // value should be in INT
contextualParams["place"] = placeJson`);
		}
		if (implementationGuide?.show_time) {
			params.push(`contextualParams["time"] = <timestamp> // value should be in LONG`);
		}
		if (implementationGuide?.show_user_segmentation) {
			params.push(`val userSegmentsJson = JSONObject()
userSegmentsJson.put("age", "<AGE>")
userSegmentsJson.put("min_age", "<MIN_AGE>")
userSegmentsJson.put("max_age", "<MAX_AGE>")
userSegmentsJson.put("segment", "<SEGMENT>")
userSegmentsJson.put("gender", "M/F/O")
userSegmentsJson.put("race", "<RACE>")
contextualParams["user_segments"] = userSegmentsJson`);
		}
		if (implementationGuide?.show_pdp_url) {
			params.push(`contextualParams["url"] = "https://url/"`);
		}
		if (implementationGuide?.show_brand_id) {
			params.push(
				`contextualParams["brands_ids"] = JSONArray(arrayListOf(brandId1, brandId2)) // value should be in INT`,
			);
		}
		if (implementationGuide?.show_community_group_id) {
			params.push(`contextualParams["community_ids"] = JSONArray(arrayListOf("comm_id1","comm_id2"))
contextualParams["loop_ids"] = JSONArray(arrayListOf("loop_id1", "loop_id2"))`);
		}
		if (implementationGuide?.show_user_interests) {
			params.push(`contextualParams["user_interest"] = JSONArray(arrayListOf(""))`);
		}
		if (implementationGuide?.show_posted_by_user) {
			params.push(
				`contextualParams["posted_by_user_ids"] = JSONArray(arrayListOf("user_id1", "user_id2"))`,
			);
		}

		return params.join('\n');
	};

	// Helper function to extract macro variables from placement data
	const extractMacroVariables = (placementData: any) => {
		const macros: any = {};

		// Handle both PlacementFormData and API response structures
		let styles = placementData?.styles;

		// If styles is not directly available, it might be in a nested structure
		if (!styles && placementData?.data?.styles) {
			styles = placementData.data.styles;
		}

		if (!styles || !Array.isArray(styles)) {
			return macros;
		}

		styles.forEach((style: any) => {
			// Extract style-level macros
			if (style.title && style.title.startsWith('@')) {
				const varName = style.title.substring(1); // Remove @ prefix
				macros.style_title = `{{${varName}}}`;
			}
			if (style.sub_title && style.sub_title.startsWith('@')) {
				const varName = style.sub_title.substring(1);
				macros.style_subtitle = `{{${varName}}}`;
			}

			// Extract section-level macros
			if (style.sections && Array.isArray(style.sections)) {
				const sections: any[] = [];
				style.sections.forEach((section: any) => {
					const sectionMacros: any = {};

					if (section.title && section.title.startsWith('@')) {
						const varName = section.title.substring(1);
						sectionMacros.title = `{{${varName}}}`;
					}
					if (section.sub_title && section.sub_title.startsWith('@')) {
						const varName = section.sub_title.substring(1);
						sectionMacros.subtitle = `{{${varName}}}`;
					}
					if (section.cover && section.cover.startsWith('@')) {
						const varName = section.cover.substring(1);
						sectionMacros.cover_url = `{{${varName}}}`;
					}
					if (section.thumbnail && section.thumbnail.startsWith('@')) {
						const varName = section.thumbnail.substring(1);
						sectionMacros.thumbnail_url = `{{${varName}}}`;
					}

					if (Object.keys(sectionMacros).length > 0) {
						sections.push(sectionMacros);
					}
				});

				if (sections.length > 0) {
					macros.sections = sections;
				}
			}
		});

		return macros;
	};

	// Helper function to generate configuration object string for Web/Angular
	const generateConfigurationObject = (macros: any, implementationGuide: any) => {
		if (Object.keys(macros).length === 0) {
			return '';
		}

		const configParts: string[] = [];

		// Add style-level macros only if enabled in implementation guide
		if (macros.style_title && implementationGuide?.show_style_title) {
			configParts.push(`					style_title: "${macros.style_title}"`);
		}
		if (macros.style_subtitle && implementationGuide?.show_style_sub_title) {
			configParts.push(`					style_subtitle: "${macros.style_subtitle}"`);
		}

		// Add sections array only if any section field is enabled
		if (macros.sections && macros.sections.length > 0) {
			const enabledSections: any[] = [];

			macros.sections.forEach((section: any) => {
				const sectionParts: string[] = [];
				if (section.title && implementationGuide?.show_section_title) {
					sectionParts.push(`						title: "${section.title}"`);
				}
				if (section.subtitle && implementationGuide?.show_section_sub_title) {
					sectionParts.push(`						subtitle: "${section.subtitle}"`);
				}
				if (section.cover_url && implementationGuide?.show_section_cover) {
					sectionParts.push(`						cover_url: "${section.cover_url}"`);
				}
				if (section.thumbnail_url && implementationGuide?.show_section_thumbnail) {
					sectionParts.push(`						thumbnail_url: "${section.thumbnail_url}"`);
				}

				if (sectionParts.length > 0) {
					enabledSections.push(`{\n${sectionParts.join(',\n')}\n					}`);
				}
			});

			if (enabledSections.length > 0) {
				configParts.push(`					sections: [${enabledSections.join(',\n\t\t')}]`);
			}
		}

		return configParts.length > 0
			? `,
				configuration: {
${configParts.join(',\n')}
				}`
			: '';
	};

	// Helper function to generate configuration for iOS
	const generateIOSConfigurationObject = (macros: any, implementationGuide: any) => {
		if (Object.keys(macros).length === 0) return '';

		const configParts: string[] = [];

		// Add style-level macros only if enabled in implementation guide
		if (macros.style_title && implementationGuide?.show_style_title) {
			configParts.push(`        	"style_title":"${macros.style_title}"`);
		}
		if (macros.style_subtitle && implementationGuide?.show_style_sub_title) {
			configParts.push(`        	"style_subtitle":"${macros.style_subtitle}"`);
		}

		// Add sections array only if any section field is enabled
		if (macros.sections && macros.sections.length > 0) {
			const enabledSections: any[] = [];

			macros.sections.forEach((section: any) => {
				const sectionParts: string[] = [];
				if (section.title && implementationGuide?.show_section_title) {
					sectionParts.push(`            	"title":"${section.title}"`);
				}
				if (section.subtitle && implementationGuide?.show_section_sub_title) {
					sectionParts.push(`            	"subtitle":"${section.subtitle}"`);
				}
				if (section.cover_url && implementationGuide?.show_section_cover) {
					sectionParts.push(`            	"cover_url":"${section.cover_url}"`);
				}
				if (section.thumbnail_url && implementationGuide?.show_section_thumbnail) {
					sectionParts.push(`            	"thumbnail_url":"${section.thumbnail_url}"`);
				}

				if (sectionParts.length > 0) {
					enabledSections.push(`        [\n${sectionParts.join(',\n')}\n        		]`);
				}
			});

			if (enabledSections.length > 0) {
				configParts.push(
					`        	"sections":[\n        ${enabledSections.join(
						',\n        ',
					)}\n        	]`,
				);
			}
		}

		return configParts.length > 0
			? `,
    	"configuration": [
${configParts.join(',\n')}
    	]`
			: '';
	};

	// Helper function to generate configuration for Android
	const generateAndroidConfigurationObject = (macros: any, implementationGuide: any) => {
		if (Object.keys(macros).length === 0) return '';

		// Start configuration JSON
		let configCode = '\nval configurationJson = JSONObject()\n';

		// Style title
		if (macros.style_title && implementationGuide?.show_style_title) {
			configCode += `configurationJson.put("style_title", "${macros.style_title}")\n`;
		}
		if (macros.style_subtitle && implementationGuide?.show_style_sub_title) {
			configCode += `configurationJson.put("style_subtitle","${macros.style_subtitle}")\n`;
		}

		// Sections array
		if (macros.sections && macros.sections.length > 0) {
			configCode += '\nval sectionsArr = JSONArray()\n';
			macros.sections.forEach((section: any) => {
				let sectionObj = 'JSONObject().apply {\n';
				if (section.title && implementationGuide?.show_section_title) {
					sectionObj += `    put("title", "${section.title}")\n`;
				}
				if (section.subtitle && implementationGuide?.show_section_sub_title) {
					sectionObj += `    put("subtitle", "${section.subtitle}")\n`;
				}
				if (section.thumbnail_url && implementationGuide?.show_section_thumbnail) {
					sectionObj += `    put("thumbnail_url", "${section.thumbnail_url}")\n`;
				}
				if (section.cover_url && implementationGuide?.show_section_cover) {
					sectionObj += `    put("cover_url", "${section.cover_url}")\n`;
				}
				sectionObj += '}';
				configCode += `sectionsArr.put(\n    ${sectionObj})\n`;
			});
			configCode += 'configurationJson.put("sections", sectionsArr)\n';
		}

		// Assign configuration to contextualParams
		configCode += 'contextualParams["configuration"] = configurationJson';

		return `\n${configCode}`;
	};

	// Helper function to generate configuration for React Native
	const generateReactNativeConfigurationObject = (macros: any, implementationGuide: any) => {
		if (Object.keys(macros).length === 0) return '';

		const configParts: string[] = [];

		// Add style-level macros only if enabled in implementation guide
		if (macros.style_title && implementationGuide?.show_style_title) {
			configParts.push(`			style_title: "${macros.style_title}"`);
		}
		if (macros.style_subtitle && implementationGuide?.show_style_subtitle) {
			configParts.push(`			style_subtitle: "${macros.style_subtitle}"`);
		}

		// Add sections array only if any section field is enabled
		if (macros.sections && macros.sections.length > 0) {
			const enabledSections: any[] = [];

			macros.sections.forEach((section: any) => {
				const sectionParts: string[] = [];
				if (section.title && implementationGuide?.show_section_title) {
					sectionParts.push(`				title: "${section.title}"`);
				}
				if (section.subtitle && implementationGuide?.show_section_sub_title) {
					sectionParts.push(`				subtitle: "${section.subtitle}"`);
				}
				if (section.cover_url && implementationGuide?.show_section_cover) {
					sectionParts.push(`				cover_url: "${section.cover_url}"`);
				}
				if (section.thumbnail_url && implementationGuide?.show_section_thumbnail) {
					sectionParts.push(`				thumbnail_url: "${section.thumbnail_url}"`);
				}

				if (sectionParts.length > 0) {
					enabledSections.push(`			{\n${sectionParts.join(',\n')}\n			}`);
				}
			});

			if (enabledSections.length > 0) {
				configParts.push(`			sections: [\n			${enabledSections.join(',\n			')}\n			]`);
			}
		}

		return configParts.length > 0
			? `
		configuration={{
${configParts.join(',\n')}
		}}`
			: '';
	};

	// Code snippets for different SDKs
	const sdkCodes = [
		{
			tabID: 'TAB_1',
			code: `	<html>
	<head>
	<meta charset="UTF-8" />
	<meta name="viewport" content="width=device-width, initial-scale=1.0" />
	<title>Genuin SDK Demo</title>
	</head>
	<body>
		<div
		id="gen-sdk" class="gen-sdk-class"
		style="width: ${width}px; height: ${height}px; background: #efefef"></div>
		<script src="${SDK_URL}/gen_sdk.min.js"></script>

		<script>
		// Callback function that can be used to initiate the SDK
			window.genuin.init({
				style_id: '${placementStyleId}',
				placement_id: '${placementId}',
				api_key: '${API_KEY}'${
					webConfig?.implementation_guide &&
					Object.values(webConfig.implementation_guide).some((val) => val)
						? `,
				contextual_params: {
${generateWebContextualParams(webConfig.implementation_guide)}
				}`
						: ''
				}${generateConfigurationObject(
					extractMacroVariables(placementDetails),
					webConfig?.implementation_guide,
				)}
			})
			
		</script>
	</body>
</html>`,
			link: 'web_sdk#code-block-for-brand-community-embedding',
		},
		{
			tabID: 'TAB_2',
			code: `let placementConfiguration = PlacementConfiguration()
GenuinSDK.shared.initializePlacement(
    placementId: "${placementId}",
    styleId: "${placementStyleId}",
    containerView: YOUR_CONTAINER_VIEW,
    viewController: YOUR_CONTROLLER,${
		appConfig?.implementation_guide &&
		Object.values(appConfig.implementation_guide).some((val) => val)
			? `
    contextualParams: [
        ${generateIOSContextualParams(
			appConfig.implementation_guide,
		)}${generateIOSConfigurationObject(
			extractMacroVariables(placementDetails),
			appConfig?.implementation_guide,
		)}
  	],`
			: ''
	}
    placementConfiguration: placementConfiguration
)`,
			link: 'ios_sdk#embed',
		},
		{
			tabID: 'TAB_3',
			code: `val placementView = GenuinPlacementView(context)
llPlacementContainer.addView(placementView) // Container layout for Placement

val contextualParams = HashMap<String, Any>()
${
	appConfig?.implementation_guide
		? generateAndroidContextualParams(appConfig.implementation_guide)
		: ''
}${generateAndroidConfigurationObject(
				extractMacroVariables(placementDetails),
				appConfig?.implementation_guide || webConfig?.implementation_guide,
			)}
}

placementView.apply {           
		setPlacementParams(
				placementId = "${placementId}",${
					appConfig?.implementation_guide?.show_style_id
						? `
				styleId = "${placementStyleId}",`
						: ''
				}
				isDirectDeepLinkEnabled = false,
				interactionDeepLink = "YOUR_DEEPLINK"
		)
		setActivity(this@TestPlacementViewActivity)
		setTileCornerRadius(24) // value should be in PX
		setInterTileSpacing(24) // value should be in PX${
			appConfig?.implementation_guide &&
			Object.values(appConfig.implementation_guide).some((val) => val)
				? `
		setContextualParams(contextualParams)`
				: ''
		}
		load()
      }`,
			link: 'android_sdk#embed',
		},
		{
			tabID: 'TAB_4',
			code: `
import React from "react";
import Feed from "genuin-react-native";

export default function App() {
	return <${
		placementDetails?.type === 'carousel'
			? 'Carousel'
			: placementDetails?.type === 'feed'
				? 'Feed'
				: 'StandardWall'
	} 
		apiKey="${API_KEY}" 
		placementId="${placementId}"${
			appConfig?.configure_view?.show_username
				? `
		isShowProfileEnabled={true}`
				: ''
		}${
			appConfig?.implementation_guide &&
			Object.values(appConfig.implementation_guide).some((val) => val)
				? `
		contextualParams={{
			${generateReactNativeContextualParams(appConfig.implementation_guide)}
		}}`
				: ''
			// }${generateReactNativeConfigurationObject(
			// 	extractMacroVariables(placementDetails),
			// 	appConfig?.implementation_guide,
			// )}
		}
	/>;
}`,
			link: 'react_native_sdk',
		},
		{
			tabID: 'TAB_5',
			code: `
						@override
Widget build(BuildContext context) {
 return MaterialApp(
	home: Scaffold(
		${
			placementDetails?.type === 'carousel'
				? `
		appBar: AppBar(
			title: const Text('Genuin SDK Example'),
		),
		body: SizedBox(
			height: 400,
			width: MediaQuery.of(context).size.width,
			child: const GenuinCarouselEmbedView(
				placementId: "${placementId}",
				uniqueId: "UNIQUE_ID",
				ssoToken: "YOUR_SSO_TOKEN",
				isShowProfileEnabled: ${appConfig?.configure_view?.show_username ? 'true' : 'false'},
				isDirectDeepLinkEnabled: false,
			),
		),`
				: `
		body: SizedBox(
			height: MediaQuery.of(context).size.height,
			width: MediaQuery.of(context).size.width,
			child: const GenuinFeedEmbedView(
				placementId: "${placementId}",
				uniqueId: "UNIQUE_ID",
				ssoToken: "YOUR_SSO_TOKEN",
				isShowProfileEnabled: ${appConfig?.configure_view?.show_username ? 'true' : 'false'},
				isDirectDeepLinkEnabled: false,
			),
		),`
		}
	),
 );
}
				`,
			link: 'flutter_sdk',
		},
		{
			tabID: 'TAB_6',
			code: `
			// src/app/genuin-sdk.component.ts
import {
  Component,
  AfterViewInit,
  OnDestroy,
  ViewEncapsulation,
} from '@angular/core';

@Component({
  selector: 'genuin-sdk',
  standalone: true,
  template: \`
    <div
      id="gen-sdk"
      class="gen-sdk-class"
      style="width: ${width}px; height: ${height}px; background: #efefef"
    ></div>
  \`,
  encapsulation: ViewEncapsulation.None,
})
export class GenuinSdkComponent implements AfterViewInit, OnDestroy {
  private scriptElement: HTMLScriptElement | null = null;
  private genuinInitialized = false;

  ngAfterViewInit() {
    (window as any).onGenuinReady = (genuin: any) => {
      if (!this.genuinInitialized) {
        genuin.init({
          placement_id: '${placementId}',
          style_id: '${placementStyleId}',
          api_key: '${API_KEY}'${
				webConfig?.implementation_guide &&
				Object.values(webConfig.implementation_guide).some((val) => val)
					? `,
          contextual_params: {
${generateWebContextualParams(webConfig.implementation_guide).replace(
	/\t\t\t\t\t/g,
	'            ',
)}}
          }`
					: ''
				// }${generateConfigurationObject(
				// 	extractMacroVariables(placementDetails),
				// 	webConfig?.implementation_guide,
				// ).replace(/\t\t\t\t\t/g, '          ')}
			}
        });
        this.genuinInitialized = true;
      }
    };

    this.scriptElement = document.createElement('script');
    this.scriptElement.src = '${SDK_URL}';
    this.scriptElement.async = true;
    document.body.appendChild(this.scriptElement);
  }

  ngOnDestroy() {
    if (this.scriptElement) {
      document.body.removeChild(this.scriptElement);
    }
    delete (window as any).onGenuinReady;
  }
}
	

// src/app/app.module.ts
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppComponent } from './app.component';
import { GenuinSdkComponent } from './genuin-sdk.component';

@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule, GenuinSdkComponent],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}

`,
			link: 'web_sdk',
		},
	];

	return (
		<OffCanvas
			setOpen={setIsOpen}
			isOpen={isOpen}
			titleId='upcomingEdit'
			isBodyScroll
			customWidth='520px'
			placement='end'>
			<OffCanvasHeader setOpen={setIsOpen}>
				<OffCanvasTitle id='upcomingEdit' className='fw-semibold text-gray-900'>
					Placement Embed Code
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody>
				{/* Tab Buttons */}
				<div className='d-flex overflow-y-scroll gap-2 border-bottom mb-3 sdk-tabs'>
					{TABS_SDK.filter((tab) => tab.isPlacementEnabled).map((tab) => (
						<Button
							key={tab.tabID}
							className={`text-primary p-1 rounded-0 d-flex align-items-center white-space-nowrap ${
								activeTab === tab.tabID ? 'active' : ''
							}`}
							onClick={() => setActiveTab(tab.tabID)}>
							<Image src={tab.icon} alt={tab.id} width={24} height={24} />
							{tab.title}
						</Button>
					))}
				</div>

				{/* Render Active Tab Content */}
				<div className='row'>
					{sdkCodes.map(
						({ tabID, code, link }) =>
							activeTab === tabID && (
								<CopyToClipboard key={tabID} code={code} link={link} />
							),
					)}
				</div>
			</OffCanvasBody>
			<div className='py-3'>
				<Button
					type='button'
					color='primary'
					className='ms-3'
					onClick={() => setIsOpen(false)}>
					Close
				</Button>
			</div>
		</OffCanvas>
	);
};
PlacementCode.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};
export default PlacementCode;
