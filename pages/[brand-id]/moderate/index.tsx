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
import DummySubHeader from '../../_layout/_subheaders/DummySubHeader';

const Index: NextPage = () => {
	const router = useBrandRouter();
	const { permissions } = useOptionsStore();

	const subMenuPath = useCallback(() => {
		const subMenu = filterSubMenuByPermissions(
			'Moderate',
			dashboardPagesMenu.moderate.subMenu,
			permissions,
		);
		return Object.entries(subMenu)?.[0]?.[1]?.path || '/';
	}, [permissions]);

	useEffect(() => {
		if (!router.isReady) return;

		if (router.getPathWithoutBrandId() === '/moderate') {
			router.replace(subMenuPath());
		}
	}, [router, subMenuPath]);

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.moderate.text}</title>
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
