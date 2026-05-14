import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Card, { CardBody, CardFooter, CardFooterRight } from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import {
	getSponsorshipDetailsAPI,
	TSponsorshipDetails,
	updateSponsorshipStatusAPI,
} from '@lib/api/v2/sponsorship';
import { PostTileWrapper, SponsoredPostOverlay } from '@common/partial/PostTile';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import { hasPermission } from '@common/function/permissionUtils';
import { dashboardPagesMenu } from '../../../../menu';
import { ReviewSection } from './ReviewSection';
import { ReviewRow } from './ReviewRow';
import { BrandHandle } from '../BrandHandle';
import {
	SPONSORSHIP_TYPE_LABELS,
	PAYMENT_TYPE_LABELS,
	ENV_LABELS,
	getApiErrorMessage,
} from '../constants';

interface IReviewProps {
	sponsorshipId: string;
	getStatus: (status: string) => void;
}

type TNamedItem = { _id: string; name: string };

const PlacementEmbedValue = ({
	items,
	allLabel,
}: {
	items: TNamedItem[] | null;
	allLabel: string;
}) => {
	if (items === null) return <span>{allLabel}</span>;
	if (items.length === 0) return <span>—</span>;

	const visible = items.slice(0, 3);
	const remaining = items.length - visible.length;

	return (
		<span>
			{visible.map((item) => item.name).join(', ')}
			{remaining > 0 && (
				<span className='text-primary fw-medium ms-1'>+{remaining} more</span>
			)}
		</span>
	);
};

const SponsorshipReview = ({ sponsorshipId, getStatus }: IReviewProps) => {
	const canEdit = hasPermission('sponsorship', 'edit');
	const router = useBrandRouter();
	const [details, setDetails] = useState<TSponsorshipDetails | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [isActivating, setIsActivating] = useState(false);

	const isResuming = details?.status === 'paused' || details?.status === 'expired';

	const handleGoLive = () => {
		if (!canEdit) return;

		setIsActivating(true);
		updateSponsorshipStatusAPI(sponsorshipId, 'active')
			.then(({ code, data }) => {
				if (code !== 200) {
					const mapped = getApiErrorMessage(data?.code, {
						title: 'Error!',
						subtitle: isResuming
							? 'Failed to resume sponsorship. Try again'
							: 'Failed to schedule sponsorship. Try again',
					});
					showNotification(mapped.title, mapped.subtitle);
					return;
				}
				showNotification(
					'Success!',
					isResuming ? 'Sponsorship resumed' : 'Sponsorship scheduled',
				);
				router.replace(dashboardPagesMenu.monetize.subMenu.sponsorship.path);
			})
			.catch((error) => {
				const mapped = getApiErrorMessage(error?.response?.data?.code, {
					title: 'Error!',
					subtitle: isResuming
						? 'Failed to resume sponsorship. Try again'
						: 'Failed to schedule sponsorship. Try again',
				});
				showNotification(mapped.title, mapped.subtitle);
			})
			.finally(() => {
				setIsActivating(false);
			});
	};

	useEffect(() => {
		if (!sponsorshipId) return;
		setIsLoading(true);
		getSponsorshipDetailsAPI(sponsorshipId)
			.then(({ code, data }) => {
				if (code !== 200) {
					setDetails(null);
					return;
				}
				setDetails(data);
				getStatus(data?.status);
			})
			.catch(() => setDetails(null))
			.finally(() => setIsLoading(false));
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [sponsorshipId]);

	const formatDate = (date: string) => {
		if (!date) return '—';
		return dayjs(date).format('M/D/YYYY');
	};

	const sponsorshipPeriod =
		details?.start_date && details?.end_date
			? `${formatDate(details.start_date)} – ${formatDate(details.end_date)}`
			: '—';

	// const handleBack = () => {
	// 	router.push(
	// 		`../../../../${dashboardPagesMenu.monetize.subMenu.sponsorshipConfigurationContentPriority.path}`,
	// 	);
	// };

	if (isLoading) {
		return (
			<Card stretch className='rounded-1'>
				<CardBody className='d-flex align-items-center justify-content-center'>
					<Spinner className='me-3 ad-card-edit' color='primary' />
				</CardBody>
			</Card>
		);
	}

	if (!details) {
		return (
			<Card stretch className='rounded-1'>
				<CardBody className='d-flex align-items-center justify-content-center'>
					<p className='text-muted'>Failed to load sponsorship details.</p>
				</CardBody>
			</Card>
		);
	}

	const environmentLabel =
		details.environments?.length === 4
			? 'Global / All Environments'
			: details.environments?.map((env) => ENV_LABELS[env] ?? env).join(', ') || '—';

	const getButtonText = (status: string) => {
		switch (status) {
			case 'paused':
			case 'expired':
				return 'Resume Sponsorship';
			case 'live':
				return 'Update Sponsorship';
			default:
				return 'Schedule Sponsored Post';
		}
	};

	return (
		<Card stretch className='rounded-1'>
			<CardBody isScrollable>
				<div className='d-flex flex-column gap-3'>
					<h5 className='fw-semibold fs-18px mb-0'>Review and Confirm Sponsorship</h5>

					{/* Sponsorship Details */}
					<ReviewSection title='SPONSORSHIP DETAILS'>
						<ReviewRow label='Sponsorship Title:'>{details.title || '—'}</ReviewRow>

						<ReviewRow label='Sponsorship Type:'>
							{SPONSORSHIP_TYPE_LABELS[details.type] || details.type || '—'}
						</ReviewRow>

						{details.brands?.length > 0 && (
							<ReviewRow label='Sponsors:'>
								<div className='d-flex align-items-center flex-wrap gap-2'>
									{details.brands.map((brand) => (
										<BrandHandle
											key={brand.brand_seq_id}
											avatar={brand.logo}
											name={brand.name}
											size='md'
										/>
									))}
								</div>
							</ReviewRow>
						)}

						<ReviewRow label='Your Placement:'>
							<PlacementEmbedValue
								items={details.placements}
								allLabel='All Placements'
							/>
						</ReviewRow>
						<ReviewRow label='Your Embed:'>
							<PlacementEmbedValue items={details.embeds} allLabel='All Embeds' />
						</ReviewRow>

						<ReviewRow label='Platform:'>{environmentLabel}</ReviewRow>

						{details.videos?.length > 0 && (
							<ReviewRow label='Sponsored Posts:'>
								<div className='d-flex flex-column gap-2'>
									<div className='d-flex gap-2'>
										{details.videos.slice(0, 4).map((video, index) => {
											const isLast = index === 3;
											const remaining = details.total_videos - 3;
											return (
												<PostTileWrapper
													key={video.uuid}
													thumbnail={video.thumb_url}
													variant='CompactCuratePost'
													showOverlay={isLast && remaining > 0}
													remainingCount={
														isLast && remaining > 0
															? remaining
															: undefined
													}>
													<SponsoredPostOverlay
														postDetails={{
															metadata: {
																description: video.description,
															},
														}}
													/>
												</PostTileWrapper>
											);
										})}
									</div>
									{/* <p className='mb-0 fs-12px text-gray-600'>
										Above videos will appear in all media placements.
									</p> */}
								</div>
							</ReviewRow>
						)}
					</ReviewSection>

					{/* Impression Tracking */}
					<ReviewSection title='IMPRESSION TRACKING'>
						<ReviewRow label='Google Tag Manager ID:'>
							{details.gtm_track_id || '—'}
						</ReviewRow>
						<ReviewRow label='Pixel URL:'>{details.pixel_url || '—'}</ReviewRow>
					</ReviewSection>

					{/* Earnings */}
					<ReviewSection title='EARNINGS'>
						<ReviewRow label='Video View CPM:'>
							{details.video_cpm ? `$${details.video_cpm}` : '—'}
						</ReviewRow>
						<ReviewRow label='Total Sponsorship Budget:'>
							{details.budget ? `$${Number(details.budget).toLocaleString()}` : '—'}
						</ReviewRow>
						<ReviewRow label='Sponsorship Period:'>{sponsorshipPeriod}</ReviewRow>
						<ReviewRow label='Pacing:'>
							{details.pacing === 'asap' ? 'ASAP' : 'Evenly'}
						</ReviewRow>
					</ReviewSection>

					{/* Payments */}
					<ReviewSection title='PAYMENTS'>
						<ReviewRow label='Payment Type:'>
							{(PAYMENT_TYPE_LABELS[details.payment_type] ?? details.payment_type) ||
								'—'}
						</ReviewRow>
					</ReviewSection>
				</div>
			</CardBody>

			<CardFooter className='border-top py-2'>
				<CardFooterRight>
					{/* <Button color='primary' isLink onClick={handleBack}>
						Invite Sponsor
					</Button> */}
					<Button
						color='primary'
						onClick={handleGoLive}
						isDisable={!canEdit || isActivating}>
						{isActivating && <Spinner inButton isSmall />}
						{getButtonText(details?.status)}
					</Button>
				</CardFooterRight>
			</CardFooter>
		</Card>
	);
};

export { SponsorshipReview };
