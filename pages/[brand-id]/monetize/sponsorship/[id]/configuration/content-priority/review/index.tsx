import { NextPage, NextPageContext } from 'next';
import Head from 'next/head';
import { useState } from 'react';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import { SponsorshipReview } from '@common/partial/Sponsorship/Review';
import { dashboardPagesMenu } from '../../../../../../../../menu';
import SponsorshipSubheader from '../../../../../../../_layout/_subheaders/SponsorshipSubheader';

type IndexProps = { id: string };

const Index: NextPage<IndexProps> = ({ id }: IndexProps) => {
	const [status, setStatus] = useState(undefined);

	return (
		<PageWrapper>
			<Head>
				<title>
					{
						dashboardPagesMenu.monetize.subMenu
							.sponsorshipConfigurationContentPriorityReview.text
					}
				</title>
			</Head>

			<SponsorshipSubheader sponsorshipId={id} status={status} source='review' />

			<Page container='fluid'>
				<SponsorshipReview
					sponsorshipId={id}
					getStatus={(sponsorshipStatus) => setStatus(sponsorshipStatus as any)}
				/>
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
