import React from 'react';
import Link from 'next/link';
import Button from '@components/bootstrap/Button';
import Card from '@components/bootstrap/Card';
import Page from '@layout/Page/Page';
import { generatePath } from '@hooks/useBrandRouter';
import { dashboardPagesMenu } from '../../../../menu';

const Error = () => {
	return (
		<Page container='fluid'>
			<Card stretch>
				<div className='d-flex flex-column gap-3 align-items-center justify-content-center w-100 h-100'>
					<h1>Oops! Post Not Found.</h1>
					<Link href={generatePath(dashboardPagesMenu.curate.path)}>
						<Button color='info' isLight>
							Go to Posts
						</Button>
					</Link>
				</div>
			</Card>
		</Page>
	);
};

export default Error;
