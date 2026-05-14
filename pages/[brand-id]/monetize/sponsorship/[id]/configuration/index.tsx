import { useEffect, useState } from 'react';
import { NextPage, NextPageContext } from 'next';
import Head from 'next/head';
import dayjs from 'dayjs';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import { getSponsoredDetailsAPI } from '@lib/api/v2/sponsorship';
import Spinner from '@components/bootstrap/Spinner';
import { getAssociateBrandsAPI } from '@lib/api/consumerBrand';
import { getPlacementListAPI } from '@lib/api/placement';
import { getEmbedListAPI } from '@lib/api/embed';
import { INITIAL_VALUES } from '@common/partial/Sponsorship/Forms';
import { hasPermission } from '@common/function/permissionUtils';
import { Configuration } from '@common/partial/Sponsorship/Configuration';
import { dashboardPagesMenu } from '../../../../../../menu';
import SponsorshipSubheader from '../../../../../_layout/_subheaders/SponsorshipSubheader';

type IndexProps = { id: string; firstVideoId: string | undefined };

const Index: NextPage<IndexProps> = ({ id, firstVideoId }: IndexProps) => {
	const [isLoading, setIsLoading] = useState(false);
	const [initialData, setInitialData] = useState(INITIAL_VALUES);

	const fetchSponsorshipDetails = (sponsoredId: string) => {
		setIsLoading(true);
		Promise.all([
			getSponsoredDetailsAPI(sponsoredId),
			getAssociateBrandsAPI({ limit: 1000, page_no: 1 }),
			getPlacementListAPI({ id: sponsoredId, type: 'sponsored' }),
			getEmbedListAPI({ is_mini_object: true, id: sponsoredId, type: 'sponsored' }),
		])
			.then(([sponsoredRes, associateBrandRes, placementRes, embedRes]) => {
				const { code, data } = sponsoredRes;
				if (code !== 200) {
					console.log('Failed to fetch sponsorship details::');
					return;
				}

				const associateBrand =
					associateBrandRes?.data?.brands.find(
						(el: { consumer_brand_id: number; brand_seq_id?: number }) =>
							data?.brand_ids?.includes(el.consumer_brand_id) ||
							data?.brand_ids?.includes(el.brand_seq_id),
					) ?? null;

				const allPlacements = placementRes?.data?.placements ?? [];
				const allEmbeds = embedRes?.data?.embeds ?? [];

				const rawPlacements = data?.placements ?? null;
				const rawEmbeds = data?.embeds ?? null;

				const resolvedPlacements =
					Array.isArray(rawPlacements) && rawPlacements.length > 0
						? allPlacements.filter((p: { _id: string }) =>
								(rawPlacements as string[]).includes(p._id),
							)
						: rawPlacements; // null or []

				const resolvedEmbeds =
					Array.isArray(rawEmbeds) && rawEmbeds.length > 0
						? allEmbeds.filter((e: { _id: string }) =>
								(rawEmbeds as string[]).includes(e._id),
							)
						: rawEmbeds; // null or []

				let brandValue = null;
				if (associateBrand) {
					brandValue = {
						brand_id: associateBrand.consumer_brand_id ?? associateBrand.brand_seq_id,
						name: associateBrand.name,
						nickname: associateBrand.handle,
						logo: associateBrand.dp,
					};
				} else if (data.brands?.[0]) {
					brandValue = {
						brand_id: data.brands[0].brand_seq_id,
						name: data.brands[0].name,
						nickname: '',
						logo: data.brands[0].logo ?? '',
					};
				}

				setInitialData({
					title: data.title,
					type: data.type,
					status: data.status ?? 'draft',
					brand: brandValue,
					placements: data.placements,
					embeds: data.embeds,
					environments: data.environments,
					gtm_track_id: data.gtm_track_id,
					pixel_url: data.pixel_url,
					video_cpm: data.video_cpm,
					budget: data.budget,
					start_date: data.start_date
						? dayjs(data.start_date).format('YYYY-MM-DDTHH:mm')
						: '',
					end_date: data.end_date ? dayjs(data.end_date).format('YYYY-MM-DDTHH:mm') : '',
					pacing: data.pacing,
					payment_type: data.payment_type,
					allow_content_after_takeover: data.allow_content_after_takeover,
					selectedPlacements: resolvedPlacements,
					selectedEmbeds: resolvedEmbeds,
					selectedPostIds: data.videos.map((el: { uuid: string }) => el.uuid),
				});
			})
			.catch((error) => {
				console.log('Failed to fetch sponsorship details::', error);
			})
			.finally(() => {
				setIsLoading(false);
			});
	};

	useEffect(() => {
		if (!id || id === 'new') {
			setInitialData(INITIAL_VALUES);
			return;
		}
		fetchSponsorshipDetails(id);
	}, [id]);

	return (
		<PageWrapper>
			<Head>
				<title>{dashboardPagesMenu.monetize.subMenu.sponsorshipConfiguration.text}</title>
			</Head>

			<SponsorshipSubheader
				sponsorshipId={id}
				source='configuration'
				status={isLoading ? undefined : initialData.status}
			/>

			<Page container='fluid'>
				{isLoading ? (
					<div className='h-100 w-100 d-flex align-items-center justify-content-center'>
						<Spinner color='primary' />
					</div>
				) : (
					<Configuration
						sponsorshipId={id}
						initialFormValue={initialData as any}
						firstVideoId={firstVideoId}
						canCreate={hasPermission('sponsorship', 'create')}
						canEdit={hasPermission('sponsorship', 'edit')}
					/>
				)}
			</Page>
		</PageWrapper>
	);
};

Index.getInitialProps = async ({ query }: NextPageContext) => {
	// sanitize query params to always return strings
	const id = Array.isArray(query?.id) ? query.id[0] : query?.id || 'new';
	const firstVideoId = Array.isArray(query?.first_video_id)
		? query.first_video_id[0]
		: query?.first_video_id;

	return { id, firstVideoId };
};

export default Index;
