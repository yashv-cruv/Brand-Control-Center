'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DropdownTrigger } from '@common/partial/Embed/DropdownTrigger';
import useEventOutside from '@hooks/useEventOutside';
import { getCommunitiesFromDsAPI, getGroupsFromDsAPI } from '@lib/api/social-imports';
import showNotification from '@components/extras/showNotification';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { Community, Group, TPillSelections } from '../Curate/CommunityGroupDropdown/types';
import { DropdownMenu } from '../Curate/CommunityGroupDropdown/DropdownMenu';
import { SelectedItemsPopover } from '../Curate/CommunityGroupDropdown/SelectedItemsPopover';
import { useModal } from '../../../context/modalHandlerContext';
import { TSelectedItems, TDropdownProps } from './type';

export const Dropdown: React.FC<TDropdownProps> = ({
	defaultCommunityId,
	defaultGroupId,
	defaultSelectedItems,
	hasPermission,
	handleSelectCommunity,
	handleSelectGroup,
	isValid,
	options,
	isOpen,
	isOpenOption,
	isSpinner,
}) => {
	const { openModal } = useModal();
	const { track } = useRudderEvents();

	const isFirstRender = useRef(true);
	const appliedDefaultRef = useRef(false);
	const dropdownRef = useRef(null);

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
	};

	// Click outside to close
	const closeMenu = useCallback(() => {
		if (open !== null && !!setOpen) setOpen(false);
	}, [open]);
	useEventOutside(dropdownRef, 'mousedown', closeMenu);

	const parseCommunitiesData = (data: any[]): Community[] =>
		data?.map((item: any) => ({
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
		})) || [];

	const parseGroupData = (data: any[]): Group[] =>
		data?.map((item) => ({ value: item.id, label: item.name, isNew: item.is_new })) || [];

	const getSelected = useCallback(
		(list: Community[] | undefined, selected: TSelectedItems | undefined) => {
			if (!list || !selected) return { parentSelected: [], childSelected: [] };
			const parentSelected: { label: string; value: string }[] = [];
			const childSelected: { label: string; value: string }[] = [];

			list.forEach((item) => {
				const children = selected[item.value];
				if (children?.length) {
					parentSelected.push({ label: item.label, value: item.value });
					children.forEach((child) =>
						childSelected.push({ label: child.label, value: child.value }),
					);
				}
			});

			return { parentSelected, childSelected };
		},
		[],
	);

	// Update selection
	const updateSelection = useCallback(
		(selected: TSelectedItems) => {
			const { parentSelected, childSelected } = getSelected(communities, selected);
			setPillSelections({ communities: parentSelected, groups: childSelected });
			setSelectedItems(selected);
			handleSelectCommunity(parentSelected);
			handleSelectGroup(childSelected);
		},
		[communities, getSelected, handleSelectCommunity, handleSelectGroup],
	);

	// Fetch groups for a community
	const fetchGroups = useCallback(
		async (communityId?: string, selectToAllChildren?: boolean) => {
			if (!communityId) return;

			if (groupApiController) groupApiController.abort();
			const controller = new AbortController();
			setGroupApiController(controller);

			try {
				setIsGroupFetching(true);
				const { code, data } = await getGroupsFromDsAPI(
					{ community_id: communityId },
					controller.signal,
				);
				if (code === 200) {
					const parsedGroups = parseGroupData(data);
					const idx = communities.findIndex((c) => c.value === communityId);
					if (idx !== -1) {
						const updated = [...communities];
						updated[idx] = { ...updated[idx], children: parsedGroups };
						setCommunities(updated);
					}
					if (selectToAllChildren) {
						updateSelection({
							...selectedItems,
							[communityId]: parsedGroups.map(({ isNew, ...rest }) => ({ ...rest })),
						});
					}
				}
			} catch (err) {
				if (err instanceof Error && err.name !== 'CanceledError') {
					showNotification('Error', 'Failed to fetch groups');
				}
			} finally {
				setIsGroupFetching(false);
			}
		},
		[communities, selectedItems, groupApiController, updateSelection],
	);

	// Apply default selection once communities are loaded
	useEffect(() => {
		if (!communities.length || appliedDefaultRef.current) return;

		const applyDefaults = async () => {
			const selection: TSelectedItems = {};

			if (defaultCommunityId?.length) {
				for (const cid of defaultCommunityId) {
					let groups: any[] = [];
					if (defaultGroupId?.length) {
						try {
							const res = await getGroupsFromDsAPI({ community_id: cid });
							groups = res.data.filter((g: any) => defaultGroupId.includes(g.id));
						} catch (err) {
							console.error('Failed to fetch default groups', err);
						} finally {
							isFirstRender.current = false;
						}
					}
					selection[cid] = groups.map((g) => ({ value: g.id, label: g.name }));
				}
				appliedDefaultRef.current = true;
				updateSelection(selection);
			}
		};

		applyDefaults();
	}, [communities, defaultCommunityId, defaultGroupId, updateSelection]);

	// Fetch communities on mount
	useEffect(() => {
		const fetchCommunities = async () => {
			try {
				const { code, data } = await getCommunitiesFromDsAPI();
				if (code === 200) setCommunities(parseCommunitiesData(data));
			} catch {
				showNotification('Error', 'Failed to fetch communities');
				setCommunities([]);
			}
		};
		fetchCommunities();
	}, []);

	// Reset selection on drawer open
	useEffect(() => {
		if (isOpen) {
			appliedDefaultRef.current = false;
			setSelectedItems({});
			setPillSelections({ communities: [], groups: [] });
		}
	}, [isOpen]);

	return (
		<div className='w-100 d-flex gap-3 flex-grow-1'>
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
						isSpinner={isSpinner}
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
					onSelectParent={(item, selectToAllChildren) =>
						fetchGroups(item.value, selectToAllChildren)
					}
					onParentCtaClick={() => {
						openModal('community');
						track('NewCommunityClicked', {});
					}}
					onChildCtaClick={(parentItem) => {
						const selectedCommunity = parentItem?.value
							? JSON.stringify({
									id: parentItem.value,
									name: parentItem.label,
									type: parentItem.type,
							  })
							: undefined;
						openModal('group', selectedCommunity);
						track('NewGroupClicked', {});
					}}
					options={finalOptions.menu}
					isOpenOption={isOpenOption}
				/>
			</div>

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
					isSpinner={isSpinner}
				/>
				<SelectedItemsPopover variant='group' data={pillSelections.groups} />
			</div>
		</div>
	);
};
