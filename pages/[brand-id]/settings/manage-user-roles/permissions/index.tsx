import React, { useEffect } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import Page from '@layout/Page/Page';
import { useBrandRouter } from '@hooks/useBrandRouter';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Card from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import { dashboardPagesMenu } from '../../../../../menu';

const Index: NextPage = () => {
	const router = useBrandRouter();

	useEffect(() => {
		if (
			router.getPathWithoutBrandId() ===
			`/${dashboardPagesMenu.settings.subMenu.managePermissions.path}`
		) {
			router.push(dashboardPagesMenu.settings.subMenu.manageUserRoles.path);
		}
	}, [router]);

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.settings.subMenu.managePermissions.text}</title>
			</Head>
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
