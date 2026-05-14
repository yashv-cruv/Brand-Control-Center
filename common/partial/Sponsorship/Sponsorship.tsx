import React, { useState } from 'react';
import Card, { CardBody } from '@components/bootstrap/Card';
import { TSponsorshipListItem } from '@lib/api/v2/sponsorship';
import { useOptionsStore } from '@providers/store';
import AnalyticsDashboard from '@common/partial/CommonAnalyticsDashboard';
import { SponsorshipSidebar } from './Sidebar';
import { SponsorshipDetailsInitial } from './SponsorshipDetails';

const Sponsorship: React.FC = () => {
	const [sponsorships, setSponsorships] = useState<TSponsorshipListItem[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [selectedSponsorshipId, setSelectedSponsorshipId] = useState('0');

	return (
		<div className='row h-100'>
			<div className='col' style={{ maxWidth: 334 }}>
				<SponsorshipSidebar
					sponsorships={sponsorships}
					setSponsorships={setSponsorships}
					isLoading={isLoading}
					setIsLoading={setIsLoading}
					selectedSponsorshipId={selectedSponsorshipId}
					setSelectedSponsorshipId={setSelectedSponsorshipId}
				/>
			</div>
			<div className='col'>
				{!isLoading && sponsorships.length === 0 ? (
					<SponsorshipDetailsInitial />
				) : (
					<Card stretch className='rounded-1'>
						<CardBody isScrollable>
							<AnalyticsDashboard
								dashboardID='grow-sponsorship'
								urlParams={
									selectedSponsorshipId === '0'
										? {
												brand_id:
													useOptionsStore?.getState()?.brand?.brand_id,
											}
										: { sponsorship_id: selectedSponsorshipId }
								}
								supersetID={process.env.NEXT_PUBLIC_SPONSORSHIP_SUPERSET_ID}
								iframeWrapperStyles={{
									height: 'calc(100vh - 200px)',
									visibility: 'hidden',
								}}
							/>
						</CardBody>
					</Card>
				)}
			</div>
		</div>
	);
};

export { Sponsorship };
