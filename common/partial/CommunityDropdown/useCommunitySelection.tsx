import { useState, useEffect } from 'react';
import { Community } from '@common/partial/CommunityGroup';
import { CommunityGroupMap, CommunityQueryConfig } from '@common/partial/CommunityDropdown/type';
import { getBrandCommunitiesAPI, getBrandCommunitiesDSAPI } from '@lib/api/brand';

interface UseCommunitySelectionProps {
	initialSourceId?: string; // for by default selected and use for the backend api => (sourecePlatform = 'Backend')
	sourceType?: 'List' | 'Embed' | 'Placement'; // use only for the backend api => (sourecePlatform = 'Backend')
	sourecePlatform?: 'Backend' | 'DS';
	limit?: number;
	enabledApiCall?: boolean;
}

export const useCommunitySelection = ({
	initialSourceId,
	sourceType = 'List',
	sourecePlatform = 'Backend',
	limit = 10,
	enabledApiCall,
}: UseCommunitySelectionProps) => {
	const [communities, setCommunities] = useState<Community[]>([]);
	const [communityConfig, setCommunityConfig] = useState<CommunityQueryConfig | null>(null);
	const [selectedCommunityIds, setSelectedCommunityIds] = useState<string[]>([]);
	const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>([]);
	const [communityGroupMapping, setSelectedCommunityGroups] = useState<CommunityGroupMap[]>([]);
	const [noOfCommunities, setNoOfCommunities] = useState(0);
	const [pageNo, setPageNo] = useState(1);
	const [hasMore, setHasMore] = useState(true);
	const [loadingMore, setLoadingMore] = useState(false);
	const [isInitialLoading, setIsInitialLoading] = useState(false);
	const [isSearching, setIsSearching] = useState(false);

	// Fetch communities
	useEffect(() => {
		if (!communityConfig || !hasMore || loadingMore) return;

		const fetchCommunities = async () => {
			try {
				if (pageNo === 1 && !isSearching) {
					setIsInitialLoading(true);
				}

				setLoadingMore(true);

				const fetchAPI =
					sourecePlatform === 'DS' ? getBrandCommunitiesDSAPI : getBrandCommunitiesAPI;

				const res = await fetchAPI({
					...communityConfig,
					page_no: pageNo,
				});

				const data = res?.data?.communities ?? [];
				const totalPages = res?.data?.pagination?.total_pages ?? 1;

				setNoOfCommunities(res?.data?.pagination?.total);
				setCommunities((prev) => [...prev, ...data]);
				setHasMore(pageNo < totalPages);
			} catch (err) {
				console.error('Error fetching communities', err);
			} finally {
				setIsInitialLoading(false);
				setIsSearching(false);
				setLoadingMore(false);
			}
		};

		fetchCommunities();
	}, [communityConfig, pageNo, sourecePlatform]);

	// Reset and set initial config when initialSourceId changes
	useEffect(() => {
		// if (!initialSourceId) return;

		setCommunities([]);
		setPageNo(1);
		setHasMore(true);

		setCommunityConfig({
			page_no: 1,
			limit,
			...(sourecePlatform === 'Backend' && {
				source_id: initialSourceId,
				source_type: sourceType,
			}),
			...(sourecePlatform === 'DS' &&
				initialSourceId && {
					scheduler_id: initialSourceId,
				}),
		});
	}, [initialSourceId, sourceType, limit, sourecePlatform, enabledApiCall]);

	const resetSelection = () => {
		setSelectedCommunityIds([]);
		setSelectedGroupIds([]);
		setSelectedCommunityGroups([]);
		setCommunities([]);
		setCommunityConfig(null);
		setPageNo(1);
		setHasMore(true);
	};

	const onCommunitySearch = (value: string) => {
		setPageNo(1);
		setHasMore(true);
		setCommunities([]);
		setIsSearching(true);

		setCommunityConfig((prev) => {
			if (!prev) return prev;

			if (!value) {
				const { query_string, ...rest } = prev;
				return rest;
			}

			return {
				...prev,
				query_string: value,
			};
		});
	};

	const loadNextPage = () => {
		if (!loadingMore && hasMore) {
			setPageNo((prev) => prev + 1);
		}
	};

	return {
		communities,
		selectedCommunityIds,
		setSelectedCommunityIds,
		selectedGroupIds,
		setSelectedGroupIds,
		communityGroupMapping,
		setSelectedCommunityGroups,
		noOfCommunities,
		onCommunitySearch,
		loadNextPage,
		resetSelection,
		isInitialLoading,
		isSearching,
		loadingMore,
	};
};
