import React from 'react';
import type { NextPage, NextPageContext } from 'next';
import Head from 'next/head';
import { generatePath } from '@hooks/useBrandRouter';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader, { SubHeaderLeft } from '@layout/SubHeader/SubHeader';
import Breadcrumb from '@components/bootstrap/Breadcrumb';
import Card, { CardHeader } from '@components/bootstrap/Card';
import ManageBrand from '@common/partial/SocialImport/ManageBrand';
import { dashboardPagesMenu } from '../../../../../../menu';

interface Props {
	communityId?: string;
	groupId?: string;
}

const Index: NextPage = ({ communityId, groupId }: Props) => {
	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.curate.subMenu.socialImport.text}</title>
			</Head>
			<SubHeader className='mt-3 rounded-1'>
				<SubHeaderLeft>
					<Breadcrumb
						list={[
							{
								title: dashboardPagesMenu.curate.subMenu.activity.text,
								to: generatePath(dashboardPagesMenu.curate.subMenu.activity.path),
							},
							{
								title: dashboardPagesMenu.curate.subMenu.importVideo.text,
								to: generatePath(
									dashboardPagesMenu.curate.subMenu.importVideo.path,
								),
							},
							{ title: dashboardPagesMenu.curate.subMenu.socialImport.text, to: '' },
						]}
					/>
				</SubHeaderLeft>
			</SubHeader>
			<Page container='fluid'>
				<Card
					className='rounded-1 mb-0'
					style={{
						height: 'calc(100% - 15px)',
					}}>
					<CardHeader className='border-2 border-bottom'>
						<h5 className='mb-0 fs-18px fw-semibold'>
							Import Content from Social Handles
						</h5>
					</CardHeader>
					<ManageBrand communityId={communityId} groupId={groupId} />
				</Card>
			</Page>
		</PageWrapper>
	);
};

// Fetch query params using getInitialProps
Index.getInitialProps = async (context: NextPageContext) => {
	const { query } = context;
	const communityId = Array.isArray(query.communityId)
		? query.communityId[0]
		: (query.communityId ?? '');
	const groupId = Array.isArray(query.groupId) ? query.groupId[0] : (query.groupId ?? '');

	return { communityId, groupId };
};

export default Index;
