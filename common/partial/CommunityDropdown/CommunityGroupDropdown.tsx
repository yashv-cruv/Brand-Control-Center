import React, { useEffect, useRef, useState } from 'react';
import { useDebounce } from 'react-use';
import classNames from 'classnames';
import SearchInput from '@components/forms/SearchInput';
import Checks from '@components/bootstrap/forms/Checks';
import Icon from '@components/icon/Icon';
import {
	Community,
	CommunityGroupMap,
	BrandDestinationPillProps,
} from '@common/partial/CommunityDropdown/type';
import Avatar from '@components/Avatar';
import Spinner from '@components/bootstrap/Spinner';
import { defaultImg, onImageError } from '@common/function/onImageError';
import HoverSelectedList from './HoverSelectedListItem';
import SelectionInputDisplay from './SelectionInputDisplay';
import CreateActionButton from './CreateActionButton';

/* ======================================================
  INTERFACE
====================================================== */

interface Props {
	communities: Community[];
	selectedCommunityIds: string[];
	setSelectedCommunityIds: React.Dispatch<React.SetStateAction<string[]>>;

	selectedGroupIds: string[];
	setSelectedGroupIds: React.Dispatch<React.SetStateAction<string[]>>;

	communityGroupMapping?: CommunityGroupMap[];
	setSelectedCommunityGroups: React.Dispatch<React.SetStateAction<CommunityGroupMap[]>>;

	defaultSelected?: CommunityGroupMap[];

	onCommunitySearch: (value: string) => void;
	loadNextPage: () => void;
	noOfCummunities: number;
	isInitialLoading?: boolean;
	isSearching?: boolean;
	loadingMore?: boolean;
	isOpenPosition?: 'top' | 'bottom';
	onCreateNewCommunity?: () => void;
	onCreateNewGroup?: (community: { id: string; name: string; type: number } | null) => void;
}

/**
 * Type guard to safely remove `null` values
 */
const isNotNull = <T,>(value: T | null): value is T => value !== null;

/* ======================================================
  BRAND DESTINATION
====================================================== */
const BrandDestinationPill = ({ logo, name }: BrandDestinationPillProps) => {
	return (
		<span className='fs-10px d-flex align-items-center bg-gray-100 p-1 px-2 rounded-4'>
			<Avatar
				className='me-2'
				src={logo || defaultImg('user')}
				size={20}
				placeholder={defaultImg('user')}
				onError={(e) => onImageError(e, 'user')}
			/>
			{name}
		</span>
	);
};

/**
 * Communit Group Dropdown
 * ------------------------------------------------------------------
 * Communit Group Dropdown Sections:
 * - INPUT FIELDS (COMMUNITY + GROUP)
 *   - COMMUNITY INPUT GROUP
 *   - GROUP INPUT GROUP
 * - DROPDOWN MENU
 * 	 - LEFT PANEL : COMMUNITIES
 *   - RIGHT PANEL : GROUPS
 */
const CommunityGroupDropdown: React.FC<Props> = ({
	communities,
	selectedCommunityIds,
	setSelectedCommunityIds,
	selectedGroupIds,
	setSelectedGroupIds,
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	communityGroupMapping,
	setSelectedCommunityGroups,
	defaultSelected,
	onCommunitySearch,
	loadNextPage,
	noOfCummunities,
	isInitialLoading,
	isSearching,
	loadingMore,
	isOpenPosition = 'bottom',
	onCreateNewCommunity,
	onCreateNewGroup,
}) => {
	const allCommunitiesRef = useRef<Map<string, Community>>(new Map());
	const dropdownRef = useRef<HTMLDivElement | null>(null);
	const hasInitializedSelection = useRef(false);
	const [open, setOpen] = useState(false);

	const AUTO_CURATED_COMMUNITY = {
		id: 'ai-generated',
		name: 'Auto-curated Community',
		handle: 'ai-generated',
		groups: [
			{
				id: 'ai-generated-ai-generated',
				name: 'Auto Curated Group',
				is_checked: false,
				isAutoCurated: true,
			},
		],
		is_checked: false,
		destination_brand: null,
		isAutoCurated: true,
	};

	const createAutoCuratedGroup = (communityId: string) => ({
		id: `ai-generated-${communityId}`,
		name: 'Auto-curated Groups',
		is_checked: false,
		isAutoCurated: true,
	});

	const updatedCommunities = [
		AUTO_CURATED_COMMUNITY,
		...communities.map((community) => ({
			...community,
			// groups: [AUTO_CURATED_GROUP, ...(community.groups ?? [])],
			groups: [createAutoCuratedGroup(community.id), ...(community.groups ?? [])],
		})),
	];

	/* ---------------- SELECTED STATE ---------------- */
	const [groupSearchValue, setGroupSearchValue] = useState('');

	/* ---------------- ON SCROLL PAGINATION STATE  ---------------- */
	const communitiesPanelRef = useRef<HTMLDivElement | null>(null);
	const handleScroll = () => {
		if (!communitiesPanelRef.current) return;

		const { scrollTop, scrollHeight, clientHeight } = communitiesPanelRef.current;

		if (scrollTop + clientHeight >= scrollHeight - 5) {
			loadNextPage(); // call parent function
		}
	};

	useEffect(() => {
		const panel = communitiesPanelRef.current;
		if (!panel) return;

		panel.addEventListener('scroll', handleScroll);
		// eslint-disable-next-line consistent-return
		return () => panel.removeEventListener('scroll', handleScroll);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	/* ---------------- UI STATE ---------------- */

	// Active community for showing group panel
	const [activeCommunityId, setActiveCommunityId] = useState<string | null>(null);

	/* ======================================================
	  COMMUNITY SELECT
	====================================================== */

	const handleCommunitySelect = (communityId: string) => {
		const community = allCommunitiesRef.current.get(communityId);
		if (!community) return;

		setSelectedCommunityIds((prev) => {
			const isSelected = prev.includes(communityId);

			// ❌ Unselect community → remove its groups
			if (isSelected) {
				setSelectedGroupIds((groupPrev) =>
					groupPrev.filter((id) => !community.groups?.some((g) => g.id === id)),
				);

				return prev.filter((id) => id !== communityId);
			}

			// ✅ Select community → open group panel
			setActiveCommunityId(communityId);

			// Select all its groups
			setSelectedGroupIds((groupPrev) => [
				// @ts-ignore
				...new Set([...groupPrev, ...community.groups.map((g) => g.id)]),
			]);

			return [...prev, communityId];
		});
	};

	/* ======================================================
	  GROUP SELECT
	====================================================== */
	const handleGroupSelect = (groupId: string) => {
		const parentCommunity = updatedCommunities.find((c) =>
			c.groups?.some((g) => g.id === groupId),
		);
		if (!parentCommunity) return;

		setSelectedGroupIds((prev) => {
			const isSelected = prev.includes(groupId);

			const updatedGroups = isSelected
				? prev.filter((id) => id !== groupId)
				: [...prev, groupId];

			const hasAnyGroupSelected = parentCommunity.groups?.some((g) =>
				updatedGroups.includes(g.id),
			);

			setSelectedCommunityIds((commPrev) => {
				if (hasAnyGroupSelected) {
					return commPrev.includes(parentCommunity.id)
						? commPrev
						: [...commPrev, parentCommunity.id];
				}
				return commPrev.filter((id) => id !== parentCommunity.id);
			});

			return updatedGroups;
		});
	};

	/* ======================================================
	  ACTIVE COMMUNITY HANDLING
	====================================================== */
	const handleCommunityRowClick = (communityId: string) => {
		setActiveCommunityId((prev) => (prev === communityId ? null : communityId));
	};

	const activeCommunity = updatedCommunities.find((c) => c.id === activeCommunityId);

	/* ======================================================
	  ACTIVE GROUP HANDLING
	====================================================== */
	const visibleGroups = React.useMemo(() => {
		if (!activeCommunity?.groups) return [];

		const search = groupSearchValue.trim().toLowerCase();
		if (!search) return activeCommunity.groups;

		return activeCommunity.groups.filter((g) => g.name.toLowerCase().includes(search));
	}, [activeCommunity, groupSearchValue]);

	/* ======================================================
	  SELECTED GROUP COUNT AS PER SELECTED COMMUNITY
	====================================================== */
	const selectedGroupsForActiveCommunity = React.useMemo(() => {
		if (!activeCommunity?.groups?.length) return 0;

		return activeCommunity.groups.filter((g) => selectedGroupIds.includes(g.id)).length;
	}, [activeCommunity, selectedGroupIds]);

	/* ======================================================
		COMMUNITY CHECK STATE (FULL / PARTIAL)
	====================================================== */
	const getCommunityCheckState = (community: Community) => {
		const groupIds = community.groups?.map((g) => g.id) || [];

		if (!groupIds.length) {
			return { checked: false, indeterminate: false, count: 0 };
		}

		const selectedCount = groupIds.filter((id) => selectedGroupIds.includes(id)).length;

		return {
			checked: selectedCount === groupIds.length,
			indeterminate: selectedCount > 0 && selectedCount < groupIds.length,
			count: selectedCount,
		};
	};

	/* ======================================================
		SELECT ALL COMMUNITY LOGIC
	====================================================== */
	const getSelectAllCommunityState = () => {
		if (!updatedCommunities.length) {
			return { checked: false, indeterminate: false };
		}

		const selectedCount = updatedCommunities.filter((c) =>
			selectedCommunityIds.includes(c.id),
		).length;

		return {
			checked: selectedCount === updatedCommunities.length,
			indeterminate: selectedCount > 0 && selectedCount < updatedCommunities.length,
		};
	};

	const handleSelectAllCommunities = () => {
		const allCommunityIds = updatedCommunities.map((c) => c.id);
		const allGroupIds = updatedCommunities.flatMap((c) => c.groups?.map((g) => g.id) || []);

		const allSelected = allCommunityIds.every((id) => selectedCommunityIds.includes(id));

		if (allSelected) {
			setSelectedCommunityIds([]);
			setSelectedGroupIds([]);
			setActiveCommunityId(null);
		} else {
			setSelectedCommunityIds(allCommunityIds);
			setSelectedGroupIds(Array.from(new Set(allGroupIds)));
			setActiveCommunityId(allCommunityIds[0] ?? null);
		}
	};

	/* ======================================================
	  SYNC allCommunitiesRef DURING RENDER
	  (Must be inline — not in useEffect — so the ref is always
	   current when the memos below read from it.)
	====================================================== */
	updatedCommunities.forEach((c: any) => {
		allCommunitiesRef.current.set(c.id, c);
	});

	/* ======================================================
	  SELECTED COMMUNITY LIST
	====================================================== */
	const selectedCommunityNames = React.useMemo(() => {
		return selectedCommunityIds
			.map((id) => {
				const c = allCommunitiesRef.current.get(id);
				return c ? { id: c.id, name: c.name } : null;
			})
			.filter(isNotNull);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [selectedCommunityIds, communities]);

	// selected community name and count
	const communityDisplay = selectedCommunityNames.length
		? {
				name: selectedCommunityNames[0].name,
				moreCount: selectedCommunityNames.length - 1,
			}
		: null;

	/* ======================================================
	  SELECTED GROUPS LIST
	====================================================== */
	const selectedGroupNames = React.useMemo(() => {
		return selectedGroupIds
			.map((groupId) => {
				// @ts-ignore
				// eslint-disable-next-line no-restricted-syntax, no-unsafe-optional-chaining
				for (const community of allCommunitiesRef?.current.values()) {
					const group = community?.groups?.find((g: any) => g.id === groupId);
					if (group) {
						return {
							id: group.id,
							name: group.name,
							community_id: community.id,
							community_name: community.name,
						};
					}
				}
				return null;
			})
			.filter(isNotNull);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [selectedGroupIds, communities]);

	// selected group name and count
	const groupDisplay = selectedGroupNames.length
		? {
				name: selectedGroupNames[0].name,
				moreCount: selectedGroupNames.length - 1,
			}
		: null;

	/* ======================================================
		DEFAULT SELECTION FROM API
	====================================================== */
	useEffect(() => {
		if (!updatedCommunities.length || hasInitializedSelection.current) return;

		let defaultCommunityIds: string[] = [];
		let defaultGroupIds: string[] = [];

		// 1️⃣ Priority: prop-based default selection
		if (defaultSelected?.length) {
			defaultSelected.forEach((item) => {
				defaultCommunityIds.push(item.community_id);
				item.group_id.forEach((groupId) => {
					// convert API value back to UI value
					if (groupId === 'ai-generated') {
						defaultGroupIds.push(`ai-generated-${item.community_id}`);
					} else {
						defaultGroupIds.push(groupId);
					}
				});
			});
		}
		// 2️⃣ Fallback: API `is_checked`
		else {
			updatedCommunities.forEach((community) => {
				if (community.is_checked) {
					defaultCommunityIds.push(community.id);
				}

				community.groups?.forEach((group) => {
					if (group.is_checked) {
						defaultGroupIds.push(group.id);
					}
				});
			});
		}

		// remove duplicates
		defaultCommunityIds = Array.from(new Set(defaultCommunityIds));
		defaultGroupIds = Array.from(new Set(defaultGroupIds));

		setSelectedCommunityIds(defaultCommunityIds);
		setSelectedGroupIds(defaultGroupIds);
		setActiveCommunityId(defaultCommunityIds[0] ?? null);

		hasInitializedSelection.current = true;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [communities, defaultSelected]);

	/* ======================================================
	  BUILD COMMUNITY → GROUP MAPPING (FIXED)
	====================================================== */
	const buildcommunityGroupMapping = (selectedCIds: string[], selectedGIds: string[]) => {
		return selectedCIds
			.map((communityId) => {
				const community = allCommunitiesRef.current.get(communityId);
				if (!community) return null;

				const groups = community.groups
					?.filter((g) => selectedGIds.includes(g.id))
					.map((g) => g.id);

				if (!groups?.length) return null;

				return {
					community_id: communityId,
					group_id: groups,
				};
			})
			.filter(isNotNull);
	};

	useEffect(() => {
		const mapping = buildcommunityGroupMapping(selectedCommunityIds, selectedGroupIds);

		// Normalize group_id values:
		// If a group id matches `ai-generated-{community_id}`
		// replace it with just `ai-generated`.
		// Also remove duplicate values in case both forms exist.
		const normalizedMapping = mapping.map((item) => {
			const normalizedGroupIds = item.group_id
				.map((groupId: string) =>
					groupId.startsWith('ai-generated-') ? 'ai-generated' : groupId,
				)
				// Remove duplicates (if both 'ai-generated' and 'ai-generated-{id}' were present)
				.filter((value, index, self) => self.indexOf(value) === index);

			return {
				...item,
				group_id: normalizedGroupIds,
			};
		});

		setSelectedCommunityGroups(normalizedMapping);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [communities, selectedCommunityIds, selectedGroupIds]);

	/* ======================================================
	  OUTSIDE CLICK HANDLER
	====================================================== */
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (
				open &&
				dropdownRef.current &&
				!dropdownRef.current.contains(event.target as Node)
			) {
				setOpen(false);
				setActiveCommunityId(null);
			}
		};

		document.addEventListener('mousedown', handleClickOutside);

		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, [open]);

	/* ======================================================
	  SEARCH (DEBOUNCED)
	====================================================== */
	const [searchValue, setSearchValue] = useState('');
	useDebounce(
		() => {
			const trimmed = searchValue.trim();

			if (trimmed) {
				onCommunitySearch(trimmed);
			} else {
				onCommunitySearch(undefined as unknown as string);
			}
		},
		500,
		[searchValue],
	);

	/* ======================================================
	  RENDER
	====================================================== */
	return (
		<div ref={dropdownRef} className='position-relative w-100'>
			{/* ===================== INPUT FIELDS (COMMUNITY + GROUP) ===================== */}
			<div className='d-flex gap-3'>
				{/* ------------------------- COMMUNITY INPUT GROUP ------------------------- */}
				<div className='d-flex flex-column w-100'>
					{/* Community selection input */}
					<div
						className='input-group h-40px'
						role='button'
						tabIndex={0}
						onKeyDown={(e) => {
							if (e.key === 'Enter' || e.key === ' ') {
								e.preventDefault();
								setOpen((prev) => !prev);
							}
						}}
						onClick={() => setOpen((prev) => !prev)}>
						<SelectionInputDisplay
							label='Community'
							display={communityDisplay}
							placeholder='Select Community'
							rightIcon={
								<Icon
									icon={open ? 'KeyboardArrowUp' : 'KeyboardArrowDown'}
									size='lg'
									className='text-gray-600'
								/>
							}
							isInitialLoading={isInitialLoading}
						/>
					</div>

					{/* Hover list showing selected communities */}
					<HoverSelectedList
						items={selectedCommunityNames}
						label='communities'
						isDropdownOpen={open}
						isOpenPosition={isOpenPosition}
					/>
				</div>

				{/* ---------------------------- GROUP INPUT GROUP --------------------------- */}
				<div className='d-flex flex-column w-100'>
					{/* Group input (disabled until a community is selected) */}
					<div
						className={classNames('input-group h-40px', {
							disabled: !selectedCommunityIds.length,
						})}>
						<SelectionInputDisplay
							label='Group'
							display={groupDisplay}
							placeholder='Select Group'
							isInitialLoading={isInitialLoading}
						/>
					</div>

					{/* Hover list showing selected groups */}
					<HoverSelectedList
						items={selectedGroupNames}
						label='groups'
						isDropdownOpen={open}
						isOpenPosition={isOpenPosition}
					/>
				</div>
			</div>

			{/* ============================== DROPDOWN MENU ============================== */}
			{open && (
				<div
					className={classNames('position-absolute z-1 d-flex gap-4', {
						'mt-1': open,
						'w-100': activeCommunity,
						'w-50': !activeCommunity,
						'bottom-100': isOpenPosition === 'top',
						'align-items-end': isOpenPosition === 'top',
						'align-items-start': isOpenPosition === 'bottom',
					})}
					/* Close dropdown on outside click */
					onClick={() => {
						setOpen(false);
						setActiveCommunityId(null);
					}}
					role='button'
					tabIndex={0}
					onKeyDown={(e) => {
						if (e.key === 'Enter' || e.key === ' ') {
							e.preventDefault();
						}
					}}>
					{/* ---------------------------- LEFT PANEL : COMMUNITIES --------------------------- */}
					<div
						className={classNames(
							'panel-column flex-1 bg-white shadow-lg rounded border border-gray-300 overflow-hidden',
							{
								'w-50': activeCommunity,
								'w-100': !activeCommunity,
							},
						)}
						/* Prevent dropdown close when clicking inside */
						onClick={(e) => e.stopPropagation()}
						role='button'
						tabIndex={0}
						onKeyDown={(e) => {
							if (e.key === 'Enter' || e.key === ' ') {
								e.preventDefault();
							}
						}}>
						{/* Community search & selection count */}
						<div className='bg-white position-sticky top-0 p-3'>
							<SearchInput
								id='community-search'
								value={searchValue}
								onChange={(val: string) => setSearchValue(val)}
								placeholder='Search Community'
							/>

							{noOfCummunities > 0 && (
								<p className='mt-2 mb-0 fw-medium text-gray-600'>
									{selectedCommunityIds.length} of {noOfCummunities + 1}{' '}
									Communities
								</p>
							)}
						</div>

						{/* Select All Communities */}
						{!loadingMore && (
							<div className='d-flex align-items-center gap-1 px-3 mb-2'>
								<Checks
									type='checkbox'
									className='z-3 border border-gray-300 w-16px h-16px cursor-pointer'
									checked={getSelectAllCommunityState().checked}
									ref={(el: HTMLInputElement | null) => {
										if (el)
											el.indeterminate =
												getSelectAllCommunityState().indeterminate;
									}}
									onChange={handleSelectAllCommunities}
								/>
								<span
									className='fw-medium cursor-pointer'
									onClick={handleSelectAllCommunities}
									role='button'
									tabIndex={0}
									onKeyDown={(e) => {
										if (e.key === 'Enter' || e.key === ' ') {
											e.preventDefault();
										}
									}}>
									Select All
								</span>
							</div>
						)}

						{/* Community list */}
						<div
							className='px-3 pb-3 overflow-y-auto'
							style={{ maxHeight: 250 }}
							ref={communitiesPanelRef}
							onScroll={handleScroll}>
							{/* Search loader */}
							{isSearching && (
								<div className='text-center'>
									<Spinner isSmall color='primary' className='w-18px h-18px' />
								</div>
							)}

							{/* Community rows */}
							{updatedCommunities.map((c: any) => {
								const isActive = c.id === activeCommunityId;
								const { checked, indeterminate } = getCommunityCheckState(c);
								const { isAutoCurated } = c;

								return (
									<div
										key={c.id}
										className={classNames(
											'checkbox-row d-flex align-items-center justify-content-between py-1',
											{ active: isActive },
										)}
										onClick={() => {
											if (!isAutoCurated) {
												handleCommunityRowClick(c.id);
											} else {
												handleCommunitySelect(c.id);
												setActiveCommunityId(null);
											}
										}}
										role='button'
										tabIndex={0}
										onKeyDown={(e) => {
											if (e.key === 'Enter' || e.key === ' ') {
												e.preventDefault();
											}
										}}>
										{/* Checkbox + community name */}
										<div className='d-flex align-items-center gap-1 w-100'>
											{!isAutoCurated ? (
												<>
													<Checks
														type='checkbox'
														className='z-3 border border-gray-300 w-16px h-16px cursor-pointer'
														checked={checked}
														ref={(el: HTMLInputElement | null) => {
															if (el)
																el.indeterminate = indeterminate;
														}}
														onChange={() => handleCommunitySelect(c.id)}
														onClick={(e) => e.stopPropagation()}
													/>
													<span className='text-overflow-clamp-1 wb-break-all cursor-pointer'>
														<Avatar
															className='me-2'
															src={c.dp_s || defaultImg('community')}
															size={20}
															placeholder={defaultImg('community')}
															onError={(e) =>
																onImageError(e, 'community')
															}
														/>
														{c.name}
													</span>
												</>
											) : (
												<div
													className={classNames(
														'd-flex align-items-center gap-1 py-1 cursor-pointer w-100',
														{
															'border border-blue-400 bg-blue-200 rounded':
																selectedCommunityIds.includes(c.id),
														},
													)}>
													<span className='w-24px h-24px bg-blue-200 d-flex align-items-center justify-content-center rounded'>
														<Icon icon='AutoFixHigh' color='primary' />
													</span>
													<span className='text-overflow-clamp-1 wb-break-all cursor-pointer'>
														{c.name}
													</span>
												</div>
											)}
										</div>

										{/* Destination brand + expand arrow */}
										{!isAutoCurated && (
											<span
												className={classNames(
													'cursor-pointer d-flex align-items-center',
													{ open: isActive },
												)}>
												{c.destination_brand && (
													<BrandDestinationPill
														logo={c.destination_brand.logo}
														name={c.destination_brand.name}
													/>
												)}
												<Icon
													icon='KeyboardArrowRight'
													className='text-gray-600'
													size='2x'
												/>
											</span>
										)}
									</div>
								);
							})}

							{/* Pagination loader */}
							{loadingMore && !isSearching && (
								<p className='text-center fw-medium text-primary mt-3'>
									<Spinner inButton isGrow isSmall color='primary' /> Loading...
								</p>
							)}

							{/* Empty state */}
							{updatedCommunities.length === 0 && !isSearching && !loadingMore && (
								<p className='mb-0 fw-medium text-gray-600'>No items found</p>
							)}
						</div>

						{/* Create new community action */}
						{onCreateNewCommunity && (
							<CreateActionButton
								label='Create a new Community'
								onClick={onCreateNewCommunity}
							/>
						)}
					</div>

					{/* ---------------------------- RIGHT PANEL : GROUPS --------------------------- */}
					{activeCommunity && (
						<div
							className={classNames(
								'panel-column flex-1 bg-white shadow-lg w-50 rounded border border-gray-300 overflow-hidden',
								{ disabled: !activeCommunity },
							)}
							onClick={(e) => e.stopPropagation()}
							role='button'
							tabIndex={0}
							onKeyDown={(e) => {
								if (e.key === 'Enter' || e.key === ' ') {
									e.preventDefault();
								}
							}}>
							{/* Group search & count */}
							<div className='bg-white position-sticky top-0 p-3'>
								<SearchInput
									id='group-search'
									className='px-2'
									value={groupSearchValue}
									onChange={(val: string) => setGroupSearchValue(val)}
									placeholder='Search Group'
									isDisabled={!activeCommunity}
								/>

								<p className='mt-2 mb-0 fw-medium text-gray-600'>
									{selectedGroupsForActiveCommunity} of {visibleGroups.length}{' '}
									Groups
								</p>
							</div>

							{/* Group list */}
							<div className='px-3 pb-3 overflow-y-auto'>
								{visibleGroups.map((g: any) => {
									const { isAutoCurated } = g;
									return (
										<div
											key={g.id}
											className={classNames(
												'd-flex align-items-center gap-1 py-1',
												{
													'margin-left-5': !isAutoCurated,
												},
											)}>
											{!isAutoCurated && (
												<>
													<Checks
														type='checkbox'
														className='z-3 border border-gray-300 w-16px h-16px cursor-pointer'
														checked={selectedGroupIds.includes(g.id)}
														onChange={() => handleGroupSelect(g.id)}
													/>
													<span className='text-overflow-clamp-1 wb-break-all cursor-pointer'>
														{g.name}
													</span>
												</>
											)}
											{isAutoCurated && (
												<div
													className={classNames(
														'd-flex align-items-center gap-1 py-1 cursor-pointer w-100',
														{
															'border border-blue-400 bg-blue-200 rounded':
																selectedGroupIds.includes(g.id),
														},
													)}
													onClick={() => handleGroupSelect(g.id)}
													role='button'
													tabIndex={0}
													onKeyDown={(e) => {
														if (e.key === 'Enter' || e.key === ' ') {
															e.preventDefault();
														}
													}}>
													<span className='w-24px h-24px bg-blue-200 d-flex align-items-center justify-content-center rounded'>
														<Icon icon='AutoFixHigh' color='primary' />
													</span>
													<span className='text-overflow-clamp-1 wb-break-all cursor-pointer'>
														{g.name}
													</span>
												</div>
											)}
										</div>
									);
								})}

								{/* Empty group state */}
								{visibleGroups.length === 0 && !groupSearchValue && (
									<p className='mb-0 fw-medium text-gray-600 text-center'>
										No items found
									</p>
								)}
							</div>

							{/* Create new group action */}
							{onCreateNewGroup && (
								<CreateActionButton
									label='Create a new Group'
									onClick={() =>
										onCreateNewGroup(
											activeCommunity
												? {
														id: activeCommunity.id,
														name: activeCommunity.name,
														type: 1,
													}
												: null,
										)
									}
								/>
							)}
						</div>
					)}
				</div>
			)}
		</div>
	);
};

export default CommunityGroupDropdown;
