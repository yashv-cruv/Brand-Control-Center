import React, { useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import { useBrandRouter } from '@hooks/useBrandRouter';
import SubHeader, { SubHeaderLeft, SubHeaderRight } from '@layout/SubHeader/SubHeader';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import Configuration from '@common/partial/Grow/Placement/Configuration';
import Checks from '@components/bootstrap/forms/Checks';
import { hasPermission } from '@common/function/permissionUtils';
import { dashboardPagesMenu } from '../../../../../../../menu';

const Index: NextPage = () => {
	const router = useBrandRouter();
	const { id } = router.query;
	const [isLive, setIsLive] = useState(false);

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.grow.subMenu.configure.text}</title>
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
								to: router.generatePath(
									`${dashboardPagesMenu.grow.subMenu.placement.path}/${id}/style`,
								),
							},
							{
								title: dashboardPagesMenu.grow.subMenu.configure.text,
								to: router.generatePath(
									`${dashboardPagesMenu.grow.subMenu.placement.path}/${id}/configure`,
								),
							},
						]}
					/>
				</SubHeaderLeft>
				<SubHeaderRight>
					<Checks
						label='Mark as Active'
						id='isLive'
						type='checkbox'
						onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
							setIsLive(event.target.checked);
						}}
						checked={isLive}
						className='w-16px h-16px'
						disabled={!hasPermission('onsite', ['create', 'edit'], true)}
					/>
					<TopNavRightSideComponent />
				</SubHeaderRight>
			</SubHeader>

			<Page container='fluid' className='pt-0'>
				<Configuration isLive={isLive} setIsLive={setIsLive} />
			</Page>
		</PageWrapper>
	);
};

export default Index;
