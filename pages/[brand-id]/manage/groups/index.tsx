import React, { useEffect, useMemo, useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Page from '@layout/Page/Page';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Card, { CardActions, CardBody, CardHeader } from '@components/bootstrap/Card';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import { getLoopsAPI } from '@lib/api/manage';
import Spinner from '@components/bootstrap/Spinner';
import SearchInput from '@components/forms/SearchInput';
import PaginationButtons from '@components/PaginationButtons';
import NoResultsState from '@common/partial/CommonNoResult';
import { TPaginationConfig } from '@type/common/pagination-config-type';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import Button from '@components/bootstrap/Button';
import ManageSectionFilter from '@common/partial/Manage/ManageSectionFilter';
import Dropdown, { DropdownToggle, DropdownMenu } from '@components/bootstrap/Dropdown';
import { IBrand, ICommunity, IManageFilter, IOwner } from '@common/partial/Manage/type';
import { getFilterButtonText } from '@common/function/filterText';
import CustomDatePicker from '@common/partial/CustomDatePicker';
import { hasPermission } from '@common/function/permissionUtils';
import EmptyState from '@common/partial/CommonEmptyState';
import { IFetchGroupPayload, IGroup } from '@common/partial/Manage/Groups/type';
import GroupsTable from '@common/partial/Manage/Groups/GroupsTable';
import { useModal } from '../../../../context/modalHandlerContext';
import {
	dateToISOString,
	debounce,
	isoToLocalDateString,
	numberParser,
	validateSortBy,
	validateSortDir,
} from '../../../../helpers';

type TPagination = Omit<TPaginationConfig, 'startDate' | 'endDate'> & {
	startDate: string | undefined;
	endDate: string | undefined;
} & Required<{
		filters: {
			communities: ICommunity[];
			groups: IGroup[];
			owners: IOwner[];
			brands: IBrand[];
		};
	}>;

const searchDebounce = debounce(({ val, updatePagination }) => {
	updatePagination({ pageNo: 1, queryString: val });
}, 400);

// Helper function to check if any filters are active
const hasActiveFilters = (filters: IManageFilter) => {
	return Object.values(filters).some((array) => array.length > 0);
};

const DEFAULT_CONFIG = {
	pageNo: 1,
	limit: 10,
	sortBy: null,
	sortDir: null,
	queryString: '',
	startDate: undefined,
	endDate: undefined,
	filters: { brands: [], communities: [], groups: [], owners: [], monetizations: [] },
};

const queryFilters = (jsonData: any): TPagination['filters'] => {
	try {
		const data = JSON.parse(jsonData);

		if (!data || Object.keys(data).length === 0) {
			return DEFAULT_CONFIG.filters;
		}

		return data;
	} catch (error) {
		return DEFAULT_CONFIG.filters;
	}
};

const parseQuery = (query: Record<string, any>): TPagination => {
	return {
		pageNo: numberParser(query.pageNo, DEFAULT_CONFIG.pageNo) as number,
		limit: numberParser(query.limit, DEFAULT_CONFIG.limit) as number,
		sortBy: (validateSortBy(query.sortBy) as TPagination['sortBy']) || DEFAULT_CONFIG.sortBy,
		sortDir: validateSortDir(query.sortDir) || DEFAULT_CONFIG.sortDir,
		queryString: typeof query.queryString === 'string' ? query.queryString : '',
		startDate: dateToISOString(query.startDate) || DEFAULT_CONFIG.startDate,
		endDate: dateToISOString(query.endDate) || DEFAULT_CONFIG.endDate,
		filters: queryFilters(query?.filters),
	};
};

const Index: NextPage = () => {
	const router = useRouter();
	const { track } = useRudderEvents();
	const { openModal } = useModal();

	/* wait until router is ready */
	const queryState = useMemo(() => {
		if (!router.isReady) return null;
		return parseQuery(router.query);
	}, [router.isReady, router.query]);

	const [groups, setGroups] = useState<IGroup[]>([]);
	const [isFetching, setIsFetching] = useState(true);
	const [totalGroupsCount, setTotalGroupsCount] = useState(0);
	const [searchInputVal, setSearchInputVal] = useState(queryState?.queryString ?? '');
	const [isFilterOpen, setIsFilterOpen] = useState(false);

	// Update pagination in URL
	const updatePagination = (config: Partial<TPagination>) => {
		const updatedConfig = { ...queryState, ...config } as TPagination;

		const nextQuery = {
			pageNo: updatedConfig.pageNo,
			limit: updatedConfig.limit,
			...(updatedConfig.sortBy && { sortBy: updatedConfig.sortBy }),
			...(updatedConfig.sortDir && { sortDir: updatedConfig.sortDir }),
			...(updatedConfig.queryString && { queryString: updatedConfig.queryString }),
			...(updatedConfig.startDate && { startDate: updatedConfig.startDate }),
			...(updatedConfig.endDate && { endDate: updatedConfig.endDate }),
			filters: JSON.stringify(updatedConfig.filters || DEFAULT_CONFIG.filters),
		};

		router.replace(
			{
				pathname: router.pathname,
				query: { ...nextQuery, 'brand-id': router.query['brand-id'] },
			},
			undefined,
			{ shallow: true },
		);
	};

	const handleDateRangeChange = (startDate: Object | undefined, endDate: Object | undefined) => {
		if (startDate instanceof Date) {
			startDate = startDate.toISOString();
		}
		if (endDate instanceof Date) {
			endDate = endDate.toISOString();
		}
		updatePagination({ startDate: startDate as string, endDate: endDate as string, pageNo: 1 });
	};

	const handleSearch = (val: string) => {
		setIsFetching(true);
		setSearchInputVal(val);
		searchDebounce({ val, updatePagination });
		track('LoopSearched', { loop_search: val });
	};

	// Update filters when ManageSectionFilter changes
	const handleFiltersChange = (filtersProps: TPagination['filters']) => {
		// Only update if we have any filters selected
		const hasFilters = Object.values(filtersProps).some((array) => array.length > 0);

		if (hasFilters) {
			// Create a filtered object removing empty arrays
			const activeFilters = Object.entries(filtersProps).reduce(
				(acc: Record<string, any[]>, [key, value]) => {
					if (value.length > 0) {
						acc[key] = value;
					}
					return acc;
				},
				{},
			);

			updatePagination({ filters: activeFilters as TPagination['filters'], pageNo: 1 });
		} else {
			// Clear filters
			updatePagination({ filters: DEFAULT_CONFIG.filters, pageNo: 1 });
		}
	};

	// Build payload for API call
	const buildPayload = () => {
		if (!queryState) return null;

		const payload: IFetchGroupPayload = {
			page_no: queryState.pageNo,
			limit: queryState.limit,
			sort_by: queryState.sortBy,
			sort_dir: queryState.sortDir,
		};

		if (queryState.queryString) {
			payload.query_string = queryState.queryString;
		}

		if (queryState.startDate) {
			payload.start_date = queryState.startDate;
		}

		if (queryState.endDate) {
			payload.end_date = queryState.endDate;
		}

		const { filters } = queryState;

		if (filters?.brands?.length) {
			payload.brand_ids = filters.brands.map((b) => b.brand_id);
		}

		if (filters?.communities?.length) {
			payload.community_ids = filters.communities.map((c) => c.community_id);
		}

		if (filters?.groups?.length) {
			payload.group_ids = filters?.groups?.map((b) => b.chat_id);
		}

		if (filters?.owners?.length) {
			payload.owner_ids = filters.owners.map((o) => o.owner_id);
		}

		return payload;
	};

	useEffect(() => {
		if (!queryState) return;

		setIsFetching(true);
		getLoopsAPI(buildPayload())
			.then(({ code, data }) => {
				if (code === 200) {
					setGroups(data.loops);
					setTotalGroupsCount(data.no_of_data);
				}
			})
			.catch(() => {
				setGroups([]);
				setTotalGroupsCount(0);
			})
			.finally(() => setIsFetching(false));

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [queryState]);

	useEffect(() => {
		return () => {
			setGroups([]);
			setTotalGroupsCount(0);
			setIsFetching(true);
		};
	}, []);

	return (
		<PageWrapper isProtected>
			<Head>
				<title>Manage Groups</title>
			</Head>
			<Page container='fluid'>
				<Card stretch className='rounded-4'>
					{/* Show header when: 
					  - There are search inputs, OR
					  - There are loops to display, OR 
					  - Filters/date ranges are active even with no results */}
					{(searchInputVal !== '' ||
						totalGroupsCount !== 0 ||
						hasActiveFilters(queryState?.filters || DEFAULT_CONFIG.filters) ||
						queryState?.startDate ||
						queryState?.endDate) && (
						<CardHeader>
							<FormGroup style={{ minWidth: '332px' }}>
								<SearchInput
									id='search-input'
									onChange={handleSearch}
									value={searchInputVal}
									placeholder='Search by keyword'
								/>
							</FormGroup>

							<CardActions className='d-flex gap-2'>
								<div className='col-auto'>
									<CustomDatePicker
										// Todo: Remove defined type once change into CustomDatePicker component once changes done into entire project
										initialStartDate={
											isoToLocalDateString(queryState?.startDate) as
												| Date
												| undefined
										}
										initialEndDate={
											isoToLocalDateString(queryState?.endDate) as
												| Date
												| undefined
										}
										onDateRangeChange={handleDateRangeChange}
										placeholder='Select Date Range'
									/>
								</div>
								<Dropdown setIsOpen={setIsFilterOpen} isOpen={isFilterOpen}>
									<DropdownToggle hasIcon={false}>
										<Button icon='FilterAlt' color='primary' isLight>
											{getFilterButtonText(
												queryState?.filters || DEFAULT_CONFIG.filters,
											)}
										</Button>
									</DropdownToggle>
									<DropdownMenu
										size='filter'
										className='p-0'
										isAlignmentEnd
										isCloseAfterLeave={false}>
										<ManageSectionFilter
											openedFrom='loop'
											filters={queryState?.filters || DEFAULT_CONFIG.filters}
											setFilters={(props) =>
												handleFiltersChange(props as TPagination['filters'])
											}
											setIsFilterOpen={setIsFilterOpen}
										/>
									</DropdownMenu>
								</Dropdown>

								<Button
									icon='Add'
									color='primary'
									isLight
									isDisable={!hasPermission('groups', 'create')}
									onClick={() => openModal('group')}>
									New Group
								</Button>
							</CardActions>
						</CardHeader>
					)}

					<CardBody isScrollable className='table-responsive pt-0'>
						{isFetching && (
							<div className='h-100 d-flex justify-content-center align-items-center'>
								<Spinner color='primary' />
							</div>
						)}

						{/* Show No Results when filters are applied but no data found */}
						{!isFetching &&
							groups.length === 0 &&
							(searchInputVal !== '' ||
								hasActiveFilters(queryState?.filters || DEFAULT_CONFIG.filters) ||
								queryState?.startDate ||
								queryState?.endDate) && <NoResultsState />}

						{/* Show Empty View only when no data exists and no filters applied */}
						{!isFetching &&
							totalGroupsCount === 0 &&
							searchInputVal === '' &&
							!hasActiveFilters(queryState?.filters || DEFAULT_CONFIG.filters) &&
							!queryState?.startDate &&
							!queryState?.endDate && (
								<EmptyState
									iconName='Moderators'
									title='There are no groups!'
									subTitle='All available groups will appear here.'
									action={{
										label: 'New Group',
										props: {
											color: 'info',
											isLight: true,
											icon: 'Add',
											isDisable: !hasPermission('groups', 'create'),
											onClick: () => openModal('group'),
										},
									}}
								/>
							)}

						{!isFetching && groups?.length > 0 && (
							<GroupsTable
								data={groups}
								// Todo: Change stat and end date type
								paginationConfig={queryState as TPaginationConfig}
								setPaginationConfig={(newConfig) =>
									updatePagination(newConfig as TPagination)
								}
								deleteGroup={(groupId: string) => {
									setGroups((prev) =>
										prev.filter((group) => group.chat_id !== groupId),
									);
								}}
								onResponse={() => updatePagination(DEFAULT_CONFIG)}
							/>
						)}
					</CardBody>

					{totalGroupsCount !== 0 && queryState && (
						<PaginationButtons
							label='items'
							data={totalGroupsCount}
							setCurrentPage={(pageNo: number) => {
								if (queryState.pageNo === pageNo) return;
								updatePagination({ pageNo });
							}}
							currentPage={queryState?.pageNo}
							perPage={queryState?.limit}
							setPerPage={(limit: number) => {
								updatePagination({ limit, pageNo: DEFAULT_CONFIG.pageNo });
							}}
						/>
					)}
				</Card>
			</Page>
		</PageWrapper>
	);
};

export default Index;
