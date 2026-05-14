import React from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import { ViewPostDetails } from '@common/partial/Curate/ViewPostDetails/ViewPostDetails';
import { CurateActivityTimelineProvider, CuratePostProvider } from '@common/partial/Curate/Context';
import { dashboardPagesMenu } from '../../../../../menu';

const Index: NextPage = () => {
	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.curate.text}</title>
			</Head>
			<CurateActivityTimelineProvider>
				<CuratePostProvider>
					<ViewPostDetails />
				</CuratePostProvider>
			</CurateActivityTimelineProvider>
		</PageWrapper>
	);
};

export default Index;
