import { NextPage } from 'next';
import Head from 'next/head';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import { Sponsorship } from '@common/partial/Sponsorship';
import { dashboardPagesMenu } from '../../../../menu';

const Index: NextPage = () => {
	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.monetize.subMenu.sponsorship.text}</title>
			</Head>

			<Page container='fluid' className='pt-2'>
				<Sponsorship />
			</Page>
		</PageWrapper>
	);
};

export default Index;
