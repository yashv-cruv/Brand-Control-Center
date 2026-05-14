/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable no-unsafe-optional-chaining */
import React, { useEffect, useRef, useState } from 'react';
import { IEmbedDetails } from '@type/common/embed-details-type';
import { COLORS } from '@styles/colors';

// Define Interface
interface IEmbedLayout {
	tagId: string;
	parameters: IEmbedDetails | null;
	size: string;
}

// Standard wall and carousel HTML
const html = (parameters: any, tagId: any, size: string) => {
	// @ts-ignore
	const [width, height] = size?.split('×').map(Number);
	const SDK_URL = process.env.NEXT_PUBLIC_OFFSITE_SDK;

	const config = {
		disable_profile_redirect: parameters?.disable_profile_redirect ?? true,
		show_share: parameters?.enable_engagement_tools ?? true,
		show_spark: parameters?.enable_engagement_tools ?? true,
		show_comments: parameters?.enable_engagement_tools ?? true,
		show_repost: parameters?.enable_engagement_tools ?? true,
	};

	return `
  <!doctype html>
  <html lang="en">
     <head>
        <meta charset="UTF-8" />
        <meta
           name="viewport"
           content="width=device-width, initial-scale=1.0" />
        <title>Genuin sdk demo</title>
        <style>
           .main-wrap{
           display: flex;
           gap: 9px;
           height: 600px;
           }
           .skeleton {
           background-color: #E7E7E7;
           background-size: 100% 100%;
           background-repeat: no-repeat;
           border: 1px solid var(--BCC-Neutral-Gray-100, ${COLORS.gray100});
           box-shadow: 0px 1px 2px 0px rgba(0, 0, 0, 0.08) inset;
           }
           .col{
           display: flex;
           flex-direction: column;
           gap: 12px;
           overflow: hidden;
           }
           .col-feed {
            min-width: 300px;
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
            <div class="gen-ext" data-tag-id=${tagId} data-customization-details='{"delay": ${
				parameters?.delay ?? 0
			} , "config": ${JSON.stringify(config)}}' style="width: ${
				size ? width : 300
			}px; height: ${size ? height : 600}px;"></div>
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
           <div class="col"  style="width: 10%;">
              <div class="skeleton" style="height: 200px;"></div>
              <div class="skeleton" style="height: 200px;"></div>
              <div class="skeleton" style="height: 200px;"></div>
              <div class="skeleton" style="height: 200px;"></div>
           </div>
        </div>
        <script src='${SDK_URL}'></script>
     </body>
  </html>
  `;
};

const CustomizePreview: React.FC<IEmbedLayout> = ({ tagId, parameters, size }) => {
	const [iframeContent, setIframeContent] = useState('');
	const iframeRef = useRef<HTMLIFrameElement>(null);

	// set id and and api key
	useEffect(() => {
		setIframeContent(html(parameters, tagId, size));
	}, [parameters, tagId, size]);

	// on change embed style load iframe
	useEffect(() => {
		if (iframeRef.current) {
			iframeRef.current.srcdoc = html(parameters, tagId, size);
		}
	}, [parameters, tagId, size]);

	return (
		<iframe
			ref={iframeRef}
			title='Genuin SDK Demo'
			width='100%'
			height='800px'
			srcDoc={iframeContent}
		/>
	);
};

export default CustomizePreview;
