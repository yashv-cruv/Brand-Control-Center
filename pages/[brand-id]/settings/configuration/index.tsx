import React, { useRef, useState } from 'react';
import type { NextPage } from 'next';
import Card, { CardBody } from '@components/bootstrap/Card';
import PresetListHeader from '@common/partial/Settings/AdConfiguration/Presets/PresetListHeader';
import PresetListContent from '@common/partial/Settings/AdConfiguration/Presets/PresetListContent';
import {
	IPresetFilterValues,
	IPresetFilters,
	IPresetListItem,
} from '@common/partial/Settings/AdConfiguration/Presets/types';
import { getMonetizationPresetsAPI } from '@lib/api/v2/presets';
import SettingsLayout from '../Layout';

type IndexProps = { searchQuery: string };

export type { IPresetFilters };

const PAGE_LIMIT = 10;

const initialFilters: IPresetFilters = {
	platform: [],
	placements: [],
	embeds: [],
	adsType: [],
};

const initialFilterValues: IPresetFilterValues = {
	platforms: [],
	adTypes: [],
	placements: [],
	embeds: [],
};

const toPresetFilters = (values: IPresetFilterValues): IPresetFilters => ({
	platform: values.platforms.map((p) => p.value),
	adsType: values.adTypes.map((t) => t.value),
	placements: values.placements.map((p) => p._id),
	embeds: values.embeds.map((e) => e._id),
});

const ElementsPage: NextPage<IndexProps> = ({ searchQuery }: { searchQuery: string }) => {
	const [searchInputVal, setSearchInputVal] = useState(searchQuery);
	const [presets, setPresets] = useState<IPresetListItem[]>([]);
	const [isFetching, setIsFetching] = useState(false);
	const [isLoadingMore, setIsLoadingMore] = useState(false);
	const [hasNextPage, setHasNextPage] = useState(false);
	const [page, setPage] = useState(1);
	const [isFilterOpen, setIsFilterOpen] = useState(false);
	const [filters, setFilters] = useState<IPresetFilters>(initialFilters);
	const [filterValues, setFilterValues] = useState<IPresetFilterValues>(initialFilterValues);

	const searchRef = useRef(searchQuery);
	const filtersRef = useRef(filters);
	const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

	const fetchPage = (
		pageNo: number,
		search: string,
		activeFilters: IPresetFilters,
		append: boolean,
	) => {
		if (pageNo === 1) setIsFetching(true);
		else setIsLoadingMore(true);

		getMonetizationPresetsAPI({
			page: pageNo,
			limit: PAGE_LIMIT,
			search,
			filters: activeFilters,
		})
			.then(({ data }) => {
				const incoming = data?.presets ?? [];
				setPresets((prev) => (append ? [...prev, ...incoming] : incoming));
				setHasNextPage(pageNo * PAGE_LIMIT < (data?.total ?? 0));
				setPage(pageNo);
			})
			.catch(() => {
				if (!append) setPresets([]);
			})
			.finally(() => {
				setIsFetching(false);
				setIsLoadingMore(false);
			});
	};

	// Initial fetch
	React.useEffect(() => {
		fetchPage(1, searchRef.current, filtersRef.current, false);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const handleLoadMore = () => {
		if (!hasNextPage || isLoadingMore) return;
		fetchPage(page + 1, searchRef.current, filtersRef.current, true);
	};

	const resetAndFetch = (search: string, activeFilters: IPresetFilters) => {
		searchRef.current = search;
		filtersRef.current = activeFilters;
		fetchPage(1, search, activeFilters, false);
	};

	const handleFilterApply = (values: IPresetFilterValues) => {
		setFilterValues(values);
		const converted = toPresetFilters(values);
		setFilters(converted);
		resetAndFetch(searchRef.current, converted);
	};

	const handleFilterClear = () => {
		setFilterValues(initialFilterValues);
		setFilters(initialFilters);
		resetAndFetch(searchRef.current, initialFilters);
	};

	const handleSearch = (val: string) => {
		if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
		setSearchInputVal(val);
		setIsFetching(true);

		if (val === '') {
			resetAndFetch('', filtersRef.current);
		} else {
			searchTimeoutRef.current = setTimeout(() => {
				resetAndFetch(val, filtersRef.current);
			}, 400);
		}
	};

	return (
		<SettingsLayout>
			<Card stretch className='rounded-4'>
				<PresetListHeader
					searchInputVal={searchInputVal}
					onSearch={handleSearch}
					isFilterOpen={isFilterOpen}
					setIsFilterOpen={setIsFilterOpen}
					filterValues={filterValues}
					onFilterApply={handleFilterApply}
					onFilterClear={handleFilterClear}
				/>

				<CardBody isScrollable className='table-responsive pt-0'>
					<PresetListContent
						isFetching={isFetching}
						presets={presets}
						searchInputVal={searchInputVal}
						filters={filters}
						hasNextPage={hasNextPage}
						isLoadingMore={isLoadingMore}
						onLoadMore={handleLoadMore}
						onRefresh={() => resetAndFetch(searchRef.current, filtersRef.current)}
					/>
				</CardBody>
			</Card>
		</SettingsLayout>
	);
};

export default ElementsPage;
