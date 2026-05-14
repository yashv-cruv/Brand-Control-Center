import Head from 'next/head';
import type { NextPage } from 'next';
import { GenuinLogo } from '@assets/icons/genuinIcons';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Page from '@layout/Page/Page';
import ClaimBrand from '@common/partial/ClaimBrand';

const Index: NextPage = () => {
	return (
		<PageWrapper className='public-page'>
			<Head>
				<title>Invitation</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>
			<Page>
				<GenuinLogo className='logo' redirectTo='/login' />
				<ClaimBrand />
			</Page>
		</PageWrapper>
	);
};

export default Index;
