import React, { useCallback, useEffect } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Card from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import { filterSubMenuByPermissions } from '@common/partial/PermissionsTable/helper';
import { useOptionsStore } from '@providers/store';
import { useBrandRouter } from '@hooks/useBrandRouter';
import { dashboardPagesMenu } from '../../../menu';

const Index: NextPage = () => {
	const { permissions } = useOptionsStore();
	const router = useBrandRouter();

	const subMenuPath = useCallback(() => {
		const subMenu = filterSubMenuByPermissions(
			'Curate',
			dashboardPagesMenu.curate.subMenu,
			permissions,
		);
		return `/${Object.entries(subMenu)?.[0]?.[1]?.path || ''}`;
	}, [permissions]);

	// replace path
	useEffect(() => {
		if (!router.isReady) return;

		// Redirect to activity page with default filters
		if (router.getPathWithoutBrandId() === '/curate') {
			router.replace(subMenuPath());
		}
	}, [router, subMenuPath]);

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.curate.subMenu.activity.text}</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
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
