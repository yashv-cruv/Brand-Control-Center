import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import type { NextPage, NextPageContext } from 'next';
import Head from 'next/head';
import Page from '@layout/Page/Page';
import { useBrandRouter } from '@hooks/useBrandRouter';
import PageWrapper from '@layout/PageWrapper/PageWrapper';
import Card, { CardActions, CardBody, CardHeader } from '@components/bootstrap/Card';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';
import SearchInput from '@components/forms/SearchInput';
import PaginationButtons from '@components/PaginationButtons';
import { useManagePostsStore } from '@providers/stores/Manage/posts';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import {
	getConversationVideoCSVAPI,
	getConversationVideoDeleteAPI,
	getPostsAPI,
} from '@lib/api/post';
import Button from '@components/bootstrap/Button';
import EmptyState from '@common/partial/CommonEmptyState';
import ManageSectionFilter from '@common/partial/Manage/ManageSectionFilter';
import Dropdown, { DropdownToggle, DropdownMenu } from '@components/bootstrap/Dropdown';
import showNotification from '@components/extras/showNotification';
import { IManageFilter } from '@common/partial/Manage/type';
import { getFilterButtonText } from '@common/function/filterText';
import CustomDatePicker from '@common/partial/CustomDatePicker';
import { hasPermission } from '@common/function/permissionUtils';
import NoResultsState from '@common/partial/CommonNoResult';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { ViewToggle } from '@common/partial/Manage/Posts';
import { TFetchPostsPayload, TPagination } from '@common/partial/Manage/Posts/types';
import PostsTable from '../../../../common/partial/Manage/Posts/PostsTable';
import PostsCardView from '../../../../common/partial/Manage/Posts/PostsCardView';
import { dashboardPagesMenu, subMenus } from '../../../../menu';
import {
	dateToISOString,
	debounce,
	isoToLocalDateString,
	triggerFileDownload,
	numberParser,
	validateSortBy,
	validateSortDir,
} from '../../../../helpers';

const searchDebounce = debounce(({ val, updatePagination }) => {
	updatePagination({ pageNo: 1, queryString: val });
}, 400);

// Helper function to check if any filters are active
const hasActiveFilters = (filters: IManageFilter) => {
	return Object.values(filters).some((array) => array.length > 0);
};

// Helper function to create a community filter object
const createCommunityFilter = (id: string) => ({
	community_id: id,
	name: `Community ${id}`, // Add required fields to match ICommunity type
	dp_s: '', // Provide default or fetched value for 'dp'
	brand: { name: 'Default Brand', logo: '', brand_seq_id: 0 }, // Provide a default value matching the expected type
});

type IndexProps = { view: string };

const Index: NextPage<IndexProps> = (searchParams) => {
	const { view } = searchParams;
	const { track } = useRudderEvents();
	const router = useBrandRouter();
	const {
		posts,
		setPosts,
		noOfPosts,
		setNoOfPosts,
		isFetching,
		setIsFetching,
		deletePost,
		selectedPostIds,
		clearSelectedPostIds,
	} = useManagePostsStore();

	const DEFAULT_CONFIG: TPagination = {
		pageNo: 1,
		limit: view === 'grid' ? 8 : 10,
		sortBy: null,
		sortDir: null,
		queryString: '',
		startDate: undefined,
		endDate: undefined,
		filters: { communities: [], brands: [], groups: [], owners: [], monetizations: [] },
		view: 'list',
	};

	const queryFilters = (jsonData: any, communityId: string): TPagination['filters'] => {
		let signleCommunity: TPagination['filters']['communities'] = [];

		/**
		 * Handles redirects from the Manage → Communities page when
		 * clicking the Posts count, applying a filter to show posts for
		 * the selected community.
		 */
		if (communityId) {
			signleCommunity = [createCommunityFilter(communityId)];
		}

		try {
			const data = JSON.parse(jsonData);

			if (!data || Object.keys(data).length === 0) {
				return { ...DEFAULT_CONFIG.filters, communities: signleCommunity };
			}

			// return { ...data, communities: [...data.communities, ...signleCommunity] };
			return {
				...DEFAULT_CONFIG.filters,
				...data,
				communities: [...(data.communities || []), ...signleCommunity],
			};
		} catch (error) {
			return { ...DEFAULT_CONFIG.filters, communities: signleCommunity };
		}
	};

	const parseQuery = (query: Record<string, any>): TPagination => {
		return {
			pageNo: numberParser(query.pageNo, DEFAULT_CONFIG.pageNo) as number,
			limit: numberParser(query.limit, DEFAULT_CONFIG.limit) as number,
			sortBy: validateSortBy(query.sortBy) || DEFAULT_CONFIG.sortBy,
			sortDir: validateSortDir(query.sortDir) || DEFAULT_CONFIG.sortDir,
			queryString: typeof query.queryString === 'string' ? query.queryString : '',
			startDate: dateToISOString(query.startDate) || DEFAULT_CONFIG.startDate,
			endDate: dateToISOString(query.endDate) || DEFAULT_CONFIG.endDate,
			filters: queryFilters(query?.filters, query?.community_id),
			view:
				typeof query.view === 'string' && (query.view === 'list' || query.view === 'grid')
					? query.view
					: DEFAULT_CONFIG.view,
		};
	};

	/* wait until router is ready */
	const queryState = useMemo(() => {
		if (!router.isReady) return null;
		return parseQuery(router.query);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [router.isReady, router.query]);

	const [isGridView, setIsGridView] = useState(view === 'grid');
	const [searchInputVal, setSearchInputVal] = useState(queryState?.queryString ?? '');
	const [isFilterOpen, setIsFilterOpen] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [hasMore, setHasMore] = useState(true);
	const [isModalOpen, setIsModalOpen] = useState(false);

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
			view: updatedConfig.view || DEFAULT_CONFIG.view,
		};

		const createPath = router.generatePath(router.getPathWithoutBrandId(), { ...nextQuery });

		router.replace(createPath, undefined, { shallow: true });
	};

	// Flag to prevent duplicate API calls
	const isInitialSetupComplete = useRef(false);

	// Track if API call is in progress
	const apiCallInProgress = useRef(false);

	// AbortController to cancel previous API calls
	const abortControllerRef = useRef<AbortController | null>(null);

	const handleDateRangeChange = (startDate: Object | undefined, endDate: Object | undefined) => {
		if (startDate instanceof Date) {
			startDate = startDate.toISOString();
		}
		if (endDate instanceof Date) {
			endDate = endDate.toISOString();
		}
		updatePagination({ startDate: startDate as string, endDate: endDate as string, pageNo: 1 });
	};
	// Use ref to store timeout for debouncing
	const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

	const handleSearch = (val: string) => {
		// Clear existing timeout
		if (searchTimeoutRef.current) {
			clearTimeout(searchTimeoutRef.current);
		}

		// Cancel any ongoing API call
		if (abortControllerRef.current) {
			abortControllerRef.current.abort();
			apiCallInProgress.current = false;
		}

		setSearchInputVal(val);
		searchDebounce({ val, updatePagination });
		track('PostSearched', { post_search: val });
	};

	const handleViewChange = (viewAction: 'list' | 'grid') => {
		setIsGridView(viewAction === 'grid');
		setPosts([]);
		updatePagination({ pageNo: 1, limit: viewAction === 'list' ? 10 : 8, view: viewAction });
		if (viewAction === 'list') {
			setIsFetching(true);
		}
	};

	const buildPayload = useCallback(() => {
		if (!queryState) return null;

		const payload: TFetchPostsPayload = {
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
			payload.community_ids = filters?.communities?.map((c) => c.community_id);
		}

		if (filters?.owners?.length) {
			payload.owner_ids = filters?.owners?.map((o) => o.owner_id);
		}

		if (filters?.brands?.length) {
			payload.brand_ids = filters?.brands?.map((b) => b.brand_id);
		}

		if (filters?.groups?.length) {
			payload.group_ids = filters?.groups?.map((b) => b.chat_id);
		}

		if (filters?.monetizations?.length) {
			payload.monetizations = filters?.monetizations;
		}
		return payload;
	}, [queryState]);

	// Unified function to fetch posts data
	const fetchPostsData = () => {
		// Cancel previous API call if exists
		if (abortControllerRef.current) {
			abortControllerRef.current.abort();
		}

		// Create new AbortController for this request
		abortControllerRef.current = new AbortController();
		apiCallInProgress.current = true;

		setIsLoading(true);
		getPostsAPI(buildPayload())
			.then(({ code, data }) => {
				if (code !== 200 || !data || !data?.posts) {
					setPosts(isGridView ? posts : []);
					setNoOfPosts(isGridView ? noOfPosts : 0);
					setHasMore(false);
					return;
				}

				if (isGridView) {
					setPosts(
						queryState?.pageNo === 1 ? data.posts : [...posts, ...(data?.posts || [])],
					);
					setHasMore(data.posts.length === queryState?.limit);
				} else {
					setPosts(data.posts);
				}
				setNoOfPosts(data?.no_of_data ?? 0);
			})
			.catch((error) => {
				// Don't update state if request was aborted
				if (error.name === 'AbortError' || error.message === 'canceled') {
					console.log('API call was cancelled');
					return;
				}
				if (isGridView) {
					setHasMore(false);
				} else {
					setPosts([]);
					setNoOfPosts(0);
				}
			})
			.finally(() => {
				setIsFetching(false);
				setIsLoading(false);
				apiCallInProgress.current = false;
				abortControllerRef.current = null;
				isInitialSetupComplete.current = true;
			});
	};

	/**
	 * Download selected conversation videos as a CSV file
	 */
	const [isCSVLoading, setIsCSVLoading] = useState(false);
	const handleDownloadCSV = () => {
		// Show loading state while downloading
		setIsCSVLoading(true);
		getConversationVideoCSVAPI({ video_uuids: selectedPostIds })
			.then((res) => {
				// API response contains raw CSV text
				const csvContent = res;
				// Create a Blob from CSV text
				const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
				// Download to the file
				triggerFileDownload(blob, 'conversation_videos.csv');
				clearSelectedPostIds();
			})
			.catch((error) => {
				showNotification('Error', 'Failed to fetch or download post(s) csv file');
				console.log('Failed fetch or download post video csv:', error);
			})
			.finally(() => {
				// Hide loading state after completion
				setIsCSVLoading(false);
			});
	};

	// Tracks loading state while delete action is in progress
	const [isDeleteLoading, setDeleteLoading] = useState(false);

	/**
	 * Handles deletion of selected posts
	 * - Shows loading indicator
	 * - Simulates delete operation (replace with API call)
	 */
	const handleDeletePost = () => {
		// Enable loading state when delete starts
		setDeleteLoading(true);

		const payload = {
			video_ids: selectedPostIds,
		};

		getConversationVideoDeleteAPI(payload)
			.then((res) => {
				if (res.code === 200) {
					showNotification('Conversation videos deleted successfully', '');

					// Reset pagination
					updatePagination({ pageNo: 1 });

					// Reset posts (important for grid view)
					setPosts([]);

					// Clear selection
					clearSelectedPostIds();

					// Set loader
					setIsFetching(true);

					// more page for grid view
					setHasMore(true);

					setIsModalOpen(false);
				}
			})
			.catch(() => {
				showNotification(
					'Delete failed',
					'Something went wrong while deleting the conversation videos. Please try again.',
				);
			})
			.finally(() => {
				setDeleteLoading(false);
			});
	};

	// Single useEffect to handle initial setup and data fetching
	useEffect(() => {
		// Wait for router to be ready before proceeding
		if (!router.isReady) return;

		// This will run once when the router is ready
		if (!isInitialSetupComplete.current) {
			setIsFetching(true);

			// Make the initial API call
			fetchPostsData();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [router.isReady]);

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

	// Effect to fetch data when pagination config changes
	useEffect(() => {
		// Skip if we're still in initial setup
		if (!isInitialSetupComplete.current) return;

		fetchPostsData();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [queryState]);

	// Clear state on component unmount
	useEffect(() => {
		return () => {
			clearSelectedPostIds();
			setNoOfPosts(0);
			setPosts([]);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	if (!router.isReady || !queryState) {
		return (
			<div className='d-flex align-items-center justify-content-center'>
				<Spinner color='primary' />
			</div>
		);
	}

	return (
		<PageWrapper>
			<Head>
				<title>Manage Posts</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
				/>
			</Head>
			{/* Delete Selected Posts Confirmation Modal */}
			<GenericModal
				isOpen={isModalOpen}
				config={modalConfigs.deletePosts}
				isLoading={isDeleteLoading}
				onClose={() => setIsModalOpen(false)}
				onProceed={() => handleDeletePost()}
			/>
			<Page container='fluid'>
				<Card stretch className='rounded-4'>
					{/* Show header when: 
					  - There are search inputs, OR
					  - There are posts to display, OR 
					  - Filters/date ranges are active even with no results */}
					{(searchInputVal !== '' ||
						noOfPosts !== 0 ||
						hasActiveFilters(queryState?.filters) ||
						queryState.startDate ||
						queryState.endDate) && (
						<CardHeader>
							<FormGroup style={{ minWidth: '332px' }}>
								<SearchInput
									className='align-items-center'
									id='search-input'
									onChange={handleSearch}
									value={searchInputVal}
									placeholder='Search by keyword'
								/>
							</FormGroup>

							<CardActions className='d-flex gap-2 align-items-center'>
								{selectedPostIds.length > 0 ? (
									<>
										<Button
											icon='Delete'
											color='primary'
											isLight
											isDisable={!hasPermission('posts', 'delete')}
											onClick={() => setIsModalOpen(true)}>
											Delete
										</Button>
										<Button
											color='primary'
											isDisable={
												!hasPermission('posts', 'delete') || isCSVLoading
											}
											onClick={handleDownloadCSV}>
											{isCSVLoading ? (
												<Spinner inButton isSmall />
											) : (
												<Icon icon='Download' className='me-2' size='lg' />
											)}
											CSV
										</Button>
									</>
								) : (
									<>
										<div>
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
												<Button
													icon='FilterAlt'
													type='button'
													color='primary'
													isLight
													onClick={() => {}}>
													{getFilterButtonText(
														queryState?.filters ||
															DEFAULT_CONFIG.filters,
													)}
												</Button>
											</DropdownToggle>
											<DropdownMenu
												size='filter'
												className='p-0'
												isAlignmentEnd
												isCloseAfterLeave={false}>
												<ManageSectionFilter
													openedFrom='post'
													filters={
														queryState?.filters ||
														DEFAULT_CONFIG.filters
													}
													setFilters={(props) =>
														handleFiltersChange(
															props as TPagination['filters'],
														)
													}
													setIsFilterOpen={setIsFilterOpen}
												/>
											</DropdownMenu>
										</Dropdown>
										<Button
											icon='Add'
											color='primary'
											isLight
											isDisable={!hasPermission('posts', 'create')}
											onClick={() => {
												router.push(
													dashboardPagesMenu.curate.subMenu.importVideo
														.path,
												);
											}}>
											New Post
										</Button>
									</>
								)}
								<ViewToggle
									handleViewChange={handleViewChange}
									isGridView={isGridView}
								/>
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
							posts.length === 0 &&
							(searchInputVal !== '' ||
								hasActiveFilters(queryState?.filters) ||
								queryState.startDate ||
								queryState.endDate) && <NoResultsState />}

						{/* Show Empty View only when no data exists and no filters applied */}
						{!isFetching &&
							noOfPosts === 0 &&
							searchInputVal === '' &&
							!hasActiveFilters(queryState.filters) &&
							!queryState.startDate &&
							!queryState.endDate && (
								<EmptyState
									iconName='Vibration'
									title='There are no posts!'
									subTitle='All available posts will appear here.'
									action={{
										label: 'New Post',
										props: {
											color: 'info',
											isLight: true,
											icon: 'Add',
											isDisable: !hasPermission('posts', 'create'),
											onClick: () => {
												// window.open(`/${subMenus.importVideo}`, '_blank'),
												router.push(`/${subMenus.importVideo}`);
											},
										},
									}}
								/>
							)}

						{!isFetching && posts?.length > 0 && !isGridView && (
							<PostsTable
								data={posts}
								paginationConfig={queryState}
								setPaginationConfig={updatePagination}
							/>
						)}

						{!isFetching && isGridView && (
							<PostsCardView
								data={posts}
								hasMore={hasMore}
								isLoading={isLoading}
								paginationConfig={queryState}
								setPaginationConfig={updatePagination}
								deletePost={deletePost}
							/>
						)}
					</CardBody>

					{noOfPosts !== 0 && !isGridView && (
						<PaginationButtons
							data={noOfPosts}
							label='items'
							setCurrentPage={(pageNo: number) => {
								if (queryState.pageNo === pageNo) return;
								updatePagination({ pageNo });
							}}
							currentPage={queryState.pageNo}
							perPage={queryState.limit}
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

Index.getInitialProps = async ({ query }: NextPageContext) => {
	const view = Array.isArray(query?.view) ? query.view[0] : query?.view || 'list';
	return { view };
};

export default Index;
