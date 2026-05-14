'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DropdownTrigger } from '@common/partial/Embed/DropdownTrigger';
import useEventOutside from '@hooks/useEventOutside';
import { getCommunitiesFromDsAPI, getGroupsFromDsAPI } from '@lib/api/social-imports';
import showNotification from '@components/extras/showNotification';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { useEeUploadStore } from '@providers/stores/EngageEngine/uploads';
import Icon from '@components/icon/Icon';
import { Community, TDropdownProps, Group, TSelectedItems, TPillSelections } from './types';
import { DropdownMenu } from './DropdownMenu';
import { SelectedItemsPopover } from './SelectedItemsPopover';
import { useModal } from '../../../../context/modalHandlerContext';

/**
 * This dropdown is used exclusively for curating social imports and "Manage Links", specifically for selecting a community or group.
 * It fetches the DS community and group list via an API that does not support pagination or search functionality.
 */

export const Dropdown: React.FC<TDropdownProps> = ({
	defaultCommunityId,
	defaultGroupId,
	defaultSelectedItems,
	hasPermission,
	handleSelectCommunity,
	handleSelectGroup,
	/* This all options config will apply for both community and group dropdown */
	isValid,
	options,
}) => {
	const { openModal } = useModal();
	const { track } = useRudderEvents();
	const isFirstRender = useRef(true);
	const dropdownRef = useRef(null);
	const { selectedCommunityIds } = useEeUploadStore();

	const [open, setOpen] = useState(false);
	const [communities, setCommunities] = useState<Community[]>([]);
	const [isGroupFetching, setIsGroupFetching] = useState(false);
	const [groupApiController, setGroupApiController] = useState<AbortController | null>(null);
	const [selectedItems, setSelectedItems] = useState<TSelectedItems>(defaultSelectedItems ?? {});
	const [pillSelections, setPillSelections] = useState<TPillSelections>({
		communities: [],
		groups: [],
	});

	const finalOptions: TDropdownProps['options'] = {
		hiddenCountSuffix: options?.hiddenCountSuffix ?? 'more',
		menu: {
			showItemCountWithLabel: options?.menu?.showItemCountWithLabel ?? true,
			showSearchBar: options?.menu?.showSearchBar ?? true,
			showCTAButton: options?.menu?.showCTAButton ?? true,
		},
		showConnectorIcon: options?.showConnectorIcon ?? false,
	};

	// Clicking outside to close
	const closeMenu = useCallback(() => {
		if (open !== null && !!setOpen) {
			setOpen(false);
		}
	}, [open, setOpen]);
	useEventOutside(dropdownRef, 'mousedown', closeMenu);

	const parseCommunitiesData = (data: any[]): Community[] => {
		if (!data) return [];
		return data.map((item: Record<string, any>) => ({
			value: item.id,
			label: item.name,
			children: [],
			handle: item.handle,
			isNew: item.is_new,
			dp: item.profile_image,
			type: item.type,
			destinationBrand: {
				id: item.destination_brand.brand_id,
				name: item.destination_brand.name,
				logo: item.destination_brand.logo,
			},
		}));
	};

	const parseGroupData = (data: any[]): Group[] => {
		if (!data) return [];
		return data.map((item) => ({
			value: item.id,
			label: item.name,
			isNew: item.is_new,
		}));
	};

	const getSelected = useCallback(
		(list: Community[] | undefined, selected: TSelectedItems | undefined) => {
			if (!list || !selected) {
				return {
					parentSelected: [],
					childSelected: [],
				};
			}

			const parentSelected: { label: string; value: string }[] = [];
			const childSelected: { label: string; value: string }[] = [];

			// parent selection in one pass
			list.forEach((item) => {
				const children = selected[item.value];
				if (children) {
					parentSelected.push({ label: item.label, value: item.value });
					// push children also—no duplicate loops
					children.forEach((child) => {
						childSelected.push({ label: child.label, value: child.value });
					});
				}
			});

			return { parentSelected, childSelected };
		},
		[],
	);

	const updateSelection = useCallback(
		(selected: TSelectedItems) => {
			const { parentSelected, childSelected } = getSelected(communities, selected);

			setPillSelections({ communities: parentSelected, groups: childSelected });
			setSelectedItems(selected);
			handleSelectCommunity(parentSelected);
			handleSelectGroup(childSelected);
		},
		[communities, handleSelectCommunity, handleSelectGroup, getSelected],
	);

	/**
	 * Handles setting default group selection when communityId and groupId are provided.
	 */
	const handleDefaultSelection = async (
		communityId?: string,
		groupId?: string,
		parsedCommunities?: Community[],
	) => {
		if (!communityId) return;
		try {
			const { data: groups } = await getGroupsFromDsAPI({ community_id: communityId });

			// Find the community to get its label
			const selectedCommunity = parsedCommunities?.find((comm) => comm.value === communityId);

			if (!selectedCommunity) {
				console.warn('Community not found for default selection');
				return;
			}

			const selectedGroup = groups.find((group: any) => group.id === groupId);
			const parsedGroupsData = parseGroupData(groups);

			// Update the community with its groups
			const communityIndex = parsedCommunities?.findIndex(
				(community) => community.value === communityId,
			);
			if (communityIndex !== undefined && communityIndex !== -1 && parsedCommunities) {
				const updatedCommunities = [...parsedCommunities];
				updatedCommunities[communityIndex] = {
					...updatedCommunities[communityIndex],
					children: parsedGroupsData,
				};
				setCommunities(updatedCommunities);
			}

			const newSelectedItems = {
				[communityId]: selectedGroup
					? [{ value: selectedGroup.id, label: selectedGroup.name }]
					: [],
			};

			// Manually set pill selections since communities state might not be updated yet
			setPillSelections({
				communities: [{ value: selectedCommunity.value, label: selectedCommunity.label }],
				groups: selectedGroup
					? [{ value: selectedGroup.id, label: selectedGroup.name }]
					: [],
			});

			setSelectedItems(newSelectedItems);
			handleSelectCommunity([
				{ value: selectedCommunity.value, label: selectedCommunity.label },
			]);
			handleSelectGroup(
				selectedGroup ? [{ value: selectedGroup.id, label: selectedGroup.name }] : [],
			);
		} catch (error) {
			console.error('Failed to fetch groups for default selection:', error);
		}
	};

	// On first load, use defaultSelectedItems to preselect communities and groups
	const applyDefaultSelections = (data: Community[]) => {
		if (!defaultSelectedItems || Object.keys(defaultSelectedItems).length === 0) return;
		const { parentSelected, childSelected } = getSelected(data, defaultSelectedItems);
		setPillSelections({ communities: parentSelected, groups: childSelected });
	};

	const fetchCommunities = async () => {
		try {
			const { code, data } = await getCommunitiesFromDsAPI();

			if (code !== 200) {
				setCommunities([]);
				return;
			}

			const parsedCommunities = parseCommunitiesData(data);
			setCommunities(parsedCommunities);

			// Handle default selection only on first render
			if (isFirstRender.current && defaultCommunityId) {
				await handleDefaultSelection(defaultCommunityId, defaultGroupId, parsedCommunities);
			}
			// Handle to update pillselection if receive value of "defaultSelectedItems" state
			if (isFirstRender.current) {
				applyDefaultSelections(parsedCommunities);
			}
		} catch (error) {
			showNotification('Error', 'Failed to fetch communities');
			setCommunities([]);
		} finally {
			isFirstRender.current = false;
		}
	};

	const fetchGroups = useCallback(
		async (communityId?: string, selectToAllChildren?: boolean) => {
			if (!communityId) return;

			// Create a new AbortController before every request
			const newController = new AbortController();
			setGroupApiController(newController); // Set new controller to state

			try {
				setIsGroupFetching(true);
				const { code, data } = await getGroupsFromDsAPI(
					{ community_id: communityId },
					newController.signal,
				);
				if (code === 200) {
					const parsedGroupsData = parseGroupData(data);

					// Find the index of the community in the array
					const communityIndex = communities.findIndex(
						(community) => community.value === communityId,
					);

					// If the community exists, update its children with the parsedGroupsData
					if (communityIndex !== -1) {
						const updatedCommunities = [...communities];
						updatedCommunities[communityIndex] = {
							...updatedCommunities[communityIndex],
							children: parsedGroupsData,
						};
						// Set the updated communities array
						setCommunities(updatedCommunities);
					}

					if (selectToAllChildren) {
						updateSelection({
							...selectedItems,
							[communityId]: parsedGroupsData.map(({ isNew, ...rest }) => ({
								...rest,
							})),
						});
					}
				}
			} catch (error) {
				if (error instanceof Error && error.name !== 'CanceledError') {
					showNotification('Error', 'Failed to fetch groups');
				}
			} finally {
				setIsGroupFetching(false);
			}
		},
		[
			selectedItems,
			communities,
			setGroupApiController,
			setIsGroupFetching,
			setCommunities,
			updateSelection,
		],
	);

	useEffect(() => {
		if (selectedCommunityIds.length === 0) {
			setSelectedItems({});
			setPillSelections({
				communities: [],
				groups: [],
			});
		}
	}, [selectedCommunityIds]);

	useEffect(() => {
		fetchCommunities();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div className='w-100 d-flex gap-3 align-items-center flex-grow-1'>
			<div className='w-100 position-relative' ref={dropdownRef}>
				<div className='d-flex flex-column gap-2'>
					<DropdownTrigger
						label='Community'
						placeholder='Select Community'
						open={open}
						setOpen={setOpen}
						variant='Pill'
						items={pillSelections.communities}
						isValid={isValid ?? pillSelections.communities.length !== 0}
						disabled={!hasPermission}
						hiddenCountSuffix={finalOptions.hiddenCountSuffix}
						isLoading={isFirstRender.current}
					/>
					<SelectedItemsPopover variant='community' data={pillSelections.communities} />
				</div>

				<DropdownMenu
					items={communities}
					selectedItems={selectedItems}
					updateSelection={updateSelection}
					open={open}
					isListScrollable
					isFetchingChildren={isGroupFetching}
					onSelectParent={(item, selectToAllChildren) => {
						if (isGroupFetching && groupApiController) {
							groupApiController.abort(); // Abort the previous request
						}

						fetchGroups(item.value, selectToAllChildren);
					}}
					onParentCtaClick={() => {
						openModal('community');
						track('NewCommunityClicked', {});
					}}
					onChildCtaClick={(parentItem) => {
						const selectedCommunity = parentItem?.value
							? JSON.stringify({
									id: parentItem?.value,
									name: parentItem?.label,
									type: parentItem?.type,
							  })
							: undefined;
						openModal('group', selectedCommunity);
						track('NewGroupClicked', {});
					}}
					options={finalOptions.menu}
					isOpenOption='top'
				/>
			</div>

			{finalOptions.showConnectorIcon && (
				<div className={pillSelections.communities.length > 0 ? 'mb-4' : ''}>
					<Icon icon='KeyboardArrowRight' size='lg' className='text-gray-600' />
				</div>
			)}

			{/* Disabled state dropdown */}
			<div className='w-100 d-flex flex-column gap-2'>
				<DropdownTrigger
					label='Group'
					placeholder='Select Group'
					open={false}
					setOpen={() => null}
					variant='Pill'
					items={pillSelections.groups}
					isValid
					viewOnly
					isLoading={isFirstRender.current}
				/>
				<SelectedItemsPopover variant='group' data={pillSelections.groups} />
			</div>
		</div>
	);
};
