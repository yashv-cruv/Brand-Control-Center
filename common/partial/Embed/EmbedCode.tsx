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
import { IEmbedDetails } from '@type/common/embed-details-type';
import { TABS_SDK } from '@common/data/onBoardSteps';
import { useOptionsStore } from '@providers/store';

interface IEmbedCode {
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	embedId: string;
	embedDetails: IEmbedDetails | null;
}
const EmbedCode: FC<IEmbedCode> = ({ isOpen, setIsOpen, embedId, embedDetails }) => {
	const [activeTab, setActiveTab] = useState<string>('TAB_1');
	const API_KEY = useOptionsStore.getState()?.brand?.api_key;
	const height = embedDetails?.customization?.dimensions?.height;
	const width = embedDetails?.customization?.dimensions?.width;
	const SDK_URL = process.env.NEXT_PUBLIC_GEN_SDK;
	const sdkCodes = [
		{
			tabID: 'TAB_1',
			code: `
			<html>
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
				embed_id: '${embedId}',
				api_key: '${API_KEY}',
				})
			
		</script>
	</body>
</html>`,
			link: 'web_sdk#code-block-for-brand-community-embedding',
		},
		{
			tabID: 'TAB_2',
			code: `
      let embedConfiguration = EmbedConfiguration();
    embedConfiguration.isShowProfileEnabled = ${
		embedDetails?.style === 'standardWall' ? 'true' : 'false'
	};
    embedConfiguration.isDirectDeepLinkEnabled = false;

    GenuinSDK.shared.${
		embedDetails?.style === 'feed'
			? 'initializeEmbedFeed'
			: embedDetails?.style === 'carousel'
				? 'initializeEmbed'
				: 'initializeStandardWall'
	}(
      embedId: "${embedId}", 
      containerView: <YOUR_CONTAINER_VIEW>, 
      viewConroller: <YOUR_VIEW_CONTROLLER>, 
      ssoToken: <YOUR_SSO_TOKEN>, 
      embedConfiguration: embedConfiguration
    );
    `,
			link: 'ios_sdk#embed',
		},
		{
			tabID: 'TAB_3',
			code: `
      ${
			embedDetails?.style === 'carousel'
				? `
        carouselEmbedView.apply {
          setEmbedParams(
            embedId = "${embedId}", 
            uniqueId="UNIQUE_ID",
            interactionDeepLink = "YOUR_DEEPLINK",
            isDirectDeepLinkEnabled = false,
            isShowProfileEnabled = false
          );
          setActivity(activityContext);
          load();
        }
      `
				: `
        val feedEmbedFragment = FeedEmbedFragment.newInstance(
          embedId = "${embedId}", 
          uniqueId="UNIQUE_ID",
          interactionDeepLink = "YOUR_DEEPLINK",
          isDirectDeepLinkEnabled = false,
          isShowProfileEnabled = ${embedDetails?.style === 'standardWall' ? 'true' : 'false'},
          ssoToken = "YOUR_SSO_TOKEN"
        )
        supportFragmentManager.beginTransaction()
          .add(R.id.frameLayout, feedEmbedFragment)
          .addToBackStack("EmbedFullFeed").commit();
      `
		}
    `,
			link: 'android_sdk#embed',
		},
		{
			tabID: 'TAB_4',
			code: `
import React from "react";
import Feed from "genuin-react-native";

export default function App() {
	return <${
		embedDetails?.style === 'carousel'
			? 'Carousel'
			: embedDetails?.style === 'feed'
				? 'Feed'
				: 'StandardWall'
	} apiKey="${API_KEY}" embedId="${embedId}" />;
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
			embedDetails?.style === 'carousel'
				? `
		appBar: AppBar(
			title: const Text('Genuin SDK Example'),
		),
		body: SizedBox(
			height: 400,
			width: MediaQuery.of(context).size.width,
			child: const GenuinCarouselEmbedView(
				embedId: "${embedId}",
				uniqueId: "UNIQUE_ID",
				ssoToken: "YOUR_SSO_TOKEN",
				isShowProfileEnabled: false,
				isDirectDeepLinkEnabled: false,
			),
		),`
				: `
		body: SizedBox(
			height: MediaQuery.of(context).size.height,
			width: MediaQuery.of(context).size.width,
			child: const GenuinFeedEmbedView(
				embedId: "${embedId}",
				uniqueId: "UNIQUE_ID",
				ssoToken: "YOUR_SSO_TOKEN",
				isShowProfileEnabled: false,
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
      style="width: 1080px; height: 800px; background: #efefef"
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
        genuin.initialize({
          embed_id: '${embedId}',
          api_key: '${API_KEY}',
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
					Embed Code
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody>
				{/* Tab Buttons */}
				<div className='d-flex overflow-y-scroll gap-2 border-bottom mb-3 sdk-tabs'>
					{TABS_SDK.map((tab) => (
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
EmbedCode.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};
export default EmbedCode;
