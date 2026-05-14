'use client';

import React from 'react';
import classNames from 'classnames';
import { TSponsorshipListItem } from '@lib/api/v2/sponsorship';
import { InfiniteScroll } from '@components/InfiniteScroll';
import { GlobalAnalyticsCard, SponsorshipListItem } from './SponsorshipListItem';

interface ISponsorshipListProps {
	sponsorships: TSponsorshipListItem[];
	isLoading?: boolean;
	hasActiveFilters?: boolean;
	selectedSponsorshipId: string;
	setSelectedSponsorshipId: (id: string) => void;
	isPostDetailsPage?: boolean;
	onRefresh?: () => void;
	isMonetizationSection?: boolean;
	hasMore?: boolean;
	loadMore?: () => void;
	isFetchingMore?: boolean;
}

const SponsorshipList: React.FC<ISponsorshipListProps> = ({
	sponsorships,
	isLoading,
	hasActiveFilters,
	selectedSponsorshipId,
	setSelectedSponsorshipId,
	isPostDetailsPage = false,
	onRefresh,
	isMonetizationSection = false,
	hasMore = false,
	loadMore,
	isFetchingMore = false,
}) => {
	const renderContent = () => {
		if (isLoading) {
			return <p className='fs-14px text-gray-600 mt-3'>Loading...</p>;
		}
		if (sponsorships.length === 0 && hasActiveFilters) {
			return <p className='fs-14px text-gray-600 mt-3'>No sponsors match your search.</p>;
		}
		return (
			<InfiniteScroll
				hasNextPage={hasMore}
				getNextPage={loadMore}
				isLoadingNextPage={isFetchingMore}>
				{sponsorships.map((sponsorship) => (
					<SponsorshipListItem
						key={sponsorship._id}
						{...sponsorship}
						isSelected={selectedSponsorshipId === sponsorship._id}
						onSelect={setSelectedSponsorshipId}
						isPostDetailsPage={isPostDetailsPage}
						onRefresh={onRefresh}
						isMonetizationSection={isMonetizationSection}
					/>
				))}
			</InfiniteScroll>
		);
	};

	return (
		<div
			className={classNames('w-100 d-flex align-items-center gap-2', {
				'flex-row overflow-x-scroll mt-3': isPostDetailsPage,
				'flex-column': !isPostDetailsPage,
			})}>
			<GlobalAnalyticsCard
				isSelected={selectedSponsorshipId === '0'}
				onSelect={() => setSelectedSponsorshipId('0')}
				isPostDetailsPage={isPostDetailsPage}
			/>
			{renderContent()}
		</div>
	);
};

export { SponsorshipList };
