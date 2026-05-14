import React, { FC, useEffect, useState } from 'react';
import classNames from 'classnames';
import Button from '@components/bootstrap/Button';
import { getManageFilterAPI } from '@lib/api/manage';
import { PaginationConfigDataLogType } from '@common/partial/DataLogs/type';
import OwnersFilter from './OwnerFilters';
import GroupsFilter from './GroupsFilter';
import BrandDestinationList from './BrandDestinationList';
import CommunitiesFilter from './CommunitiesFilter';
import ModulesFilter from './ModuleFilter';
import { IBrand, ICommunity, IManageFilter, IGroup, IOwner } from './type';
import MonetizationFilter from './MonetizationFilter';

interface IManageSectionFilter {
	openedFrom: 'community' | 'loop' | 'post' | 'curate';
	// eslint-disable-next-line react/no-unused-prop-types
	paginationConfig?: PaginationConfigDataLogType;
	// eslint-disable-next-line react/no-unused-prop-types
	setPaginationConfig?: React.Dispatch<React.SetStateAction<PaginationConfigDataLogType>>;
	filters: IManageFilter;
	setFilters?: React.Dispatch<React.SetStateAction<IManageFilter>>;
	setIsFilterOpen?: React.Dispatch<React.SetStateAction<boolean>>;
	onChange?: (props: IManageFilter) => void;
}

// Initial data has been moved to state variables as they will be populated from API

const ManageSectionFilter: FC<IManageSectionFilter> = ({
	openedFrom,
	filters,
	setFilters,
	setIsFilterOpen,
	// paginationConfig,
	// setPaginationConfig,
	onChange,
}) => {
	const TABS: {
		[key: string]:
			| 'Brands Destination'
			| 'Communities'
			| 'Groups'
			| 'Owners'
			| 'Group Owners'
			| 'Posted By'
			| 'Module'
			| 'Monetization';
	} = {
		TAB0: 'Module',
		TAB1: 'Brands Destination',
		TAB2: 'Communities',
		TAB3: 'Groups',
		TAB4: 'Owners',
		TAB5: 'Monetization',
	};

	// Update TAB4 based on openedFrom value
	function updateTab4(openedFromMenu: 'community' | 'loop' | 'post' | 'curate'): void {
		switch (openedFromMenu) {
			case 'community':
				TABS.TAB4 = 'Owners';
				break;
			case 'loop':
				TABS.TAB4 = 'Group Owners';
				break;
			case 'post':
				TABS.TAB4 = 'Posted By';
				break;
			default:
				TABS.TAB4 = 'Owners';
		}
	}

	updateTab4(openedFrom);
	const [activeTab, setActiveTab] = useState(openedFrom === 'curate' ? TABS.TAB0 : TABS.TAB1);

	// State for data coming from API
	const [brandsData, setBrandsData] = useState<IBrand[]>([]);

	// Modules are static in ModuleFilter but we keep selection in state
	const modulesCount = 3;

	// Stats for showing count in tabs
	const [brandsCount, setBrandsCount] = useState<number>(0);
	const [communitiesCount, setCommunitiesCount] = useState<number>(0);
	const [groupsCount, setGroupsCount] = useState<number>(0);
	const [ownersCount, setOwnersCount] = useState<number>(0);

	// State for selected items
	const [selectedBrands, setSelectedBrands] = useState<IBrand[]>([]);
	const [selectedCommunities, setSelectedCommunities] = useState<ICommunity[]>([]);
	const [selectedGroups, setSelectedGroups] = useState<IGroup[]>([]);
	const [selectedOwners, setSelectedOwners] = useState<IOwner[]>([]);
	const [selectedModules, setSelectedModules] = useState<{ module_id: string; name?: string }[]>(
		[],
	);
	const [selectedMonetization, setSelectedMonetization] = useState<string[]>([]);

	// State for loading
	const [isLoading, setIsLoading] = useState<boolean>(true);

	useEffect(() => {
		// Function to fetch data from API
		const fetchFilterData = async () => {
			setIsLoading(true);
			try {
				const response = await getManageFilterAPI(
					{
						page_no: 1,
						limit: 100,
					},
					openedFrom,
				);
				// Set data from API response
				if (response && response.data) {
					// Set brands data if available
					if (response.data.brands) {
						setBrandsData(response.data.brands);
						setBrandsCount(response.data.no_of_brands);
					}

					// Set communities data if available
					if (response.data.no_of_communities) {
						setCommunitiesCount(response.data.no_of_communities);
					}

					// Set groups data if available
					if (response.data.no_of_groups) {
						setGroupsCount(response.data.no_of_groups);
					}

					// Set owners data if available
					if (response.data.no_of_owners) {
						setOwnersCount(response.data.no_of_owners);
					}

					// Initialize selected values from filters prop
					setSelectedBrands(filters.brands || []);
					setSelectedCommunities(filters.communities || []);
					setSelectedGroups(filters.groups || []);
					setSelectedOwners(filters.owners || []);
					setSelectedModules(filters.modules || []);
					setSelectedMonetization(filters.monetizations || []);
				}
			} catch (error) {
				console.error('Error fetching filter data:', error);
				// Fallback to empty arrays if API fails
				setBrandsData([]);
				// setCommunitiesData([]);
				// setGroupsData([]);
				// setOwnersData([]);
			} finally {
				setIsLoading(false);
			}
		};

		// Call the function to fetch data
		fetchFilterData();
	}, [openedFrom, filters]);

	return (
		<>
			<div className='filter-box-header border-bottom'>
				<span className='small fw-semibold text-gray-800 fs-12px'>Filters</span>
				<div className='d-flex gap-4'>
					<Button
						isLink
						className='text-primary p-0 fw-medium fs-12px'
						onClick={() => {
							setActiveTab(TABS.TAB1);

							const updatedFilter = {
								...filters,
								brands: selectedBrands,
								communities: selectedCommunities,
								groups: selectedGroups,
								owners: selectedOwners,
								modules: selectedModules,
								monetizations: selectedMonetization,
							};
							setFilters?.(updatedFilter);
							onChange?.(updatedFilter);
							setIsFilterOpen?.(false);
						}}>
						Apply
					</Button>
					<Button
						isLink
						className='text-gray-800 p-0 fw-medium fs-12px'
						onClick={() => {
							setActiveTab(TABS.TAB1);
							const updatedFilter = {
								...filters,
								brands: [],
								communities: [],
								groups: [],
								owners: [],
								modules: [],
								monetizations: [],
							};
							setFilters?.(updatedFilter);
							onChange?.(updatedFilter);
							setIsFilterOpen?.(false);
						}}>
						Clear
					</Button>
				</div>
			</div>
			<div className='filter-box-body w-100'>
				<div
					className='filter-box-left bg-light-100'
					style={{
						borderRadius: '0px 0px 0px 16px',
						height: '500px',
						width: '30%',
					}}>
					{openedFrom === 'curate' && (
						<Button
							isLink
							className={classNames('w-100 text-start small fw-medium', {
								active: activeTab === TABS.TAB0,
							})}
							onClick={() => setActiveTab(TABS.TAB0)}>
							<span className='small fw-medium text-gray-800 fs-12px'>
								{TABS.TAB0}
								<span className='text-gray-600'>
									{modulesCount > 0 && ` (${modulesCount})`}
								</span>
							</span>
						</Button>
					)}
					<Button
						isLink
						className={classNames('w-100 text-start small fw-medium', {
							active: activeTab === TABS.TAB1,
						})}
						onClick={() => setActiveTab(TABS.TAB1)}>
						<span className='small fw-medium text-gray-800 fs-12px'>
							{TABS.TAB1}
							<span className='text-gray-600'>
								{brandsCount > 0 && ` (${brandsCount})`}
							</span>
						</span>
					</Button>
					{openedFrom !== 'curate' && (
						<>
							<Button
								isLink
								className={classNames('w-100 text-start small fw-medium', {
									active: activeTab === TABS.TAB2,
								})}
								onClick={() => setActiveTab(TABS.TAB2)}>
								<span className='small fw-medium text-gray-800 fs-12px'>
									{TABS.TAB2}
									<span className='text-gray-600'>
										{communitiesCount > 0 && ` (${communitiesCount})`}
									</span>
								</span>
							</Button>
							{openedFrom !== 'community' && (
								<Button
									isLink
									className={classNames('w-100 text-start small fw-medium', {
										active: activeTab === TABS.TAB3,
									})}
									onClick={() => setActiveTab(TABS.TAB3)}>
									<span className='small fw-medium text-gray-800 fs-12px'>
										{TABS.TAB3}
										<span className='text-gray-600'>
											{groupsCount > 0 && ` (${groupsCount})`}
										</span>
									</span>
								</Button>
							)}
							<Button
								isLink
								className={classNames('w-100 text-start small fw-medium', {
									active: activeTab === TABS.TAB4,
								})}
								onClick={() => setActiveTab(TABS.TAB4)}>
								<span className='small fw-medium text-gray-800 fs-12px'>
									{TABS.TAB4}
									<span className='text-gray-600'>
										{ownersCount > 0 && ` (${ownersCount})`}
									</span>
								</span>
							</Button>
						</>
					)}
					{openedFrom === 'post' && (
						<Button
							isLink
							className={classNames('w-100 text-start small fw-medium', {
								active: activeTab === TABS.TAB5,
							})}
							onClick={() => setActiveTab(TABS.TAB5)}>
							<span className='small fw-medium text-gray-800 fs-12px'>
								{TABS.TAB5}
								<span className='text-gray-600'>(3)</span>
							</span>
						</Button>
					)}
				</div>

				{isLoading ? (
					<div className='filter-box-right w-75 d-flex justify-content-center align-items-center'>
						<span>Loading...</span>
					</div>
				) : (
					<>
						{/* TAB0: 'Module', */}
						{activeTab === TABS.TAB0 && (
							<div
								className='filter-box-right w-75 overflow-y-auto'
								style={{ maxHeight: '500px', width: '1000px' }}>
								<ModulesFilter
									selectedModules={selectedModules}
									setSelectedModules={setSelectedModules}
								/>
							</div>
						)}
						{/* TAB1: 'Brands Destination', */}
						{activeTab === TABS.TAB1 && (
							<div
								className='filter-box-right w-75 overflow-y-auto'
								style={{ maxHeight: '500px', width: '1000px' }}>
								<BrandDestinationList
									// openedFrom={openedFrom as 'community' | 'loop' | 'post'}
									brands={brandsData}
									selectedBrands={selectedBrands}
									setSelectedBrands={setSelectedBrands}
								/>
							</div>
						)}

						{/* TAB2: 'Communities', */}
						{activeTab === TABS.TAB2 && (
							<div
								className='filter-box-right w-75 overflow-y-auto'
								style={{ maxHeight: '500px', width: '1000px' }}>
								<CommunitiesFilter
									openedFrom={openedFrom as 'community' | 'loop' | 'post'}
									totalCommunities={communitiesCount}
									selectedCommunities={selectedCommunities}
									setSelectedCommunities={setSelectedCommunities}
								/>
							</div>
						)}

						{/* TAB3: 'Groups', */}
						{activeTab === TABS.TAB3 && (
							<div
								className='filter-box-right w-75 overflow-y-auto'
								style={{ maxHeight: '500px', width: '1000px' }}>
								<GroupsFilter
									openedFrom={openedFrom as 'community' | 'loop' | 'post'}
									selectedGroups={selectedGroups}
									setSelectedGroups={setSelectedGroups}
									totalGroups={groupsCount}
								/>
							</div>
						)}

						{/* TAB4: 'Owners', */}
						{activeTab === TABS.TAB4 && (
							<div
								className='filter-box-right w-75 overflow-y-auto'
								style={{ maxHeight: '500px', width: '1000px' }}>
								<OwnersFilter
									openedFrom={openedFrom as 'community' | 'loop' | 'post'}
									selectedOwners={selectedOwners}
									setSelectedOwners={setSelectedOwners}
									totalOwners={ownersCount}
								/>
							</div>
						)}

						{/* TAB5: 'Monetization', */}
						{activeTab === TABS.TAB5 && (
							<div
								className='filter-box-right w-75 overflow-y-auto'
								style={{ maxHeight: '500px', width: '1000px' }}>
								<MonetizationFilter
									selected={selectedMonetization}
									setSelected={setSelectedMonetization}
								/>
							</div>
						)}
					</>
				)}
			</div>
		</>
	);
};

export default ManageSectionFilter;
