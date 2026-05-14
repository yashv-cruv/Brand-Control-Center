import Button from '@components/bootstrap/Button';
import Card from '@components/bootstrap/Card';
import { generatePath } from '@hooks/useBrandRouter';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Head from 'next/head';
import Link from 'next/link';
import React from 'react';
import { dashboardPagesMenu } from '../../../menu';

const Error = () => {
	return (
		<PageWrapper>
			<Head>
				<title>Not Found</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
				<meta name='description' content='' key='desc' />
			</Head>
			<Page container='fluid'>
				<Card stretch>
					<div className='d-flex flex-column gap-3 align-items-center justify-content-center w-100 h-100'>
						<h1>Oops! Embed Not Found.</h1>
						<Link href={generatePath(dashboardPagesMenu.grow.subMenu.embed.path)}>
							<Button color='primary' isLight>
								Go to List Page
							</Button>
						</Link>
					</div>
				</Card>
			</Page>
		</PageWrapper>
	);
};

export default Error;
