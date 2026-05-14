import React from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import { useBrandRouter } from '@hooks/useBrandRouter';
import SubHeader, { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import { PlacementForm } from '@common/partial/Grow/Placement/Form/PlacementForm';
import { dashboardPagesMenu } from '../../../../../../../menu';

const Index: NextPage = () => {
	const router = useBrandRouter();
	const { id } = router.query;
	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.grow.subMenu.style.text}</title>
			</Head>
			<SubHeader className='mt-4'>
				<SubHeaderLeft>
					<Breadcrumb
						list={[
							{
								title: dashboardPagesMenu.grow.subMenu.placement.text,
								to: router.generatePath(
									dashboardPagesMenu.grow.subMenu.placement.path,
								),
							},
							{
								title: dashboardPagesMenu.grow.subMenu.style.text,
								to: router.generatePath(dashboardPagesMenu.grow.subMenu.style.path),
							},
						]}
					/>
				</SubHeaderLeft>
				<SubHeaderRight>
					<TopNavRightSideComponent />
				</SubHeaderRight>
			</SubHeader>
			<Page container='fluid'>
				<PlacementForm placementId={id as string} />
			</Page>
		</PageWrapper>
	);
};

export default Index;
