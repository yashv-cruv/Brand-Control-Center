import { useCallback, useEffect, useRef, useState } from 'react';
import { useDebounce } from 'react-use';
import Card, { CardActions, CardBody, CardHeader, CardTitle } from '@components/bootstrap/Card';
import SearchInput from '@components/forms/SearchInput';
import Spinner from '@components/bootstrap/Spinner';
import { sponsoredPostsAPI } from '@lib/api/sponsorship';
import { useOptionsStore } from '@providers/store';
import {
	IBrand,
	ICategory,
	ICommunity,
	IDuration,
	IGroup,
	ITopic,
} from '@common/partial/Manage/type';
import { deleteQueryParams } from '@common/function/handleQueryParam';
import { ContentGrid } from './ContentGrid';
import PostFilters from '../Filters/Filters';

type TPagination = {
	pageNo: number;
	searchQuery: string;
	filters: Partial<{
		brands: IBrand[];
		communities: ICommunity[];
		groups: IGroup[];
		durations: IDuration[];
		categories: ICategory[];
		topics: ITopic[];
	}>;
};

type TSponsoredPost = {
	post_id: string;
	thumbnail_url: string;
	description_text: string;
	description_data: string;
};

interface ISponsoredPostSelector {
	sponsorshipId: string;
	selectedPostIds: string[];
	firstVideoId?: string;
	setSelectedPostIds: React.Dispatch<React.SetStateAction<string[]>>;
	canCreateOrEdit?: boolean;
}

interface IMainComponent {
	sponsoredPosts: Record<string, any>[];
	hasMore: boolean;
	isFetching: boolean;
	loadMorePosts: () => void;
	selectedPostIds: string[];
	setSelectedPostIds: React.Dispatch<React.SetStateAction<string[]>>;
	paginationConfig: TPagination;
	canCreateOrEdit?: boolean;
}

const PAGE_LIMIT = 20;
const DEFAULT_PAGINATION: TPagination = {
	pageNo: 1,
	searchQuery: '',
	filters: { brands: [], communities: [], groups: [], durations: [], categories: [], topics: [] },
};

// Handle different states: loading, no results with/without filters, and results
const MainComponent = ({
	sponsoredPosts,
	hasMore,
	isFetching,
	loadMorePosts,
	selectedPostIds,
	setSelectedPostIds,
	paginationConfig,
	canCreateOrEdit,
}: IMainComponent) => {
	const hasFilterApplied = Object.values(paginationConfig.filters).some(
		(filterArray) => filterArray.length > 0,
	);

	if (isFetching && paginationConfig.pageNo === 1) {
		return (
			<div className='h-100 w-100 d-flex align-items-center justify-content-center'>
				<Spinner color='primary' />
			</div>
		);
	}

	if (
		!isFetching &&
		sponsoredPosts.length === 0 &&
		paginationConfig.pageNo === 1 &&
		(paginationConfig.searchQuery || hasFilterApplied)
	) {
		return (
			<div className='h-100 w-100 d-flex flex-column align-items-center justify-content-center gap-2 bg-gray-100 rounded-1'>
				<p className='fs-14px fw-medium text-gray-900 m-0'>No Posts Found</p>
				<p className='fs-12px text-gray-600 m-0'>
					No posts match the selected filters. Try adjusting or clearing your filters.
				</p>
			</div>
		);
	}

	if (!isFetching && sponsoredPosts.length === 0) {
		return (
			<div className='h-100 w-100 d-flex flex-column align-items-center justify-content-center gap-2 bg-gray-100 rounded-1'>
				<p className='fs-14px fw-medium text-gray-900 m-0'>No Posts Yet</p>
				<p className='fs-12px text-gray-600 m-0'>
					Create a post first to use it as a sponsored post.
				</p>
			</div>
		);
	}

	return (
		<ContentGrid
			posts={sponsoredPosts}
			hasMore={hasMore}
			loading={isFetching}
			getNextPage={loadMorePosts}
			selectedPostIds={selectedPostIds}
			setSelectedPostIds={setSelectedPostIds}
			canCreateOrEdit={canCreateOrEdit}
		/>
	);
};

const SponsoredPostSelector = ({
	sponsorshipId,
	selectedPostIds,
	setSelectedPostIds,
	firstVideoId,
	canCreateOrEdit,
}: ISponsoredPostSelector) => {
	const initializedRef = useRef(true);
	const brandId = useOptionsStore.getState().brand?.brand_id;

	const [paginationConfig, setPaginationConfig] = useState<TPagination>(DEFAULT_PAGINATION);
	const [sponsoredPosts, setSponsoredPosts] = useState<TSponsoredPost[]>([]);
	const [hasMore, setHasMore] = useState(true);
	const [isFetching, setIsFetching] = useState(true);
	const [searchInputValue, setSearchInputValue] = useState('');

	// Helper: normalize filters
	const normalizeFilters = (filters: any) => {
		const getIds = (arr: any[], key: string) => arr?.map((i) => i[key]) ?? [];

		return {
			user_uuid: getIds(filters.brands, 'master_user_uuid'),
			community_uuid: getIds(filters.communities, 'community_id'),
			chat_uuid: getIds(filters.groups, 'chat_id'),
			duration: getIds(filters.durations, 'id'),
			category_ids: getIds(filters.categories, 'category_id'),
			topic_ids: getIds(filters.topics, 'topic_id'),
		};
	};

	const fetchSponsoredPosts = useCallback(
		(config: TPagination) => {
			const payload = {
				brand_id: brandId as number,
				page_no: config.pageNo,
				limit: PAGE_LIMIT,
				...(config.searchQuery && { query_string: config.searchQuery }),
				...(config.filters && { ...normalizeFilters(config.filters) }),
				...(sponsorshipId !== 'new' && { sponsored_id: sponsorshipId }),
				...(firstVideoId && config.pageNo === 1 && { first_video_id: firstVideoId }),
			};

			setIsFetching(true);
			sponsoredPostsAPI(payload)
				.then(({ code, data }) => {
					if (code !== 200) {
						setSponsoredPosts([]);
						return;
					}

					setHasMore(data.videos.length === PAGE_LIMIT);
					if (config.pageNo > 1) {
						setSponsoredPosts((prev) => [...prev, ...data.videos]);
					} else {
						setSponsoredPosts(data.videos);

						// If there's a firstVideoId (from post details "Add Sponsorship" CTA), auto-select that post
						if (firstVideoId) {
							setSelectedPostIds([firstVideoId]);
							deleteQueryParams({ paramsToDelete: ['first_video_id'] }); // Clean up URL after using the param
						}
					}
				})
				.catch((error) => {
					setSponsoredPosts([]);
					console.log('Sponsored posts fetch error::', error);
				})
				.finally(() => {
					initializedRef.current = false;
					setIsFetching(false);
				});
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[brandId, sponsorshipId, firstVideoId],
	);

	// Improved load more function with better error handling
	const loadMorePosts = useCallback(() => {
		if (!hasMore || isFetching) {
			return;
		}

		// Fetch immediately to prevent race conditions
		setPaginationConfig((prev) => ({ ...prev, pageNo: prev.pageNo + 1 }));
	}, [hasMore, isFetching]);

	// Debounce search
	useDebounce(
		() => {
			if (initializedRef.current) return;
			setPaginationConfig((prev) => ({
				...prev,
				pageNo: 1,
				searchQuery: searchInputValue.trim(),
			}));
		},
		500,
		[searchInputValue],
	);

	// Initially trigger API & pagination change
	useEffect(() => {
		fetchSponsoredPosts(paginationConfig);

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [paginationConfig]);

	return (
		<Card stretch className='rounded-1'>
			<CardHeader>
				<CardTitle className='fs-18px fw-semibold'>Select Sponsored Post(s)</CardTitle>
				<CardActions className='d-flex align-items-center gap-1'>
					<SearchInput
						id='search-sponsored-posts'
						value={searchInputValue}
						onChange={setSearchInputValue}
						placeholder='Search keywords'
					/>
					<PostFilters
						onChange={(filters) => {
							setPaginationConfig((prev) => ({ ...prev, pageNo: 1, filters }));
						}}
					/>
				</CardActions>
			</CardHeader>

			<CardBody isScrollable className='pt-1'>
				{initializedRef.current ? (
					<div className='h-100 d-flex flex align-items-center justify-content-center'>
						<Spinner color='primary' />
					</div>
				) : (
					<MainComponent
						sponsoredPosts={sponsoredPosts}
						hasMore={hasMore}
						isFetching={isFetching}
						loadMorePosts={loadMorePosts}
						selectedPostIds={selectedPostIds}
						setSelectedPostIds={setSelectedPostIds}
						paginationConfig={paginationConfig}
						canCreateOrEdit={canCreateOrEdit}
					/>
				)}
			</CardBody>
		</Card>
	);
};

export { SponsoredPostSelector };
