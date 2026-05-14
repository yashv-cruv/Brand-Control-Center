'use client';

import React, { useCallback, useEffect, useState } from 'react';

import { useBrandRouter } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import Card, { CardActions, CardBody, CardHeader, CardTitle } from '@components/bootstrap/Card';
import Dropdown, { DropdownMenu, DropdownToggle } from '@components/bootstrap/Dropdown';
import SearchInput from '@components/forms/SearchInput';

import {
	getSponsorshipsListAPI,
	sponsorshipDownloadAPI,
	TSponsorshipListItem,
} from '@lib/api/v2/sponsorship';
import showNotification from '@components/extras/showNotification';
import { hasPermission } from '@common/function/permissionUtils';

import useDebounce from '../../../../hooks/useDebounce';
import { dashboardPagesMenu } from '../../../../menu';
import SponsorsFilter from '../Filters/SponsorsFilter';
import { ISponsorshipFilters } from '../Filters/types';

import { SponsorshipList } from './SponsorshipList';

const PAGE_LIMIT = 10;

type TSponsorshipSidebarProps = {
	sponsorships: TSponsorshipListItem[];
	setSponsorships: (sponsorships: TSponsorshipListItem[]) => void;
	isLoading: boolean;
	setIsLoading: (loading: boolean) => void;
	selectedSponsorshipId: string;
	setSelectedSponsorshipId: (id: string) => void;
};

const SponsorshipSidebar: React.FC<TSponsorshipSidebarProps> = ({
	sponsorships,
	setSponsorships,
	isLoading,
	setIsLoading,
	selectedSponsorshipId,
	setSelectedSponsorshipId,
}) => {
	const router = useBrandRouter();

	const [filterOpen, setFilterOpen] = useState(false);
	const [filters, setFilters] = useState<ISponsorshipFilters>({
		brands: [],
		status: [],
		sponsorship: [],
	});
	const [searchQuery, setSearchQuery] = useState('');
	const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
	const [total, setTotal] = useState(0);
	const [currentPage, setCurrentPage] = useState(1);
	const [hasMore, setHasMore] = useState(false);
	const [isFetchingMore, setIsFetchingMore] = useState(false);

	const debouncedSetSearch = useDebounce((val: string) => setDebouncedSearchQuery(val), 400);

	const buildPayload = useCallback(
		(page: number) => ({
			page,
			limit: PAGE_LIMIT,
			...(debouncedSearchQuery && { query_string: debouncedSearchQuery }),
			...(filters.sponsorship.length > 0 && { types: filters.sponsorship }),
			...(filters.status.length > 0 && { statuses: filters.status }),
			...(filters.brands.length > 0 && {
				brand_ids: filters.brands.map((b) => b.brand_id),
			}),
		}),
		[debouncedSearchQuery, filters],
	);

	const fetchSponsorships = useCallback(async () => {
		setIsLoading(true);
		try {
			const response = await getSponsorshipsListAPI(buildPayload(1));
			setSponsorships(response.sponsored ?? []);
			setTotal(response.totalDocs ?? 0);
			setCurrentPage(1);
			setHasMore((response.sponsored ?? []).length === PAGE_LIMIT);
		} catch {
			// error handled inside API function
		} finally {
			setIsLoading(false);
		}
	}, [buildPayload]);

	const loadMore = useCallback(async () => {
		if (!hasMore || isFetchingMore) return;
		setIsFetchingMore(true);
		try {
			const nextPage = currentPage + 1;
			const response = await getSponsorshipsListAPI(buildPayload(nextPage));
			const newItems = response.sponsored ?? [];
			setSponsorships([...sponsorships, ...newItems]);
			setCurrentPage(nextPage);
			setHasMore(newItems.length === PAGE_LIMIT);
		} catch {
			// error handled inside API function
		} finally {
			setIsFetchingMore(false);
		}
	}, [hasMore, isFetchingMore, currentPage, sponsorships, buildPayload]);

	useEffect(() => {
		fetchSponsorships();
	}, [fetchSponsorships]);

	const hasActiveFilters =
		!!debouncedSearchQuery ||
		filters.brands.length > 0 ||
		filters.status.length > 0 ||
		filters.sponsorship.length > 0;

	return (
		<Card stretch className='rounded-1'>
			<CardHeader className='flex-column gap-3'>
				<div className='w-100 d-flex align-items-center justify-content-between'>
					<CardTitle className='fs-16px fw-semibold'>
						Sponsorships{' '}
						{total > 0 ? (
							<span className='fs-12px fw-normal text-gray-600'>({total})</span>
						) : (
							''
						)}
					</CardTitle>
					{sponsorships.length > 0 && (
						<CardActions>
							<Button
								icon='Download'
								color='primary'
								isLight
								onClick={() => {
									showNotification('Success!', 'CSV download started');
									sponsorshipDownloadAPI()
										.then(() => {
											showNotification(
												'Success!',
												'CSV downloaded successfully',
											);
										})
										.catch(() => {
											showNotification(
												'Error!',
												'Failed to download CSV. Try again',
											);
										});
								}}
							/>
						</CardActions>
					)}
				</div>
				<div className='w-100 d-flex align-items-center gap-2'>
					<SearchInput
						id='sponsorships-search'
						value={searchQuery}
						onChange={(val: string) => {
							setSearchQuery(val);
							debouncedSetSearch(val);
						}}
						placeholder='Search by Name'
					/>
					<div className='position-relative flex-shrink-0'>
						{hasActiveFilters && (
							<span
								className='position-absolute bg-primary-subtle rounded-circle border border-1 border-light'
								style={{ width: 8, height: 8, top: 1, right: 1, zIndex: 1 }}
							/>
						)}
						<Dropdown isOpen={filterOpen} setIsOpen={setFilterOpen}>
							<DropdownToggle hasIcon={false}>
								<Button icon='FilterAlt' color='primary' />
							</DropdownToggle>
							<DropdownMenu size='xxxl' className='p-0' isCloseAfterLeave={false}>
								<SponsorsFilter
									filters={filters}
									setFilters={(newFilters) => {
										setFilters(newFilters);
									}}
									setIsFilterOpen={setFilterOpen}
								/>
							</DropdownMenu>
						</Dropdown>
					</div>
				</div>
				<Button
					color='primary'
					icon='Add'
					className='w-100'
					onClick={() => {
						router.push(
							`${dashboardPagesMenu.monetize.subMenu.sponsorship.path}/new/configuration`,
						);
					}}
					isDisable={!hasPermission('sponsorship', 'create')}>
					New Sponsorship
				</Button>
			</CardHeader>
			<CardBody isScrollable className='pt-0'>
				<SponsorshipList
					sponsorships={sponsorships}
					isLoading={isLoading}
					hasActiveFilters={hasActiveFilters}
					selectedSponsorshipId={selectedSponsorshipId}
					setSelectedSponsorshipId={setSelectedSponsorshipId}
					onRefresh={fetchSponsorships}
					hasMore={hasMore}
					loadMore={loadMore}
					isFetchingMore={isFetchingMore}
				/>
			</CardBody>
		</Card>
	);
};

export { SponsorshipSidebar };
