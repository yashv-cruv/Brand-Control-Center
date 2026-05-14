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
import DummySubHeader from '../../_layout/_subheaders/DummySubHeader';
import { dashboardPagesMenu, getMenuForBrandType } from '../../../menu';

const Index: NextPage = () => {
	const router = useBrandRouter();
	const brandType = useOptionsStore?.getState()?.brandInfo?.type;
	const permissions = useOptionsStore?.getState()?.permissions;

	const brandTypeMenu = useCallback(() => getMenuForBrandType(brandType), [brandType]);
	const subMenuPath = useCallback(() => {
		const subMenu = filterSubMenuByPermissions(
			'Manage',
			brandTypeMenu().manage.subMenu,
			permissions,
		);
		return Object.entries(subMenu)?.[0]?.[1]?.path || '';
	}, [brandTypeMenu, permissions]);

	useEffect(() => {
		if (!router.isReady) return;

		if (router.getPathWithoutBrandId() === '/manage' && subMenuPath()) {
			router.replace(subMenuPath());
		}
	}, [router, subMenuPath]);

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.manage.text}</title>
			</Head>
			<DummySubHeader />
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
