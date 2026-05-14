import React from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Page from '@layout/Page/Page';
import SignUp from '@common/partial/SignUp';

const Index: NextPage = () => {
	return (
		<PageWrapper className='public-page'>
			<Head>
				<title>Create Account</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>
			<Page>
				<SignUp />
			</Page>
		</PageWrapper>
	);
};

export default Index;
