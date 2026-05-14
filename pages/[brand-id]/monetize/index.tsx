import React, { useCallback, useEffect } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Card from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import { filterSubMenuByPermissions } from '@common/partial/PermissionsTable/helper';
import { useOptionsStore } from '@providers/store';
import SubHeader from '@layout/SubHeader/SubHeader';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import { useBrandRouter } from '@hooks/useBrandRouter';
import { dashboardPagesMenu } from '../../../menu';

const Index: NextPage = () => {
	const router = useBrandRouter();
	const { permissions } = useOptionsStore();

	const subMenuPath = useCallback(() => {
		const subMenu = filterSubMenuByPermissions(
			'Monetize',
			dashboardPagesMenu.monetize.subMenu,
			permissions,
		);
		return Object.entries(subMenu)?.[0]?.[1]?.path || '/';
	}, [permissions]);

	useEffect(() => {
		if (!router.isReady) return;

		if (router.getPathWithoutBrandId() === '/monetize') {
			router.replace(subMenuPath());
		}
	}, [router, subMenuPath]);

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.monetize.text}</title>
			</Head>

			<SubHeader className='mt-3 rounded-1'>
				<div className='d-flex align-items-center justify-content-between'>
					<h5 className='mb-0 fw-semibold'>{dashboardPagesMenu.monetize.text}</h5>
				</div>
				<div className='col-auto position-absolute end-0'>
					<TopNavRightSideComponent />
				</div>
			</SubHeader>

			<Page container='fluid'>
				<Card stretch className='p-4 rounded-1'>
					<div className='align-items-center d-flex h-100 justify-content-center'>
						<Spinner color='primary' />
					</div>
				</Card>
			</Page>
		</PageWrapper>
	);
};

export default Index;
