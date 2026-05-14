import React, { useCallback, useEffect } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import Page from '@layout/Page/Page';
import { useBrandRouter } from '@hooks/useBrandRouter';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Card from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import { filterSubMenuByPermissions } from '@common/partial/PermissionsTable/helper';
import { useOptionsStore } from '@providers/store';
import { dashboardPagesMenu } from '../../../menu';

const Index: NextPage = () => {
	const router = useBrandRouter();
	const { permissions } = useOptionsStore();

	const subMenuPath = useCallback(() => {
		const subMenu = filterSubMenuByPermissions(
			'Grow',
			dashboardPagesMenu.grow.subMenu,
			permissions,
		);
		return Object.entries(subMenu)?.[0]?.[1]?.path || '/';
	}, [permissions]);

	// replace path
	useEffect(() => {
		if (!router.isReady) return;

		if (router.getPathWithoutBrandId() === '/grow') {
			router.replace(subMenuPath());
		}
	}, [router, subMenuPath]);

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.grow.text}</title>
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
