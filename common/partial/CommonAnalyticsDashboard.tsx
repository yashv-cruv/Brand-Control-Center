import React, { CSSProperties, useEffect, useState } from 'react';
import { embedDashboard } from '@superset-ui/embedded-sdk';
import { getDashboardTokenAPI } from '@lib/api/embed';
import Spinner from '@components/bootstrap/Spinner';
import { EXTERNAL_LINKS } from '@common/data/externalLinks';

const AnalyticsDashboard = ({
	urlParams,
	supersetID,
	dashboardID,
	iframeWrapperStyles,
}: {
	urlParams: { [key: string]: any };
	supersetID: string;
	dashboardID:
		| 'post-analytic-dashboard'
		| 'grow-off-site'
		| 'grow-on-site'
		| 'grow-placement'
		| 'grow-sponsorship'
		| 'report';
	iframeWrapperStyles: CSSProperties;
}) => {
	const [isLoading, setIsLoading] = useState(false);
	const [prevUrlParams, setPrevUrlParams] = useState('');

	const getGuestToken = async () => {
		try {
			const response = await getDashboardTokenAPI(supersetID);
			if (response.code === 200) {
				return response.data.guest_token;
			}
			throw new Error('Failed to retrieve guest token');
		} catch (error) {
			console.error('ERROR::', error);
			throw error;
		}
	};

	const loadDashboard = async () => {
		try {
			const dashboardContainer = document.getElementById(dashboardID) as HTMLDivElement;
			if (!dashboardContainer) throw new Error('Dashboard container not found');
			dashboardContainer.style.visibility = 'hidden';
			setIsLoading(true);
			await embedDashboard({
				id: supersetID, // Superset-provided ID
				supersetDomain: EXTERNAL_LINKS.BEGENUIN.ANALYTICS,
				mountPoint: dashboardContainer, // HTML element to embed the iframe
				fetchGuestToken: () => getGuestToken(),
				dashboardUiConfig: {
					hideTitle: true,
					hideTab: true,
					hideChartControls: true,
					filters: {
						expanded: false,
						visible: false,
					},
					urlParams,
				},
				debug: true,
			});

			const embeddedIframe = dashboardContainer.children[0] as HTMLIFrameElement;
			if (embeddedIframe) {
				embeddedIframe.style.width = '100%';
				embeddedIframe.style.height = '100%';
				embeddedIframe.style.border = 'none';

				// iframe.className = 'iframe-wrapper';
			}

			dashboardContainer.style.visibility = 'visible';
			setIsLoading(false);
		} catch (error) {
			console.error('Error loading dashboard:', error);
			setIsLoading(false);
		}
	};

	useEffect(() => {
		if (prevUrlParams !== JSON.stringify(urlParams)) {
			setPrevUrlParams(JSON.stringify(urlParams));
			loadDashboard();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [urlParams]);

	return (
		<>
			{isLoading && (
				<div className='text-center d-flex justify-content-center align-items-center h-100'>
					<Spinner color='primary' />
				</div>
			)}
			<div id={dashboardID} style={iframeWrapperStyles} />
		</>
	);
};

export default AnalyticsDashboard;
