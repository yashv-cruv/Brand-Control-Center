import type { NextPage } from 'next';
import Head from 'next/head';
import React, { useState } from 'react';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader, { SubHeaderLeft } from '@layout/SubHeader/SubHeader';
import Button from '@components/bootstrap/Button';
import Card from '@components/bootstrap/Card';
import Queued from '@common/partial/Moderators/ContentModeration/Queued';
import History from '@common/partial/Moderators/ContentModeration/History';
import { dashboardPagesMenu } from '../../../../menu';

const Index: NextPage = () => {
	const [activeTab, setActiveTab] = useState<'queued' | 'history'>('queued');
	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.moderate.subMenu.contentModeration.text}</title>
			</Head>
			<SubHeader className='rounded shadow-sm'>
				<SubHeaderLeft className='button-tabs'>
					<Button
						type='button'
						color='primary'
						isActive={activeTab === 'queued'}
						isLight={activeTab === 'history'}
						onClick={() => setActiveTab('queued')}>
						Queued
					</Button>
					<Button
						type='button'
						color='primary'
						isActive={activeTab === 'history'}
						isLight={activeTab === 'queued'}
						onClick={() => setActiveTab('history')}>
						History
					</Button>
				</SubHeaderLeft>
			</SubHeader>

			<Page container='fluid'>
				<Card stretch className='rounded-1'>
					{activeTab === 'queued' && <Queued />}
					{activeTab === 'history' && <History />}
				</Card>
			</Page>
		</PageWrapper>
	);
};

export default Index;
