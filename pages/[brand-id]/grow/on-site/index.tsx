import React, { useEffect } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Card from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import { dashboardPagesMenu } from '../../../../menu';
import OnsiteSubheader from '../../../_layout/_subheaders/OnsiteSubheader';

const Index: NextPage = () => {
	const router = useBrandRouter();

	useEffect(() => {
		if (!router.isReady) return;

		if (router.getPathWithoutBrandId() === '/grow/on-site') {
			router.replace(dashboardPagesMenu.grow.subMenu.placement.path);
		}
	}, [router]);

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.grow.text}</title>
			</Head>
			<OnsiteSubheader activeTab='placement' />
			<Page container='fluid'>
				<Card stretch className='p-4 rounded-4'>
					<div className='align-items-center d-flex h-100 justify-content-center'>
						<Spinner color='primary' />
					</div>
				</Card>
			</Page>
		</PageWrapper>
	);
};

export default Index;
