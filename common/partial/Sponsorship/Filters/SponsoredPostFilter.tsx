import classNames from 'classnames';
import { FC, useEffect, useMemo, useState } from 'react';

import BrandDestinationList from '@common/partial/Manage/BrandDestinationList';
import CategoriesFilter from '@common/partial/Manage/CategoriesFilter';
import DurationFilter from '@common/partial/Manage/DurationFilter';
import NewCommunitiesFilter from '@common/partial/Manage/NewCommunitiesFilter';
import NewGroupsFilter from '@common/partial/Manage/NewGroupsFilter';
import TopicsFilter from '@common/partial/Manage/TopicsFilter';
import {
	IBrand,
	ICategory,
	ICommunity,
	IDuration,
	IGroup,
	IManageFilter,
	ITopic,
	TOpenedFrom,
} from '@common/partial/Manage/type';

import Button from '@components/bootstrap/Button';

import { associatedBrandsAPI } from '@lib/api/brandsConsumer';
import { getManageFilterAPI } from '@lib/api/manage';
import { useOptionsStore } from '@providers/store';

interface IManageSectionFilter {
	openedFrom: TOpenedFrom;
	filters: IManageFilter;
	setFilters?: React.Dispatch<React.SetStateAction<IManageFilter>>;
	setIsFilterOpen?: React.Dispatch<React.SetStateAction<boolean>>;
	onChange?: (props: IManageFilter) => void;
}

const SponsoredPostFilter: FC<IManageSectionFilter> = ({
	openedFrom,
	filters,
	setFilters,
	setIsFilterOpen,
	onChange,
}) => {
	const TABS: {
		[key: string]: 'Brands' | 'Communities' | 'Groups' | 'Duration' | 'Categories' | 'Topics';
	} = {
		TAB0: 'Brands',
		TAB1: 'Communities',
		TAB2: 'Groups',
		TAB3: 'Duration',
		TAB4: 'Categories',
		TAB5: 'Topics',
	};

	const storeBrand = useOptionsStore((s) => s.brand);

	const [activeTab, setActiveTab] = useState(TABS.TAB0);

	// State for data coming from API
	const [brandsData, setBrandsData] = useState<IBrand[]>([]);

	// State for selected items
	const [selectedBrands, setSelectedBrands] = useState<IBrand[]>([]);
	const [selectedCommunities, setSelectedCommunities] = useState<ICommunity[]>([]);
	const [selectedGroups, setSelectedGroups] = useState<IGroup[]>([]);
	const [selectedDuraitons, setSelectedDurations] = useState<IDuration[]>([]);
	const [selectedCategories, setSelectedCategories] = useState<ICategory[]>([]);
	const [selectedTopics, setSelectedTopics] = useState<ITopic[]>([]);

	// State for loading
	const [isLoading, setIsLoading] = useState<boolean>(true);

	const filtersCountConfig = useMemo((): { [key: string]: number } => {
		return {
			TAB0: selectedBrands.length,
			TAB1: selectedCommunities.length,
			TAB2: selectedGroups.length,
			TAB3: selectedDuraitons.length,
			TAB4: selectedCategories.length,
			TAB5: selectedTopics.length,
		};
	}, [
		selectedBrands.length,
		selectedCategories.length,
		selectedCommunities.length,
		selectedDuraitons.length,
		selectedGroups.length,
		selectedTopics.length,
	]);

	useEffect(() => {
		// Function to fetch data from API
		const fetchFilterData = async () => {
			setIsLoading(true);
			try {
				const [manageResponse, brandsResponse] = await Promise.all([
					getManageFilterAPI({ page_no: 1, limit: 100 }, openedFrom),
					associatedBrandsAPI(),
				]);

				if (brandsResponse && brandsResponse.data) {
					const brands: IBrand[] = (brandsResponse.data as IBrand[]).map((b) => ({
						...b,
						type: 2,
					}));
					if (storeBrand) {
						const currentBrand: IBrand = {
							brand_id: storeBrand.brand_id,
							name: storeBrand.name,
							logo: storeBrand.logo,
							type: 2,
							is_login_brand: true,
							master_user_uuid: storeBrand.master_user_uuid,
						};
						setBrandsData([currentBrand, ...brands]);
					} else {
						setBrandsData(brands);
					}
				}

				if (manageResponse && manageResponse.data) {
					setSelectedBrands(filters.brands || []);
					setSelectedCommunities(filters.communities || []);
					setSelectedGroups(filters.groups || []);
					setSelectedDurations(filters.durations || []);
					setSelectedCategories(filters.categories || []);
					setSelectedTopics(filters.topics || []);
				}
			} catch (error) {
				console.error('Error fetching filter data:', error);
				setBrandsData([]);
			} finally {
				setIsLoading(false);
			}
		};

		// Call the function to fetch data
		fetchFilterData();
	}, [openedFrom, filters, storeBrand]);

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
								durations: selectedDuraitons,
								categories: selectedCategories,
								topics: selectedTopics,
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
								durations: [],
								categories: [],
								topics: [],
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
					{Object.entries(TABS).map(([key, label]) => (
						<Button
							key={key}
							isLink
							className={classNames('w-100 text-start small fw-medium', {
								active: activeTab === label,
							})}
							onClick={() => setActiveTab(label)}>
							<span className='fs-12px fw-medium text-gray-800'>
								{label}
								<span className='text-gray-600'>
									{filtersCountConfig[key] > 0 && ` (${filtersCountConfig[key]})`}
								</span>
							</span>
						</Button>
					))}
				</div>

				{isLoading ? (
					<div className='filter-box-right w-75 d-flex justify-content-center align-items-center'>
						<span>Loading...</span>
					</div>
				) : (
					<>
						{/* TAB1: 'Brands', */}
						{activeTab === TABS.TAB0 && (
							<div
								className='filter-box-right w-75'
								style={{ maxHeight: '500px', width: '1000px' }}>
								<BrandDestinationList
									brands={brandsData}
									selectedBrands={selectedBrands}
									setSelectedBrands={setSelectedBrands}
								/>
							</div>
						)}

						{/* TAB2: 'Communities', */}
						{activeTab === TABS.TAB1 && (
							<div
								className='filter-box-right w-75'
								style={{ maxHeight: '500px', width: '1000px' }}>
								<NewCommunitiesFilter
									openedFrom={openedFrom as 'community' | 'loop' | 'post'}
									selectedCommunities={selectedCommunities}
									setSelectedCommunities={setSelectedCommunities}
								/>
							</div>
						)}

						{/* TAB3: 'Groups', */}
						{activeTab === TABS.TAB2 && (
							<div
								className='filter-box-right w-75'
								style={{ maxHeight: '500px', width: '1000px' }}>
								<NewGroupsFilter
									openedFrom={openedFrom as 'community' | 'loop' | 'post'}
									selectedGroups={selectedGroups}
									setSelectedGroups={setSelectedGroups}
								/>
							</div>
						)}

						{/* TAB4: 'Duration', */}
						{activeTab === TABS.TAB3 && (
							<div
								className='filter-box-right w-75'
								style={{ maxHeight: '500px', width: '1000px' }}>
								<DurationFilter
									selectedDurations={selectedDuraitons}
									setSelectedDurations={setSelectedDurations}
								/>
							</div>
						)}

						{/* TAB5: 'Categories', */}
						{activeTab === TABS.TAB4 && (
							<div
								className='filter-box-right w-75'
								style={{ maxHeight: '500px', width: '1000px' }}>
								<CategoriesFilter
									openedFrom='post'
									selectedCategories={selectedCategories}
									setSelectedCategories={setSelectedCategories}
								/>
							</div>
						)}

						{/* TAB6: 'Topics', */}
						{activeTab === TABS.TAB5 && (
							<div
								className='filter-box-right w-75'
								style={{ maxHeight: '500px', width: '1000px' }}>
								<TopicsFilter
									openedFrom='post'
									selectedTopics={selectedTopics}
									setSelectedTopics={setSelectedTopics}
								/>
							</div>
						)}
					</>
				)}
			</div>
		</>
	);
};

export default SponsoredPostFilter;
