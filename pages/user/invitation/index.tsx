import type { NextPage } from 'next';
import Head from 'next/head';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import UserInvitation from '@common/partial/UserInvitation';
import { publicPagesMenu } from '../../../menu';

const Index: NextPage = () => {
	return (
		<PageWrapper className='public-page'>
			<Head>
				<title>{publicPagesMenu.userInvitation.text}</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>
			<Page>
				<UserInvitation />
			</Page>
		</PageWrapper>
	);
};

export default Index;
