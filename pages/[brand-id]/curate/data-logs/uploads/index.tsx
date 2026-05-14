import React from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import UploadsLogs from '@common/partial/EngageEngine/DataLogs/Uploads/UploadsLogs';
import { dashboardPagesMenu } from '../../../../../menu';
import DataLogsSubheader from '../../../../_layout/_subheaders/DataLogsSubheader';

const Index: NextPage = () => {
	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.curate.subMenu.dlUploads.text}</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>

			<DataLogsSubheader activeTab='uploads' />

			<Page container='fluid' className='pt-0'>
				<UploadsLogs />
			</Page>
		</PageWrapper>
	);
};

export default Index;
