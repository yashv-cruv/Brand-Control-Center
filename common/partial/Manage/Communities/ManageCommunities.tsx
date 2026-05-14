import React, { useEffect, useState } from 'react';
import classNames from 'classnames';
import { useRouter } from 'next/router';
import Card, { CardActions, CardBody, CardHeader } from '@components/bootstrap/Card';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Button from '@components/bootstrap/Button';
import { useManageCommunitiesStore } from '@providers/stores/Manage/communities';
import { getCommunitiesAPI } from '@lib/api/onbordingstep';
import Spinner from '@components/bootstrap/Spinner';
import { assignCommunityPositions } from '@common/function/assignCommunityPositions';
import EmptyState from '@common/partial/CommonEmptyState';
import SearchInput from '@components/forms/SearchInput';
import PaginationButtons from '@components/PaginationButtons';
import NoResultsState from '@common/partial/CommonNoResult';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import Dropdown, { DropdownToggle, DropdownMenu } from '@components/bootstrap/Dropdown';
import ManageSectionFilter from '@common/partial/Manage/ManageSectionFilter';
import CustomDatePicker from '@common/partial/CustomDatePicker';
import { getFilterButtonText } from '@common/function/filterText';
import { hasPermission } from '@common/function/permissionUtils';
import ReorderComponents from '@common/partial/Manage/Communities/ReorderCommunities';
import CommunitiesTable from '@common/partial/Manage/Communities/CommunitiesTable';
import { TPaginationConfig } from '@type/common/pagination-config-type';
import { useModal } from '../../../../context/modalHandlerContext';
import { debounce, isoToLocalDateString } from '../../../../helpers/helpers';
import { TFetchCommunitiesPayload, TPagination } from './type';
import { DEFAULT_CONFIG } from './constants';

const searchDebounce = debounce(({ val, updatePagination }) => {
	updatePagination({ pageNo: 1, queryString: val });
}, 400);

const ManageCommunities = ({ queryState }: { queryState: TPagination }) => {
	const router = useRouter();
	const { track } = useRudderEvents();
	const { openModal } = useModal();
	const {
		communities,
		setCommunities,
		noOfCommunities,
		setNoOfCommunities,
		setPinCommunities,
		pinCommunities,
	} = useManageCommunitiesStore();

	const [isLoading, setIsLoading] = useState(false);
	const [isOpenReorder, setIsOpenReorder] = useState(false);
	const [isFilterOpen, setIsFilterOpen] = useState(false);
	const [searchInputVal, setSearchInputVal] = useState(queryState?.queryString || '');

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

	// Handle date range change from CustomDatePicker
	const handleDateRangeChange = (startDate: Object | undefined, endDate: Object | undefined) => {
		if (startDate instanceof Date) {
			startDate = startDate.toISOString();
		}
		if (endDate instanceof Date) {
			endDate = endDate.toISOString();
		}
		updatePagination({ startDate: startDate as string, endDate: endDate as string, pageNo: 1 });
	};

	// Handle search input change
	const handleSearch = (val: string) => {
		setIsLoading(true);
		setSearchInputVal(val);
		searchDebounce({ val, updatePagination });
		track('CommunitySearched', { community_search: val });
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

		const payload: TFetchCommunitiesPayload = {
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

		if (filters?.communities?.length) {
			payload.community_ids = filters.communities.map((c) => c.community_id);
		}

		if (filters?.owners?.length) {
			payload.owner_ids = filters.owners.map((o) => o.owner_id);
		}

		if (filters?.brands?.length) {
			payload.brand_ids = filters.brands.map((b) => b.brand_id);
		}

		return payload;
	};

	const showHeader =
		(searchInputVal !== '' && noOfCommunities !== 0) ||
		(searchInputVal === '' && noOfCommunities !== 0) ||
		(searchInputVal !== '' && noOfCommunities === 0) ||
		(isLoading && searchInputVal === '' && noOfCommunities === 0);

	// Fetch communities when queryState changes
	useEffect(() => {
		if (!queryState) return;
		setIsLoading(true);
		getCommunitiesAPI(buildPayload())
			.then((data: any) => {
				if (data.code === 200) {
					const modifiedList = assignCommunityPositions(data.data.communities);
					const filteredList = modifiedList.filter((item) => item.position !== null);

					setPinCommunities([...pinCommunities, ...filteredList]);
					setCommunities(modifiedList);
					setNoOfCommunities(data.data.no_of_data);
				}
			})
			.catch(() => {
				setPinCommunities([]);
				setCommunities([]);
				setNoOfCommunities(0);
			})
			.finally(() => setIsLoading(false));

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [queryState]);

	return (
		<>
			{/* REORDER COMMUNITY MODAL */}
			<ReorderComponents
				isOpenModal={isOpenReorder}
				setIsOpenModal={setIsOpenReorder}
				onSuccess={() => updatePagination({ pageNo: 1 })}
			/>

			<Card stretch className='rounded-4'>
				{showHeader && (
					<CardHeader>
						<FormGroup style={{ minWidth: '350px' }}>
							<SearchInput
								id='search-input'
								onChange={handleSearch}
								value={searchInputVal}
								placeholder='Search by keyword'
							/>
						</FormGroup>

						<CardActions className='d-flex gap-2'>
							<div className='col-auto'>
								{/* Todo: Remove defined type once change into CustomDatePicker component once changes done into entire project */}
								<CustomDatePicker
									initialStartDate={
										isoToLocalDateString(queryState.startDate) as
											| Date
											| undefined
									}
									initialEndDate={
										isoToLocalDateString(queryState.endDate) as Date | undefined
									}
									onDateRangeChange={handleDateRangeChange}
									placeholder='Select Date Range'
								/>
							</div>
							<Dropdown setIsOpen={setIsFilterOpen} isOpen={isFilterOpen}>
								<DropdownToggle hasIcon={false}>
									<Button icon='FilterAlt' type='button' color='primary' isLight>
										{getFilterButtonText(queryState.filters)}
									</Button>
								</DropdownToggle>
								<DropdownMenu
									size='filter'
									className='p-0'
									isAlignmentEnd
									isCloseAfterLeave={false}>
									<ManageSectionFilter
										openedFrom='community'
										filters={queryState.filters}
										setFilters={(props) =>
											handleFiltersChange(props as TPagination['filters'])
										}
										setIsFilterOpen={setIsFilterOpen}
									/>
								</DropdownMenu>
							</Dropdown>

							<Button
								className='border-radius-12'
								isLight
								color='primary'
								isDisable={
									!hasPermission('communities', 'edit') ||
									isLoading ||
									noOfCommunities === 0
								}
								onClick={() => {
									setIsOpenReorder(true);
									track('ReorderButtonClicked', {});
								}}>
								Reorder
							</Button>

							<Button
								className='border-radius-12'
								isLight
								icon='Add'
								color='primary'
								isDisable={!hasPermission('communities', 'create')}
								onClick={() => {
									openModal('community');
									track('NewCommunityClicked', {});
								}}>
								New Community
							</Button>
						</CardActions>
					</CardHeader>
				)}

				<CardBody
					isScrollable
					className={classNames({
						'pt-4': noOfCommunities === 0 && searchInputVal === '',
						'pt-0': !isLoading || (noOfCommunities === 0 && searchInputVal === ''),
					})}>
					{isLoading && (
						<div className='h-100 d-flex justify-content-center align-items-center'>
							<Spinner color='primary' />
						</div>
					)}

					{/* No results found */}
					<NoResultsState isShown={communities?.length === 0 && searchInputVal !== ''} />

					{!isLoading && noOfCommunities === 0 && searchInputVal === '' && (
						<EmptyState
							iconName='Groups'
							title='There are no communities!'
							subTitle='All available communities will appear here.'
							action={{
								label: 'New Community',
								props: {
									color: 'info',
									isLight: true,
									icon: 'Add',
									isDisable: !hasPermission('communities', 'create'),
									onClick: () => openModal('community'),
								},
							}}
						/>
					)}

					{!isLoading && communities?.length > 0 && (
						<CommunitiesTable
							// Todo: Change stat and end date type
							paginationConfig={queryState as TPaginationConfig}
							setPaginationConfig={(newConfig) =>
								updatePagination(newConfig as TPagination)
							}
							onResponse={() => updatePagination(DEFAULT_CONFIG)}
						/>
					)}
				</CardBody>

				{noOfCommunities !== 0 && (
					<PaginationButtons
						data={noOfCommunities}
						label='items'
						setCurrentPage={(pageNo: number) => {
							if (queryState.pageNo === pageNo) return;
							updatePagination({ pageNo });
						}}
						currentPage={queryState.pageNo}
						perPage={queryState.limit}
						setPerPage={(limit: number) => {
							updatePagination({ limit, pageNo: 1 });
						}}
					/>
				)}
			</Card>
		</>
	);
};

export default ManageCommunities;
