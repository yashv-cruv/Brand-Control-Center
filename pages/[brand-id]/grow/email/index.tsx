import Head from 'next/head';
import type { NextPage } from 'next';
import { useEffect } from 'react';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Card from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import { useBrandRouter } from '@hooks/useBrandRouter';
import { dashboardPagesMenu } from '../../../../menu';
import EmailSubheader from '../../../_layout/_subheaders/EmailSubheader';

const Index: NextPage = () => {
	const router = useBrandRouter();

	// replace path
	useEffect(() => {
		if (!router.isReady) return;

		if (router.getPathWithoutBrandId() === '/grow/email') {
			router.replace(dashboardPagesMenu.grow.subMenu.emailCommunication.path);
		}
	}, [router]);

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.curate.text}</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>

			<EmailSubheader activeTab='dashboard' />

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
