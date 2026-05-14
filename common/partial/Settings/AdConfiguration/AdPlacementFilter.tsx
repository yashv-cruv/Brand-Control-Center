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
import Alert from '@components/bootstrap/Alert';
import Checks from '@components/bootstrap/forms/Checks';
import Label from '@components/bootstrap/forms/Label';
import AdPlacementConflictModal, { ConflictType } from './AdPlacementConflictModal';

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

export interface IPlacementItem {
	_id: string;
	name: string;
	feed_type?: string;
	type?: string;
	is_used?: boolean;
	has_timed_autoplay?: boolean; // Example of a config issue that could cause conflicts
}

export interface IEmbedItem {
	_id: string;
	name: string;
	type?: string;
	style?: string;
	is_used?: boolean;
}

// null = All (no filter applied), [] = none selected, [...] = specific items selected
interface IAdPlacementFilter {
	selectedPlacements: IPlacementItem[] | null;
	selectedEmbeds: IEmbedItem[] | null;
	presetId: string;
	type: 'preset' | 'sponsored';
	onApply: (
		placements: IPlacementItem[] | null,
		embeds: IEmbedItem[] | null,
		aggeressivePreset?: boolean,
	) => void;
	onClose: () => void;
	showAggeressivePresetAlert?: boolean;
	onClickSettingsCTA?: () => void;
}

interface IFilterListItem {
	id: string;
	name: string;
	checked: boolean;
	badges: string[];
	onToggle: () => void;
}

const FilterListItem: FC<IFilterListItem> = ({ id, name, checked, badges, onToggle }) => (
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
	PLACEMENTS: 'Placements',
	EMBEDS: 'Embeds',
} as const;

const AdPlacementFilter: FC<IAdPlacementFilter> = ({
	selectedPlacements,
	selectedEmbeds,
	presetId,
	type,
	onApply,
	onClose,
	showAggeressivePresetAlert,
	onClickSettingsCTA,
}) => {
	const [aggeressivePresetChecked, setAggressivePresetChecked] = useState<boolean>(false);
	const [activeTab, setActiveTab] = useState<string>(FILTER_TABS.PLACEMENTS);
	const [searchQuery, setSearchQuery] = useState('');
	const [isLoading, setIsLoading] = useState(true);
	const scrollContainerRef = useRef<HTMLDivElement | null>(null);
	const scrollPositionsRef = useRef<Record<string, number>>({
		[FILTER_TABS.PLACEMENTS]: 0,
		[FILTER_TABS.EMBEDS]: 0,
	});

	// Data from API
	const [placements, setPlacements] = useState<IPlacementItem[]>([]);
	const [embeds, setEmbeds] = useState<IEmbedItem[]>([]);

	// Local selection state — null = All, [] = none, [...] = specific
	const [localSelectedPlacements, setLocalSelectedPlacements] = useState<IPlacementItem[] | null>(
		selectedPlacements,
	);
	const [localSelectedEmbeds, setLocalSelectedEmbeds] = useState<IEmbedItem[] | null>(
		selectedEmbeds,
	);

	useEffect(() => {
		setLocalSelectedPlacements(selectedPlacements);
		setLocalSelectedEmbeds(selectedEmbeds);
	}, [selectedPlacements, selectedEmbeds]);

	useEffect(() => {
		const fetchData = async () => {
			setIsLoading(true);
			try {
				const [placementRes, embedRes] = await Promise.all([
					getPlacementListAPI({ id: presetId, type }),
					getEmbedListAPI({ is_mini_object: true, id: presetId, type }),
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

	// Reset search and restore scroll when switching tabs
	useEffect(() => {
		setSearchQuery('');
		if (scrollContainerRef.current) {
			scrollContainerRef.current.scrollTop = scrollPositionsRef.current[activeTab] ?? 0;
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

	// Selection helpers — null means "All", treat as all items selected for display purposes
	const isPlacementSelected = (id: string) =>
		localSelectedPlacements === null || localSelectedPlacements.some((p) => p._id === id);
	const isEmbedSelected = (id: string) =>
		localSelectedEmbeds === null || localSelectedEmbeds.some((e) => e._id === id);

	const togglePlacement = (placement: IPlacementItem) => {
		if (localSelectedPlacements === null) {
			// "All" → deselect this one item (keep all others)
			setLocalSelectedPlacements(placements.filter((p) => p._id !== placement._id));
		} else if (localSelectedPlacements.some((p) => p._id === placement._id)) {
			setLocalSelectedPlacements(
				localSelectedPlacements.filter((p) => p._id !== placement._id),
			);
		} else {
			const updated = [...localSelectedPlacements, placement];
			setLocalSelectedPlacements(updated.length === placements.length ? null : updated);
		}
	};

	const toggleEmbed = (embed: IEmbedItem) => {
		if (localSelectedEmbeds === null) {
			// "All" → deselect this one item (keep all others)
			setLocalSelectedEmbeds(embeds.filter((e) => e._id !== embed._id));
		} else if (localSelectedEmbeds.some((e) => e._id === embed._id)) {
			setLocalSelectedEmbeds(localSelectedEmbeds.filter((e) => e._id !== embed._id));
		} else {
			const updated = [...localSelectedEmbeds, embed];
			setLocalSelectedEmbeds(updated.length === embeds.length ? null : updated);
		}
	};

	const toggleAllPlacements = () => {
		// null = All, toggling All resets to null
		setLocalSelectedPlacements(localSelectedPlacements === null ? [] : null);
	};

	const toggleAllEmbeds = () => {
		// null = All, toggling All resets to null
		setLocalSelectedEmbeds(localSelectedEmbeds === null ? [] : null);
	};

	const [showConflictModal, setShowConflictModal] = useState(false);
	const pendingSelectionsRef = useRef<{
		placements: IPlacementItem[] | null;
		embeds: IEmbedItem[] | null;
	} | null>(null);

	const conflictingItems = useMemo(() => {
		const selectedPlacementIds =
			localSelectedPlacements === null
				? placements.map((p) => p._id)
				: localSelectedPlacements.map((p) => p._id);
		const selectedEmbedIds =
			localSelectedEmbeds === null
				? embeds.map((e) => e._id)
				: localSelectedEmbeds.map((e) => e._id);

		const conflictPlacements = placements.filter(
			(p) => p.is_used === true && selectedPlacementIds.includes(p._id),
		);
		const conflictEmbeds = embeds.filter(
			(e) => e.is_used === true && selectedEmbedIds.includes(e._id),
		);
		return {
			placements: conflictPlacements,
			embeds: conflictEmbeds,
			all: [...conflictPlacements.map((p) => p.name), ...conflictEmbeds.map((e) => e.name)],
		};
	}, [localSelectedPlacements, localSelectedEmbeds, placements, embeds]);

	const conflictType: ConflictType =
		conflictingItems.placements.length > 0 && conflictingItems.embeds.length > 0
			? 'both'
			: conflictingItems.placements.length > 0
				? 'placements'
				: 'embeds';

	const handleApply = () => {
		if (conflictingItems.all.length > 0) {
			pendingSelectionsRef.current = {
				placements: localSelectedPlacements,
				embeds: localSelectedEmbeds,
			};
			setShowConflictModal(true);
			return;
		}
		onApply(localSelectedPlacements, localSelectedEmbeds, aggeressivePresetChecked);
		onClose();
	};

	const handleConflictConfirm = () => {
		const pending = pendingSelectionsRef.current;
		pendingSelectionsRef.current = null;
		setShowConflictModal(false);
		// Defer apply + close to next tick so the conflict modal's portal can unmount
		// cleanly before the parent unmounts this filter (modal lives inside this tree).
		// Without this, the parent setState from onApply can race with framer-motion's
		// AnimatePresence unmount path in production builds and get dropped.
		setTimeout(() => {
			if (pending) {
				onApply(pending.placements, pending.embeds, aggeressivePresetChecked);
			}
			onClose();
		}, 0);
	};

	const handleCancel = () => {
		setLocalSelectedPlacements(selectedPlacements);
		setLocalSelectedEmbeds(selectedEmbeds);
		onClose();
	};

	const allPlacementsSelected =
		localSelectedPlacements === null ||
		(placements.length > 0 && localSelectedPlacements.length === placements.length);
	const allEmbedsSelected =
		localSelectedEmbeds === null ||
		(embeds.length > 0 && localSelectedEmbeds.length === embeds.length);

	// Active tab config
	const isPlacementsTab = activeTab === FILTER_TABS.PLACEMENTS;
	const activeItems = isPlacementsTab ? filteredPlacements : filteredEmbeds;
	const allSelected = isPlacementsTab ? allPlacementsSelected : allEmbedsSelected;
	const totalCount = isPlacementsTab ? placements.length : embeds.length;
	const placementSelectedCount =
		localSelectedPlacements === null ? placements.length : localSelectedPlacements.length;
	const embedSelectedCount =
		localSelectedEmbeds === null ? embeds.length : localSelectedEmbeds.length;
	const selectedCount = isPlacementsTab ? placementSelectedCount : embedSelectedCount;
	const toggleAll = isPlacementsTab ? toggleAllPlacements : toggleAllEmbeds;
	const noDataMessage = isPlacementsTab ? 'No placements available' : 'No embeds available';
	const noSearchResultMessage = isPlacementsTab
		? `No placements found for "${searchQuery}"`
		: `No embeds found for "${searchQuery}"`;
	const emptyMessage = searchQuery.trim() ? noSearchResultMessage : noDataMessage;

	const getItemProps = (item: IPlacementItem | IEmbedItem): IFilterListItem => {
		if (isPlacementsTab) {
			const p = item as IPlacementItem;
			return {
				id: `placement-${p._id}`,
				name: p.name,
				checked: isPlacementSelected(p._id),
				badges: [
					p.feed_type && getPlacementFeedTypeLabel(p.feed_type),
					p.type && getPlacementTypeLabel(p.type),
				].filter(Boolean) as string[],
				onToggle: () => togglePlacement(p),
			};
		}
		const e = item as IEmbedItem;
		return {
			id: `embed-${e._id}`,
			name: e.name,
			checked: isEmbedSelected(e._id),
			badges: [
				e.type && getEmbedTypeLabel(e.type),
				e.style && getEmbedStyleLabel(e.style),
			].filter(Boolean) as string[],
			onToggle: () => toggleEmbed(e),
		};
	};

	return (
		<>
			<AdPlacementConflictModal
				isOpen={showConflictModal}
				conflictType={conflictType}
				onClose={() => setShowConflictModal(false)}
				onConfirm={handleConflictConfirm}
			/>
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
							onClick={handleCancel}>
							Cancel
						</Button>
					</div>
				</div>
				{/* Aggeressive Presets Alert */}
				{showAggeressivePresetAlert && (
					<div className='filter-box-header flex-column border-bottom align-items-start'>
						<Alert
							color='warning'
							className='flex-nowrap py-2 gap-2'
							rounded={1}
							isLight
							borderWidth={0}>
							<Icon
								icon='Info'
								className='text-warning w-20px h-20px flex-shrink-0'
							/>
							<span className='small text-gray-700 fs-12px fw-medium'>
								No embeds/placements are selected in ad config. Go to{' '}
								<span
									className='text-primary cursor-pointer user-select-none'
									role='button'
									tabIndex={0}
									onKeyDown={() => null}
									onClick={() => onClickSettingsCTA?.()}>
									Settings
								</span>{' '}
								to configure ad in placements.
							</span>
						</Alert>
						<div className='d-flex align-items-center gap-2'>
							<Checks
								id='aggressive-preset'
								className='w-16px h-16px'
								checked={aggeressivePresetChecked}
								onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
									setAggressivePresetChecked(e.target.checked)
								}
							/>
							<Label htmlFor='aggressive-preset' className='m-0'>
								Activate “Aggressive” Preset in Ad Configuration
							</Label>
						</div>
					</div>
				)}
				<div className='filter-box-body w-100' style={{ minHeight: '300px' }}>
					<div
						className='filter-box-left bg-light-100'
						style={{
							borderRadius: '0px 0px 0px 16px',
							width: '35%',
						}}>
						{Object.values(FILTER_TABS).map((tab) => (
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
									<span className='text-gray-600'>
										{(tab === FILTER_TABS.PLACEMENTS
											? placements.length
											: embeds.length) > 0 &&
											` (${
												tab === FILTER_TABS.PLACEMENTS
													? placements.length
													: embeds.length
											})`}
									</span>
								</span>
							</Button>
						))}
					</div>

					{isLoading ? (
						<div className='filter-box-right w-75 d-flex justify-content-center align-items-center'>
							<Spinner color='primary' />
						</div>
					) : (
						<div
							ref={scrollContainerRef}
							className='filter-box-right'
							style={{ width: '65%', maxHeight: '300px', overflowY: 'auto' }}>
							{totalCount > 0 && (
								<>
									<InputGroup className='mb-3 position-sticky top-0 bg-white padding-top-12 z-9'>
										<InputGroupText className='py-0'>
											<Icon
												className='text-black-50 fs-3'
												icon='Search'
												forceFamily='material'
											/>
										</InputGroupText>
										<Input
											id='adFilterSearchInput'
											placeholder={`Search ${activeTab.toLowerCase()}`}
											aria-label='Search'
											value={searchQuery}
											onChange={(e: any) => setSearchQuery(e.target.value)}
										/>
									</InputGroup>

									{/* Select All */}
									<div
										role='button'
										tabIndex={0}
										className='d-flex align-items-center justify-content-between px-2 py-3 border-bottom cursor-pointer'
										onClick={toggleAll}
										onKeyDown={(e) => {
											if (e.key === 'Enter' || e.key === ' ') toggleAll();
										}}>
										<div className='d-flex align-items-center'>
											<Checkbox
												checked={allSelected}
												onChange={toggleAll}
												id={`select-all-${activeTab.toLowerCase()}`}
											/>
											<span className='fw-medium text-gray-800 ms-2'>
												All {activeTab}
											</span>
										</div>
										<span className='text-gray-600 small'>
											{selectedCount} of {totalCount}
										</span>
									</div>
								</>
							)}

							{/* Item list */}
							{activeItems.map((item) => {
								const itemProps = getItemProps(item);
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
		</>
	);
};

export default AdPlacementFilter;
