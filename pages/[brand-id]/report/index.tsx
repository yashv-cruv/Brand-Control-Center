import React from 'react';
import type { NextPage } from 'next';
import { useOptionsStore } from '@providers/store';
import Card from '@components/bootstrap/Card';
import Page from '@layout/Page/Page';
import AnalyticsDashboard from '@common/partial/CommonAnalyticsDashboard';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader from '@layout/SubHeader/SubHeader';
import Head from 'next/head';
import { dashboardPagesMenu } from '../../../menu';

const Index: NextPage = () => {
	const { brand } = useOptionsStore();

	return (
		<PageWrapper isProtected>
			<Head>
				<title>{dashboardPagesMenu.report.text}</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>

			<SubHeader className='mt-3 rounded-1'>
				<div className='d-flex align-items-center justify-content-between'>
					<h5 className='mb-0 fw-semibold'>Report</h5>
				</div>
				<div className='col-auto position-absolute end-0'>
					<TopNavRightSideComponent />
				</div>
			</SubHeader>
			<Page container='fluid'>
				<Card stretch className='rounded-4 overflow-hidden'>
					<AnalyticsDashboard
						urlParams={{ brand_id: brand?.brand_id }}
						supersetID={process.env.NEXT_PUBLIC_REPORTS_SUPERSET_ID}
						dashboardID='report'
						iframeWrapperStyles={{
							height: '100%',
							visibility: 'hidden',
						}}
					/>
				</Card>
			</Page>
		</PageWrapper>
	);
};

export default Index;
