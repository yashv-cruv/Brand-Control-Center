import { useEffect } from 'react';
import { NextPage, NextPageContext } from 'next';
import Head from 'next/head';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Card, { CardBody } from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import { dashboardPagesMenu } from '../../../../../menu';
import SponsorshipSubheader from '../../../../_layout/_subheaders/SponsorshipSubheader';

type IndexProps = { id: string };

const Index: NextPage<IndexProps> = ({ id }: IndexProps) => {
	const router = useBrandRouter();

	useEffect(() => {
		if (!router.isReady) return;
		router.replace(
			`${dashboardPagesMenu.monetize.subMenu.sponsorship.path}/${id}/configuration`,
		);

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [router.isReady, id]);

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.monetize.subMenu.sponsorship.text}</title>
			</Head>

			<SponsorshipSubheader source='id' sponsorshipId={id} />

			<Page container='fluid' className='pt-2'>
				<Card stretch className='rounded-1 mt-3'>
					<CardBody>
						<div className='h-100 d-flex align-items-center justify-content-center'>
							<Spinner color='primary' />
						</div>
					</CardBody>
				</Card>
			</Page>
		</PageWrapper>
	);
};

Index.getInitialProps = async ({ query }: NextPageContext) => {
	// sanitize query params to always return strings
	const id = Array.isArray(query?.id) ? query.id[0] : query?.id || 'new';
	return { id };
};

export default Index;
