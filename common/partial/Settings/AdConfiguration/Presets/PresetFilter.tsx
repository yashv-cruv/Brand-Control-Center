import React, { FC, useEffect, useMemo, useRef, useState } from 'react';
import classNames from 'classnames';
import Button from '@components/bootstrap/Button';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';
import Input from '@components/bootstrap/forms/Input';
import Checkbox from '@common/partial/Manage/Checkbox';
import Badge from '@components/bootstrap/Badge';
import Spinner from '@components/bootstrap/Spinner';
import { getPlacementListAPI } from '@lib/api/placement';
import { getEmbedListAPI } from '@lib/api/embed';
import { embedTypes, embedStyles } from '@common/partial/Embed/functions';
import { placementType } from '@common/partial/Grow/Placement/functions';
import { IPlacementItem, IEmbedItem } from '../AdPlacementFilter';
import { IPlatformItem, IAdTypeItem, IPresetFilterValues, PLATFORMS, AD_TYPES } from './types';

const getEmbedTypeLabel = (value: string) =>
	embedTypes.find((t) => t.value === value)?.label || value;

const getEmbedStyleLabel = (value: string) =>
	embedStyles.find((s) => s.value === value)?.label || value;

const getPlacementTypeLabel = (value: string) =>
	placementType.find((t) => t.value === value)?.label || value;

const placementFeedTypes = [
	{ label: 'Brand Feed', value: 'brand' },
	{ label: 'Community Feed', value: 'community' },
	{ label: 'Group Feed', value: 'group' },
];

const getPlacementFeedTypeLabel = (value: string) =>
	placementFeedTypes.find((t) => t.value === value)?.label || value;

interface IPresetFilter {
	selectedValues: IPresetFilterValues;
	onApply: (values: IPresetFilterValues) => void;
	onClear: () => void;
	onClose: () => void;
}

interface IFilterListItem {
	id: string;
	name: string;
	checked: boolean;
	badges?: string[];
	onToggle: () => void;
}

const FilterListItem: FC<IFilterListItem> = ({ id, name, checked, badges = [], onToggle }) => (
	<div
		role='button'
		tabIndex={0}
		className='d-flex align-items-center justify-content-between py-2 px-2 rounded hover-bg-light cursor-pointer'
		onClick={onToggle}
		onKeyDown={(e) => {
			if (e.key === 'Enter' || e.key === ' ') onToggle();
		}}>
		<div>
			<div className='d-flex align-items-center'>
				<Checkbox checked={checked} onChange={onToggle} id={id} />
				<span className='fw-medium text-gray-800 ms-2 fs-12px'>{name}</span>
			</div>
			{badges.length > 0 && (
				<div className='d-flex gap-1 mt-1 ms-4'>
					{badges.map((label) => (
						<Badge key={label} className='text-gray-700 fw-medium bg-light-100 fs-10px'>
							{label}
						</Badge>
					))}
				</div>
			)}
		</div>
	</div>
);

const FILTER_TABS = {
	PLATFORM: 'Platform',
	AD_TYPE: 'Ad Type',
	PLACEMENTS: 'Placements',
	EMBEDS: 'Embeds',
} as const;

type FilterTab = (typeof FILTER_TABS)[keyof typeof FILTER_TABS];

const PresetFilter: FC<IPresetFilter> = ({ selectedValues, onApply, onClear, onClose }) => {
	const [activeTab, setActiveTab] = useState<FilterTab>(FILTER_TABS.PLATFORM);
	const [searchQuery, setSearchQuery] = useState('');
	const [isLoading, setIsLoading] = useState(true);
	const scrollContainerRef = useRef<HTMLDivElement | null>(null);
	const scrollPositionsRef = useRef<Record<FilterTab, number>>({
		[FILTER_TABS.PLATFORM]: 0,
		[FILTER_TABS.AD_TYPE]: 0,
		[FILTER_TABS.PLACEMENTS]: 0,
		[FILTER_TABS.EMBEDS]: 0,
	});

	// Data from API
	const [placements, setPlacements] = useState<IPlacementItem[]>([]);
	const [embeds, setEmbeds] = useState<IEmbedItem[]>([]);

	// Local selection state — [] = no filter (show all), [...] = filter by selected items
	const [localPlatforms, setLocalPlatforms] = useState<IPlatformItem[]>(selectedValues.platforms);
	const [localAdTypes, setLocalAdTypes] = useState<IAdTypeItem[]>(selectedValues.adTypes);
	const [localPlacements, setLocalPlacements] = useState<IPlacementItem[]>(
		selectedValues.placements,
	);
	const [localEmbeds, setLocalEmbeds] = useState<IEmbedItem[]>(selectedValues.embeds);

	useEffect(() => {
		setLocalPlatforms(selectedValues.platforms);
		setLocalAdTypes(selectedValues.adTypes);
		setLocalPlacements(selectedValues.placements);
		setLocalEmbeds(selectedValues.embeds);
	}, [selectedValues]);

	useEffect(() => {
		const fetchData = async () => {
			setIsLoading(true);
			try {
				const [placementRes, embedRes] = await Promise.all([
					getPlacementListAPI(),
					getEmbedListAPI({ is_mini_object: true }),
				]);

				if (placementRes?.data?.placements) {
					setPlacements(placementRes.data.placements);
				}
				if (embedRes?.data?.embeds) {
					setEmbeds(embedRes.data.embeds);
				}
			} catch (error) {
				console.error('Error fetching placement/embed data:', error);
			} finally {
				setIsLoading(false);
			}
		};

		fetchData();
	}, []);

	// Reset search and restore per-tab scroll position when switching tabs
	useEffect(() => {
		setSearchQuery('');
		if (scrollContainerRef.current) {
			scrollContainerRef.current.scrollTop = scrollPositionsRef.current[activeTab];
		}
	}, [activeTab]);

	// Filtered lists based on search
	const filteredPlacements = useMemo(() => {
		if (!searchQuery.trim()) return placements;
		return placements.filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
	}, [placements, searchQuery]);

	const filteredEmbeds = useMemo(() => {
		if (!searchQuery.trim()) return embeds;
		return embeds.filter((e) => e.name.toLowerCase().includes(searchQuery.toLowerCase()));
	}, [embeds, searchQuery]);

	const filteredPlatforms = useMemo(() => {
		if (!searchQuery.trim()) return PLATFORMS;
		return PLATFORMS.filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
	}, [searchQuery]);

	const filteredAdTypes = useMemo(() => {
		if (!searchQuery.trim()) return AD_TYPES;
		return AD_TYPES.filter((t) => t.name.toLowerCase().includes(searchQuery.toLowerCase()));
	}, [searchQuery]);

	// Toggle helpers — [] = no filter, [...] = specific items
	const makeToggle =
		<T extends { _id: string }>(selected: T[], setSelected: (val: T[]) => void) =>
		(item: T) => {
			if (selected.some((i) => i._id === item._id)) {
				setSelected(selected.filter((i) => i._id !== item._id));
			} else {
				setSelected([...selected, item]);
			}
		};

	const togglePlatform = makeToggle(localPlatforms, setLocalPlatforms);
	const toggleAdType = makeToggle(localAdTypes, setLocalAdTypes);
	const togglePlacement = makeToggle(localPlacements, setLocalPlacements);
	const toggleEmbed = makeToggle(localEmbeds, setLocalEmbeds);

	const isPlatformSelected = (id: string) => localPlatforms.some((p) => p._id === id);
	const isAdTypeSelected = (id: string) => localAdTypes.some((t) => t._id === id);
	const isPlacementSelected = (id: string) => localPlacements.some((p) => p._id === id);
	const isEmbedSelected = (id: string) => localEmbeds.some((e) => e._id === id);

	const tabSelectedCount: Record<FilterTab, number> = {
		[FILTER_TABS.PLATFORM]: localPlatforms.length,
		[FILTER_TABS.AD_TYPE]: localAdTypes.length,
		[FILTER_TABS.PLACEMENTS]: localPlacements.length,
		[FILTER_TABS.EMBEDS]: localEmbeds.length,
	};

	const getTabConfig = () => {
		switch (activeTab) {
			case FILTER_TABS.PLATFORM:
				return {
					items: filteredPlatforms,
					isSelected: (id: string) => isPlatformSelected(id),
					getItemProps: (item: IPlatformItem): IFilterListItem => ({
						id: `platform-${item._id}`,
						name: item.name,
						checked: isPlatformSelected(item._id),
						onToggle: () => togglePlatform(item),
					}),
					noDataMessage: 'No platforms available',
					searchPlaceholder: 'Search platforms',
					noSearchResultMessage: `No platforms found for "${searchQuery}"`,
					showSearch: false,
					isApiData: false,
				};
			case FILTER_TABS.AD_TYPE:
				return {
					items: filteredAdTypes,
					isSelected: (id: string) => isAdTypeSelected(id),
					getItemProps: (item: IAdTypeItem): IFilterListItem => ({
						id: `adtype-${item._id}`,
						name: item.name,
						checked: isAdTypeSelected(item._id),
						onToggle: () => toggleAdType(item),
					}),
					noDataMessage: 'No ad types available',
					searchPlaceholder: 'Search ad types',
					noSearchResultMessage: `No ad types found for "${searchQuery}"`,
					showSearch: false,
					isApiData: false,
				};
			case FILTER_TABS.PLACEMENTS:
				return {
					items: filteredPlacements,
					isSelected: (id: string) => isPlacementSelected(id),
					getItemProps: (item: IPlacementItem): IFilterListItem => ({
						id: `placement-${item._id}`,
						name: item.name,
						checked: isPlacementSelected(item._id),
						badges: [
							item.feed_type && getPlacementFeedTypeLabel(item.feed_type),
							item.type && getPlacementTypeLabel(item.type),
						].filter(Boolean) as string[],
						onToggle: () => togglePlacement(item),
					}),
					noDataMessage: 'No placements available',
					searchPlaceholder: 'Search placements',
					noSearchResultMessage: `No placements found for "${searchQuery}"`,
					showSearch: true,
					isApiData: true,
				};
			case FILTER_TABS.EMBEDS:
			default:
				return {
					items: filteredEmbeds,
					isSelected: (id: string) => isEmbedSelected(id),
					getItemProps: (item: IEmbedItem): IFilterListItem => ({
						id: `embed-${item._id}`,
						name: item.name,
						checked: isEmbedSelected(item._id),
						badges: [
							item.type && getEmbedTypeLabel(item.type),
							item.style && getEmbedStyleLabel(item.style),
						].filter(Boolean) as string[],
						onToggle: () => toggleEmbed(item),
					}),
					noDataMessage: 'No embeds available',
					searchPlaceholder: 'Search embeds',
					noSearchResultMessage: `No embeds found for "${searchQuery}"`,
					showSearch: true,
					isApiData: true,
				};
		}
	};

	const tabConfig = getTabConfig();
	const activeItems = tabConfig.items as Array<
		IPlatformItem | IAdTypeItem | IPlacementItem | IEmbedItem
	>;
	const emptyMessage = searchQuery.trim()
		? tabConfig.noSearchResultMessage
		: tabConfig.noDataMessage;
	const showLoading = tabConfig.isApiData && isLoading;

	const handleApply = () => {
		onApply({
			platforms: localPlatforms,
			adTypes: localAdTypes,
			placements: localPlacements,
			embeds: localEmbeds,
		});
		onClose();
	};

	const handleClear = () => {
		setLocalPlatforms([]);
		setLocalAdTypes([]);
		setLocalPlacements([]);
		setLocalEmbeds([]);
		onClear();
		onClose();
	};

	return (
		<div className='filter-box'>
			<div className='filter-box-header border-bottom'>
				<span className='small fw-semibold text-gray-800 fs-12px'>&nbsp;</span>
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
			<div className='filter-box-body w-100' style={{ minHeight: '300px' }}>
				<div
					className='filter-box-left bg-light-100'
					style={{
						borderRadius: '0px 0px 0px 16px',
						width: '35%',
					}}>
					{(Object.values(FILTER_TABS) as FilterTab[]).map((tab) => (
						<Button
							key={tab}
							isLink
							className={classNames('w-100 text-start small fw-medium', {
								active: activeTab === tab,
							})}
							onClick={() => {
								if (scrollContainerRef.current) {
									scrollPositionsRef.current[activeTab] =
										scrollContainerRef.current.scrollTop;
								}
								setActiveTab(tab);
							}}>
							<span className='small fw-medium text-gray-800 fs-12px'>
								{tab}
								{tabSelectedCount[tab] > 0 && ` (${tabSelectedCount[tab]})`}
							</span>
						</Button>
					))}
				</div>

				{showLoading ? (
					<div className='filter-box-right w-75 d-flex justify-content-center align-items-center'>
						<Spinner color='primary' />
					</div>
				) : (
					<div
						ref={scrollContainerRef}
						className='filter-box-right'
						style={{ width: '65%', maxHeight: '300px', overflowY: 'auto' }}>
						{tabConfig.showSearch && activeItems.length > 0 && (
							<InputGroup className='mb-3 position-sticky top-0 bg-white padding-top-12 z-9'>
								<InputGroupText className='py-0'>
									<Icon
										className='text-black-50 fs-3'
										icon='Search'
										forceFamily='material'
									/>
								</InputGroupText>
								<Input
									id='presetFilterSearchInput'
									placeholder={tabConfig.searchPlaceholder}
									aria-label='Search'
									value={searchQuery}
									onChange={(e: any) => setSearchQuery(e.target.value)}
								/>
							</InputGroup>
						)}

						{/* Item list */}
						{activeItems.map((item) => {
							const itemProps = tabConfig.getItemProps(item as any);
							return (
								<FilterListItem
									key={itemProps.id}
									id={itemProps.id}
									name={itemProps.name}
									checked={itemProps.checked}
									badges={itemProps.badges}
									onToggle={itemProps.onToggle}
								/>
							);
						})}

						{activeItems.length === 0 && (
							<div
								className='d-flex justify-content-center align-items-center text-center text-gray-500 fs-12px'
								style={{ minHeight: '200px' }}>
								{emptyMessage}
							</div>
						)}
					</div>
				)}
			</div>
		</div>
	);
};

export default PresetFilter;
