import type { NextPage } from 'next';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import React, { useState } from 'react';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import SubHeader, { SubHeaderLeft } from '@layout/SubHeader/SubHeader';
import Button from '@components/bootstrap/Button';
import Card from '@components/bootstrap/Card';
import { dashboardPagesMenu } from '../../../../menu';
import ModerationLayoutRightSubheader from '../../../_layout/_subheaders/ModerationLayoutRightSubheader';

const Queued = dynamic(async () =>
	import('@common/partial/Moderators/UserRequests/Queued').then((comp) => comp.default),
);
const History = dynamic(async () =>
	import('@common/partial/Moderators/UserRequests/History').then((comp) => comp.default),
);

const Index: NextPage = () => {
	const [activeTab, setActiveTab] = useState<'queued' | 'history'>('queued');

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.moderate.subMenu.userRequests.text}</title>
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
				<ModerationLayoutRightSubheader />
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
