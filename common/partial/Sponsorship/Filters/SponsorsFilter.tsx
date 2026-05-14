import classNames from 'classnames';
import { Dispatch, FC, SetStateAction, useEffect, useState } from 'react';

import BrandDestinationList from '@common/partial/Manage/BrandDestinationList';

import Button from '@components/bootstrap/Button';

import { getManageFilterAPI } from '@lib/api/manage';

import CheckboxFilter, { STATUS_OPTIONS, SPONSORSHIP_OPTIONS } from './CheckboxFilter';
import { IBrand, ISponsorshipFilters } from './types';

const FILTER_BOX_HEIGHT = '300px';

interface ISponsorsFilter {
	filters: ISponsorshipFilters;
	setFilters?: Dispatch<SetStateAction<ISponsorshipFilters>>;
	setIsFilterOpen?: Dispatch<SetStateAction<boolean>>;
	onChange?: (props: ISponsorshipFilters) => void;
}

const SponsorsFilter: FC<ISponsorsFilter> = ({
	filters,
	setFilters,
	setIsFilterOpen,
	onChange,
}) => {
	const TABS = {
		TAB0: 'Status' as const,
		TAB1: 'Brands' as const,
		TAB2: 'Sponsorship' as const,
	};

	const [activeTab, setActiveTab] = useState<(typeof TABS)[keyof typeof TABS]>(TABS.TAB0);

	const [brandsData, setBrandsData] = useState<IBrand[]>([]);

	const [selectedBrands, setSelectedBrands] = useState<IBrand[]>([]);
	const [selectedStatus, setSelectedStatus] = useState<string[]>([]);
	const [selectedSponsorship, setSelectedSponsorship] = useState<string[]>([]);

	const [isLoading, setIsLoading] = useState<boolean>(true);

	useEffect(() => {
		const fetchFilterData = async () => {
			setIsLoading(true);
			try {
				const response = await getManageFilterAPI({ page_no: 1, limit: 100 }, 'post');
				if (response?.data) {
					if (response.data.brands) {
						setBrandsData(response.data.brands);
					}
					setSelectedBrands(filters.brands || []);
					setSelectedStatus(filters.status || []);
					setSelectedSponsorship(filters.sponsorship || []);
				}
			} catch (error) {
				console.error('Error fetching filter data:', error);
				setBrandsData([]);
			} finally {
				setIsLoading(false);
			}
		};

		fetchFilterData();
	}, [filters]);

	const handleApply = () => {
		const updatedFilter = {
			...filters,
			brands: selectedBrands,
			status: selectedStatus,
			sponsorship: selectedSponsorship,
		};
		setFilters?.(updatedFilter);
		onChange?.(updatedFilter);
		setIsFilterOpen?.(false);
	};

	const handleClear = () => {
		setSelectedBrands([]);
		setSelectedStatus([]);
		setSelectedSponsorship([]);
		const updatedFilter = { ...filters, brands: [], status: [], sponsorship: [] };
		setFilters?.(updatedFilter);
		onChange?.(updatedFilter);
		setIsFilterOpen?.(false);
	};

	return (
		<>
			<div className='filter-box-header border-bottom'>
				<span className='small fw-semibold text-gray-800 fs-12px'>Filters</span>
				<div className='d-flex gap-4'>
					<Button
						isLink
						className='text-primary p-0 fw-medium fs-12px'
						onClick={handleApply}>
						Apply
					</Button>
					<Button
						isLink
						className='text-gray-800 p-0 fw-medium fs-12px'
						onClick={handleClear}>
						Clear
					</Button>
				</div>
			</div>
			<div className='filter-box-body w-100'>
				<div
					className='filter-box-left bg-light-100 flex-shrink-0'
					style={{
						borderRadius: '0px 0px 0px 16px',
						height: FILTER_BOX_HEIGHT,
						width: '30%',
					}}>
					<Button
						isLink
						className={classNames('w-100 text-start small fw-medium', {
							active: activeTab === TABS.TAB0,
						})}
						onClick={() => setActiveTab(TABS.TAB0)}>
						<span className='small fw-medium text-gray-800 fs-12px'>
							{TABS.TAB0}
							{selectedStatus.length > 0 && (
								<span className='text-gray-600'> ({selectedStatus.length})</span>
							)}
						</span>
					</Button>
					<Button
						isLink
						className={classNames('w-100 text-start small fw-medium', {
							active: activeTab === TABS.TAB1,
						})}
						onClick={() => setActiveTab(TABS.TAB1)}>
						<span className='small fw-medium text-gray-800 fs-12px'>
							{TABS.TAB1}
							{selectedBrands.length > 0 && (
								<span className='text-gray-600'> ({selectedBrands.length})</span>
							)}
						</span>
					</Button>
					<Button
						isLink
						className={classNames('w-100 text-start small fw-medium', {
							active: activeTab === TABS.TAB2,
						})}
						onClick={() => setActiveTab(TABS.TAB2)}>
						<span className='small fw-medium text-gray-800 fs-12px'>
							{TABS.TAB2}
							{selectedSponsorship.length > 0 && (
								<span className='text-gray-600'>
									{' '}
									({selectedSponsorship.length})
								</span>
							)}
						</span>
					</Button>
				</div>

				{isLoading ? (
					<div className='filter-box-right d-flex justify-content-center align-items-center flex-grow-1'>
						<span>Loading...</span>
					</div>
				) : (
					<>
						{activeTab === TABS.TAB0 && (
							<div
								className='filter-box-right overflow-y-auto flex-grow-1'
								style={{ maxHeight: FILTER_BOX_HEIGHT }}>
								<CheckboxFilter
									options={STATUS_OPTIONS}
									selected={selectedStatus}
									setSelected={setSelectedStatus}
								/>
							</div>
						)}
						{activeTab === TABS.TAB1 && (
							<div
								className='filter-box-right overflow-y-auto flex-grow-1'
								style={{ maxHeight: FILTER_BOX_HEIGHT }}>
								<BrandDestinationList
									// openedFrom='post'
									brands={brandsData}
									selectedBrands={selectedBrands}
									setSelectedBrands={setSelectedBrands}
								/>
							</div>
						)}
						{activeTab === TABS.TAB2 && (
							<div
								className='filter-box-right overflow-y-auto flex-grow-1'
								style={{ maxHeight: FILTER_BOX_HEIGHT }}>
								<CheckboxFilter
									options={SPONSORSHIP_OPTIONS}
									selected={selectedSponsorship}
									setSelected={setSelectedSponsorship}
								/>
							</div>
						)}
					</>
				)}
			</div>
		</>
	);
};

export default SponsorsFilter;
