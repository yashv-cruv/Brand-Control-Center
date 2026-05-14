import { useState, useRef, useMemo, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import classNames from 'classnames';
import { useDebounce } from 'react-use';
import Icon from '@components/icon/Icon';
import { generatePath } from '@hooks/useBrandRouter';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Button from '@components/bootstrap/Button';
import SearchInput from '@components/forms/SearchInput';
import CustomDatePicker from '@common/partial/CustomDatePicker';
import CustomSelect from '@components/CustomSelect';
import { getFilterButtonText } from '@common/function/filterText';
import ManageSectionFilter from '@common/partial/Manage/ManageSectionFilter';
import Dropdown, { DropdownToggle, DropdownMenu } from '@components/bootstrap/Dropdown';
import { IManageFilter } from '@common/partial/Manage/type';
import Tooltips from '@components/bootstrap/Tooltips';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { dashboardPagesMenu } from '../../../../menu';
import { TFilterConfig, useCurateActivity } from '../Context/Activity';
import { getFilterStatusForEvent } from './helpers';

interface IFilterSection {
	viewType?: 'list' | 'grid';
	sourcePage: 'activity' | 'import-video';
	onViewChange: (type: 'list' | 'grid') => void;
	onChangeConfig?: (config: Record<string, any>) => void;
	onSortBy?: (statusFilter: TFilterConfig['statusFilter']) => void;
}

type TDateRange = { startDate: Date | undefined; endDate: Date | undefined };

// Create the initial filter and config based on communityId
const FILTERS_DEFAULT_CONFIG: IManageFilter = {
	brands: [],
	communities: [],
	groups: [],
	owners: [],
	modules: [],
};
const DEFAULT_DATE_RANGE = { startDate: undefined, endDate: undefined };
const BASE_CLASS_NAME = 'navigation-link navigation-link-pill';

const FiltersSection: React.FC<IFilterSection> = ({
	viewType,
	sourcePage,
	onViewChange,
	onChangeConfig,
	onSortBy,
}: IFilterSection) => {
	const router = useRouter();
	const { track } = useRudderEvents();
	const isInitialMount = useRef(true);
	const isGridView = useMemo(() => viewType === 'grid', [viewType]);

	const { filterConfig, setFilterConfig, setFetchingCommunityDetails } = useCurateActivity();

	const [filters, setFilters] = useState<IManageFilter>(FILTERS_DEFAULT_CONFIG);
	const [dateRange, setDateRange] = useState<TDateRange>(DEFAULT_DATE_RANGE);
	const [isFilterOpen, setIsFilterOpen] = useState(false);
	const [searchTerm, setSearchTerm] = useState('');

	const handleViewChange = (e: React.MouseEvent, action: 'list' | 'grid') => {
		e.preventDefault();

		// Track the view change event
		track(action === 'list' ? 'CommunityViewClicked' : 'TaskViewClicked', {
			screen_name: 'Activity',
			status_type: getFilterStatusForEvent(filterConfig.statusFilter),
		});

		// Update URL query params
		router.push(
			{ pathname: router.pathname, query: { ...router.query, view: action } },
			undefined,
			{ shallow: true },
		);

		onViewChange(action);
	};

	const handleDateRangeChange = (startDate: Date | undefined, endDate: Date | undefined) => {
		setDateRange({ startDate, endDate });

		const updatedConfig = { ...filterConfig, fromDate: startDate, toDate: endDate };
		setFilterConfig({ ...updatedConfig });

		if (!isGridView) {
			onChangeConfig?.(updatedConfig);
		}
	};

	const handleDebounceSearch = (query: string) => {
		const updatedFilterConfig = { ...filterConfig, keyword: query, page: 0 };
		setFilterConfig({ ...updatedFilterConfig });

		if (!isGridView) {
			onChangeConfig?.(updatedFilterConfig);
		}
	};

	// Debounce the search input to avoid excessive calls while typing
	useDebounce(
		() => {
			if (isInitialMount.current) return;
			// Don't fire if we have task_id (from URL) - it's a direct link, not a search
			if (filterConfig.task_id) return;
			handleDebounceSearch(searchTerm);
		},
		600,
		[searchTerm],
	);

	const handleFiltersUpdate = (filtersData: Record<string, any>) => {
		const updatedConfig = { ...filterConfig };

		if (filtersData.modules) {
			const moduleIds = filtersData.modules.map((m: any) => m.module_id);
			updatedConfig.importSource = moduleIds;
		}
		setFilterConfig(updatedConfig);
		if (!isGridView) {
			onChangeConfig?.(updatedConfig);
		}
	};

	const handleChangeSortBy = (value: string) => {
		setFilterConfig((previous) => ({
			...previous,
			statusFilter: value as TFilterConfig['statusFilter'],
		}));

		if (!isGridView) {
			// Update URL query params - not using shallow to ensure proper updates
			router.push(
				{ pathname: router.pathname, query: { ...router.query, status: value } },
				undefined,
			);
			onSortBy?.(value as TFilterConfig['statusFilter']);
		}
	};

	useEffect(() => {
		if (!router.isReady) return;

		const { taskId, name } = router.query;

		isInitialMount.current = true;

		// If taskId exists in URL, just set the search term for display
		// The filterConfig.task_id should already be set by the page
		if (typeof taskId === 'string' && typeof name === 'string') {
			setSearchTerm(name);
		} else if (typeof name === 'string') {
			// Normal search flow - update filter config
			const updatedConfig = { ...filterConfig, keyword: name };
			setFilterConfig(updatedConfig);
			setSearchTerm(name);

			if (!isGridView) {
				onChangeConfig?.(updatedConfig);
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [router.isReady]);

	return (
		<>
			<div className='col-auto d-flex gap-3 px-0'>
				<div className='d-flex'>
					<Tooltips title='Community View' className='mb-2'>
						<Link
							href={{
								pathname: router.pathname,
								query: { ...router.query, view: 'list' },
							}}
							shallow
							className={classNames(BASE_CLASS_NAME, 'rounded-start-1', {
								active: !isGridView,
								'bg-gray-100': isGridView,
							})}
							onClick={(e) => handleViewChange(e, 'list')}>
							<span className='navigation-link-info'>
								<Icon className='navigation-icon m-0' icon='Groups' />
							</span>
						</Link>
					</Tooltips>
					<Tooltips title='Task View' className='mb-2'>
						<Link
							href={{
								pathname: router.pathname,
								query: { ...router.query, view: 'grid' },
							}}
							shallow
							className={classNames(BASE_CLASS_NAME, 'rounded-end-1', {
								active: isGridView,
								// 'bg-gray-light-100': !isGridView,
								'bg-gray-100': !isGridView,
							})}
							onClick={(e) => handleViewChange(e, 'grid')}>
							<span className='navigation-link-info'>
								<Icon className='navigation-icon m-0' icon='List' />
							</span>
						</Link>
					</Tooltips>
				</div>
				{sourcePage === 'import-video' && (
					<div className='d-flex align-items-center gap-3 bg-gray-100 ps-3 border-radius-10'>
						<span className='text-gray-600'>Sort by</span>
						<CustomSelect
							options={[
								{ value: 'pending', label: 'Awaiting to post' },
								{ value: 'processing', label: 'Processing' },
								{ value: 'scheduled', label: 'Scheduled to post' },
								{ value: 'approved', label: 'Approved' },
								{ value: 'rejected', label: 'Rejected' },
							]}
							placeholder='Select Size'
							value={filterConfig.statusFilter}
							onChange={(value) => handleChangeSortBy(value as string)}
							borderRadius='0px 12px 12px 0px'
							showSelected
							height='40'
						/>
					</div>
				)}
			</div>
			<div className='col-auto  px-0'>
				<div className='d-flex gap-3'>
					<FormGroup style={{ minWidth: '250px' }}>
						<SearchInput
							id='search-input'
							onChange={(value) => {
								isInitialMount.current = false;
								setSearchTerm(value);

								// Clear task_id when user manually searches
								if (filterConfig.task_id) {
									const updatedConfig = { ...filterConfig };
									// @ts-ignore - we need to delete task_id when user searches manually
									delete updatedConfig.task_id;
									setFilterConfig(updatedConfig);
								}

								if (viewType === 'list') {
									setFetchingCommunityDetails(true);
								}
							}}
							value={searchTerm}
							placeholder='Search by keyword'
						/>
					</FormGroup>
					<div>
						<CustomDatePicker
							initialStartDate={dateRange.startDate}
							initialEndDate={dateRange.endDate}
							onDateRangeChange={handleDateRangeChange}
							placeholder='Date Range'
						/>
					</div>
					<Dropdown setIsOpen={setIsFilterOpen} isOpen={isFilterOpen}>
						<DropdownToggle hasIcon={false}>
							<Button
								icon='FilterAlt'
								type='button'
								color='primary'
								isLight
								onClick={() => {}}>
								{getFilterButtonText(filters)}
							</Button>
						</DropdownToggle>
						<DropdownMenu
							size='filter'
							className='p-0'
							isAlignmentEnd
							isCloseAfterLeave={false}>
							<ManageSectionFilter
								openedFrom='curate'
								filters={filters}
								setFilters={setFilters}
								setIsFilterOpen={setIsFilterOpen}
								onChange={(value) => handleFiltersUpdate(value)}
							/>
						</DropdownMenu>
					</Dropdown>
					{sourcePage === 'activity' && (
						<Button
							icon='Add'
							type='button'
							color='primary'
							onClick={() => {
								router.push(
									generatePath(
										dashboardPagesMenu.curate.subMenu.importVideo.path,
									),
								);
							}}
							style={{ width: '120px' }}>
							New Post
						</Button>
					)}
				</div>
			</div>
		</>
	);
};

export default FiltersSection;
