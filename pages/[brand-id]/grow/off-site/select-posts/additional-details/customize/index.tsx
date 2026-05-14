import React from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { generatePath } from '@hooks/useBrandRouter';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader, { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import Customize from '@common/partial/AdCreative/Customize';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import { dashboardPagesMenu } from '../../../../../../../menu';

const Index: NextPage = () => {
	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.grow.subMenu.customize.text}</title>
			</Head>
			<SubHeader className='mt-4'>
				<SubHeaderLeft>
					<Breadcrumb
						list={[
							{
								title: dashboardPagesMenu.grow.subMenu.offSite.text,
								to: generatePath(dashboardPagesMenu.grow.subMenu.offSite.path),
							},
							{
								title: dashboardPagesMenu.grow.subMenu.selectPosts.text,
								to: generatePath(dashboardPagesMenu.grow.subMenu.selectPosts.path),
							},
							{
								title: dashboardPagesMenu.grow.subMenu.additionalDetails.text,
								to: generatePath(
									dashboardPagesMenu.grow.subMenu.additionalDetails.path,
								),
							},
							{
								title: dashboardPagesMenu.grow.subMenu.customize.text,
								to: generatePath(dashboardPagesMenu.grow.subMenu.customize.path),
							},
						]}
					/>
				</SubHeaderLeft>
				<SubHeaderRight>
					<TopNavRightSideComponent />
				</SubHeaderRight>
			</SubHeader>
			<Page container='fluid'>
				<Customize kind='save' />
			</Page>
		</PageWrapper>
	);
};

export default Index;
