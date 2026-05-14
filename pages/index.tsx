import React, { useEffect } from 'react';
import Head from 'next/head';
import type { NextPage } from 'next';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Page from '@layout/Page/Page';
import Spinner from '@components/bootstrap/Spinner';
import { useBrandRouter } from '@hooks/useBrandRouter';

const Index: NextPage = () => {
	const router = useBrandRouter();

	useEffect(() => {
		if (!router.isReady) return;
		// !Temporary redirect to home page but needs to go to based on brand permissions
		// TODO: Update redirect logic based on brand permissions
		router.replace('/');
	}, [router]);

	return (
		<PageWrapper>
			<Head>
				<title>Home</title>
			</Head>

			<Page container='fluid'>
				<div className='h-100 d-flex align-items-center justify-content-center'>
					<Spinner color='primary' />
				</div>
			</Page>
		</PageWrapper>
	);
};

export default Index;
