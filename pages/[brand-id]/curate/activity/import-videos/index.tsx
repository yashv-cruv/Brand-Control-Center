import React, { useEffect } from 'react';
import type { NextPage, NextPageContext } from 'next';
import Head from 'next/head';
import { generatePath } from '@hooks/useBrandRouter';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Card from '@components/bootstrap/Card';
import SubHeader, { SubHeaderLeft } from '@layout/SubHeader/SubHeader';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import CurateDashboard from '@common/partial/Curate/Activity/CurateDashboard';
import ImportVideoMethods from '@common/partial/Curate/ImportVideoMethods';
import useCurateDashboardData from '@common/partial/Curate/Context/Activity/useCurateDashboardData';
import Spinner from '@components/bootstrap/Spinner';
import { dashboardPagesMenu } from '../../../../../menu';

type IndexProps = {
	status: string;
	view: string;
	source?: string;
	communityId: string;
	groupId: string;
};

const Index: NextPage<IndexProps> = ({
	status,
	view,
	source,
	communityId,
	groupId,
}: IndexProps) => {
	const { isInitialLoad, loadDashboardData, resetStore } = useCurateDashboardData(status);

	useEffect(() => {
		loadDashboardData();

		return () => {
			resetStore();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.curate.text}</title>
			</Head>
			<SubHeader className='mt-3 rounded-1'>
				<SubHeaderLeft>
					<Breadcrumb
						list={[
							{
								title: source === 'new' ? 'New Video' : 'Activity',
								to: generatePath(dashboardPagesMenu.curate.subMenu.activity.path),
							},
							{ title: 'Import Videos', to: '' },
						]}
					/>
				</SubHeaderLeft>
			</SubHeader>
			<Page container='fluid' className='pt-0'>
				<div className='mt-3'>
					<ImportVideoMethods qCommunityId={communityId} qGroupId={groupId} />
				</div>
				<Card stretch className='rounded-4 p-4'>
					{isInitialLoad.current ? (
						<div className='w-100 h-100 d-flex justify-content-center align-items-center'>
							<Spinner color='primary' />
						</div>
					) : (
						<CurateDashboard
							defaultView={view}
							sourcePage='import-video'
							refetchDashboardData={async () => {
								await loadDashboardData(true);
							}}
						/>
					)}
				</Card>
			</Page>
		</PageWrapper>
	);
};

Index.getInitialProps = async ({ query }: NextPageContext) => {
	// sanitize query params to always return strings
	const status = Array.isArray(query?.status) ? query.status[0] : query?.status || 'pending';
	const view = Array.isArray(query?.view) ? query.view[0] : query?.view || 'list';
	const source = Array.isArray(query?.source) ? query.source[0] : query?.source;
	const communityId = Array.isArray(query?.communityId)
		? query.communityId[0]
		: query?.communityId || '';
	const groupId = Array.isArray(query?.groupId) ? query.groupId[0] : query?.groupId || '';
	return { status, view, source, communityId, groupId };
};

export default Index;
