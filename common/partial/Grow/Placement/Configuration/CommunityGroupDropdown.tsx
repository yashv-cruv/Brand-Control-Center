'use client';

import CustomDropdown from '@common/partial/Embed/CustomDropdown';
import { DropdownTrigger } from '@common/partial/Embed/DropdownTrigger';
import DropdownItems from '@common/partial/Embed/DropdownItems';
import { getLoopsAPI } from '@lib/api/manage';
import { getCommunitiesAPI } from '@lib/api/onbordingstep';
import React, { useCallback, useState, useEffect, useRef, useMemo } from 'react';
import { PlacementData } from '../types';
import { formatCommunityFeed, formatGroupFeed } from './dropdownFunctions';

interface CommunityGroupDropdownProps {
	feedType: string; // brand | community | group
	onChange: (updatedList: any) => void;
	setError: (error: string | null) => void;
	placementData: PlacementData | null;
	disabled?: boolean;
}

export const CommunityGroupDropdown: React.FC<CommunityGroupDropdownProps> = ({
	feedType,
	onChange,
	setError,
	placementData,
	disabled,
}) => {
	const [selectedCommunities, setSelectedCommunities] = useState<any>([]);
	const [newCommunities, setNewCommunities] = useState<any>([]);
	const [totalCount, setTotalCount] = useState<{ community: number; group: number }>({
		community: 0,
		group: 0,
	});
	// const [isDropdownTouched, setIsDropdownTouched] = useState(false);
	const [hasMoreCommunity, setHasMoreCommunity] = useState(true);
	const [communityParams, setCommunityParams] = useState<any>({
		page: 1,
		query: '',
	});
	const [communityLoader, setCommunityLoader] = useState(false);

	const [hasMoreLoops, setHasMoreLoops] = useState(true);
	const [loopsLoader, setLoopsLoader] = useState(false);
	const [initialLoopLoading, setInitialLoopLoading] = useState(false);
	const [newLoop, setNewLoops] = useState<any>([]);
	const [loopParams, setLoopParams] = useState<any>({ page: 1, query: '' });
	const [isFieldTouched, setIsFieldTouched] = useState(false);
	const previousSelectedCommunitiesRef = useRef<any[]>([]);
	const lastCommunityId = useRef<string | null>(null);

	// Handle display selected community or group on dropdown label
	useEffect(() => {
		let mappedDataForDropdown: any = [];

		switch (feedType) {
			case 'community':
				mappedDataForDropdown = formatCommunityFeed(placementData?.communities);
				break;
			case 'group':
				// @ts-ignore
				mappedDataForDropdown = formatGroupFeed(placementData?.community_loops);
				break;
			default:
				// Optionally handle unknown feed types
				mappedDataForDropdown = [];
		}

		setSelectedCommunities(mappedDataForDropdown);
	}, [feedType, placementData]);

	const handleSetTotalCount = (key: 'community' | 'group', value: number) => {
		setTotalCount((prev) => ({
			...prev,
			[key]: value,
		}));
	};

	const handleLoopList = useCallback(
		(cId: string, para: any, search: string) => {
			// eslint-disable-next-line no-restricted-globals
			const page = para.page && !isNaN(para.page) ? para.page : 1;
			setLoopParams({ page, query: '' });
			const payload = {
				page_no: page,
				limit: 10,
				...(search && { query_string: search }),
				// search_columns: ['group_name'],
				community_ids: [cId],
				sort_by: 'loop',
				sort_dir: 'asc',
				requires_at_least_one_video: true,
			};

			if (page === 1 && search.length === 0 && cId !== lastCommunityId.current) {
				setInitialLoopLoading(true);
			}
			lastCommunityId.current = cId; // Update the last cId
			setHasMoreLoops(true);
			setLoopsLoader(true);
			getLoopsAPI(payload)
				.then(({ code, data }) => {
					if (code === 200) {
						const groups = data?.loops?.map((loop: any) => ({
							value: loop?.name,
							label: loop?.name,
							id: loop?.chat_id,
						}));

						setSelectedCommunities((prevCommunities: any) => {
							return prevCommunities.map((community: any) => {
								if (community.community.id === cId) {
									const existingGroupIds = new Set(
										(community.group || []).map((group: any) => group.id),
									);

									const newGroups = groups.filter(
										(group: any) => !existingGroupIds.has(group.id),
									);

									return {
										...community,
										group: [...(community.group || []), ...newGroups],
									};
								}
								return community;
							});
						});

						// Get already selected groups from the current community
						const alreadySelectedGroups =
							selectedCommunities.find(
								(community: any) => community.community.id === cId,
							)?.group || [];

						const selectedGroupIds = alreadySelectedGroups.map(
							(group: any) => group.id,
						);

						// Separate the remaining loops
						const remainingLoops = groups.filter(
							(loop: any) => !selectedGroupIds.includes(loop.id),
						);

						setNewLoops((prevLoops: any) => {
							if (page === 1) {
								return [...alreadySelectedGroups, ...remainingLoops];
							}

							return [...prevLoops, ...remainingLoops];
						});

						if (page === 1) handleSetTotalCount('group', data?.no_of_data);

						if (data?.no_of_data === 0) {
							setHasMoreLoops(false);
						}
					}
				})
				.catch((error: any) => {
					console.error('GET LOOPS ERROR::', error);
				})
				.finally(() => {
					setInitialLoopLoading(false);
					setLoopsLoader(false);
				});
		},
		[selectedCommunities],
	);

	const handleClickOutside = () => {
		if (!isFieldTouched) setIsFieldTouched(!isFieldTouched);

		const hasCommunitiesChanged =
			JSON.stringify(selectedCommunities) !==
			JSON.stringify(previousSelectedCommunitiesRef.current);

		if (!hasCommunitiesChanged) {
			return; // Exit if selectedCommunities hasn't changed
		}

		// If there are no selected communities or empty group
		if (
			(selectedCommunities?.map((item: any) => item.group || []).flat().length === 0 &&
				feedType === 'group') ||
			selectedCommunities?.length === 0
		) {
			previousSelectedCommunitiesRef.current = selectedCommunities;
			return;
		}

		const updatedValue: {
			community_ids?: string[];
			community_loop_ids?: { community_id: string; loop_id: string }[];
		} = {};

		if (feedType === 'community') {
			updatedValue.community_ids = selectedCommunities.map(
				(item: any) => item?.community?.id ?? null,
			);
		}

		if (feedType === 'group') {
			updatedValue.community_loop_ids = selectedCommunities.flatMap(
				(community: any) =>
					community?.group?.map((group: any) => ({
						community_id: community?.community?.id ?? null,
						loop_id: group?.id ?? null,
					})) ?? [],
			);
		}

		onChange(updatedValue);
		previousSelectedCommunitiesRef.current = selectedCommunities;
	};

	const toggleSelection = useCallback(
		(communityItem: any) => {
			setSelectedCommunities((prev: any) => {
				const exists = prev.some((item: any) => item.community?.id === communityItem.id);
				if (exists) {
					// Remove community if it exists
					setNewLoops([]);
					return prev.filter((item: any) => item.community?.id !== communityItem.id);
				}
				if (feedType === 'group') handleLoopList(communityItem?.id, { page: 1 }, '');
				// Add community if it doesn't exist
				return [...prev, { community: communityItem }];
			});
		},
		[feedType, handleLoopList],
	);

	const getCommunities = useCallback(async (params: any, search: string) => {
		// eslint-disable-next-line no-restricted-globals
		const page = params.page && !isNaN(params.page) ? params.page : 1;
		setCommunityParams({ page, query: '' });

		const payload = {
			page_no: page,
			limit: 10,
			...(search && { query_string: search }),
			search_columns: ['community_name'],
			sort_by: 'community',
			sort_dir: 'asc',
		};
		setHasMoreCommunity(true);
		setCommunityLoader(true);
		getCommunitiesAPI(payload)
			.then((data: any) => {
				const communities = data?.data?.communities || [];
				if (!Array.isArray(communities)) {
					throw new TypeError('communities is not an array');
				}
				const output = communities.map((community: any) => ({
					value: community?.name,
					label: community?.name,
					icon: community?.dp,
					id: community?.community_id,
				}));

				// Remove duplicates from output based on id
				setNewCommunities((prevCommunities: any) => {
					const filteredOutput = output.filter(
						(community: any) =>
							!prevCommunities.some(
								(prevCommunity: any) => prevCommunity.id === community.id,
							),
					);
					return [...prevCommunities, ...filteredOutput];
				});

				if (params.page === 1) handleSetTotalCount('community', data?.data?.no_of_data);

				if (data?.data?.no_of_data === 0) {
					setHasMoreCommunity(false);
				}
			})
			.catch((error: any) => {
				console.error('GET COMMUNITIES ERROR::', error);
			})
			.finally(() => setCommunityLoader(false));
	}, []);

	useEffect(() => {
		if (feedType === 'community') {
			getCommunities(1, '');
		}
	}, [feedType, getCommunities]);

	/* Handle Field Validation */
	useEffect(() => {
		if (feedType === 'community') {
			setError(selectedCommunities.length === 0 ? 'Select Community' : null);
		}
		if (feedType === 'group') {
			setError(
				selectedCommunities.map((item: any) => item.group || []).flat().length === 0
					? 'Select Community'
					: null,
			);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [feedType, selectedCommunities]);

	const getFeedType = useCallback(() => {
		const feedTypeMap = {
			brand: 'brand_feed',
			community: 'community_feed',
			group: 'loop_feed',
		};

		return feedTypeMap[feedType as 'brand' | 'community' | 'group'] || '';
	}, [feedType]);

	// Flattens and maps group labels from selected communities.
	const mappedGroups = useMemo(() => {
		// Flatten all group data across selected communities
		const allGroups = selectedCommunities.flatMap((community: any) => community.group || []);
		if (allGroups.length === 0) return [];
		return allGroups.map((group: { label: string; value: string }) => ({
			label: group.label,
			value: group.value,
		}));
	}, [selectedCommunities]);

	const selectedGroupsCount = mappedGroups.length;
	const selectedCommunitiesCount = selectedCommunities.length;

	return (
		<>
			<div className='col-12 col-md-6 col-xxl-4'>
				<CustomDropdown
					embedType={getFeedType()}
					selectedCommunities={selectedCommunities}
					loopList={newLoop}
					communityList={newCommunities}
					totalCount={totalCount}
					isDropdownTouched={isFieldTouched}
					onOutsideClick={handleClickOutside}
					onDropdownToggle={(isOpen: boolean) => {
						const selectedIds = selectedCommunities.map(
							(item: any) => item.community.id,
						);
						const prioritizedCommunities = newCommunities.filter((comm: any) =>
							selectedIds.includes(comm.id),
						);

						// Filter remaining communities and sort by label (special characters first)
						const remainingCommunities = newCommunities
							.filter((comm: any) => !selectedIds.includes(comm.id))
							.sort((a: any, b: any) => a.label.localeCompare(b.label));

						setNewCommunities([...prioritizedCommunities, ...remainingCommunities]);

						if (!isFieldTouched && !isOpen) {
							setIsFieldTouched(!isFieldTouched);
						}
						// setIsDropdownTouched(!isDropdownTouched);
					}}
					onViewLoop={(communityItem) => {
						if (feedType === 'group')
							handleLoopList(communityItem?.id, { page: 1 }, '');
					}}
					onSelect={(select) => {
						toggleSelection(select);
						// setIsFormikDirty(true);
					}}
					onLoopSelect={(item, selectedCommunity) => {
						setSelectedCommunities((prevSelectedCommunities: any) => {
							// Find the matching community
							const communityIndex = prevSelectedCommunities.findIndex(
								(selected: any) => selected.community.id === selectedCommunity.id,
							);

							let updatedCommunities = [...prevSelectedCommunities];

							if (communityIndex === -1) {
								// If the community doesn't exist, add it with the selected item
								return [
									...prevSelectedCommunities,
									{
										community: selectedCommunity,
										group: [item],
									},
								];
							}

							// If community exists, update its group
							const existingCommunity = {
								...updatedCommunities[communityIndex],
								group: [...(updatedCommunities[communityIndex].group || [])], // Clone group
							};

							const itemIndexInGroup = existingCommunity.group.findIndex(
								(groupItem: any) => groupItem.id === item.id,
							);

							if (itemIndexInGroup > -1) {
								// If item exists, remove it
								existingCommunity.group.splice(itemIndexInGroup, 1);
							} else {
								// If item doesn't exist, add it
								existingCommunity.group.push(item);
							}

							// If the group becomes empty, remove the community entirely
							if (existingCommunity.group.length === 0) {
								updatedCommunities = updatedCommunities.filter(
									(_, index) => index !== communityIndex,
								);
							} else {
								// Otherwise, update the community in the array
								updatedCommunities[communityIndex] = existingCommunity;
							}

							return updatedCommunities;
						});
					}}
					hasMoreCommunity={hasMoreCommunity}
					communityParams={communityParams}
					CommunityIsLoading={communityLoader}
					handleParamsCommunity={(page: number, search: string) => {
						getCommunities(
							{
								page: page && !Number.isNaN(page) ? page : 1,
							},
							search,
						);
					}}
					hasMoreLoop={hasMoreLoops}
					LoopParams={loopParams}
					initialLoopLoading={initialLoopLoading}
					LoopIsLoading={loopsLoader}
					handleParamsLoop={(cid: any, p: number, search: any) => {
						// eslint-disable-next-line no-restricted-globals
						const pageNumber = p && !isNaN(p) ? p : 1;
						handleLoopList(cid, { page: pageNumber }, search);
					}}
					isDisabled={disabled}
				/>

				{selectedCommunitiesCount !== 0 && (
					<div className='mt-2'>
						<DropdownItems
							itemList={selectedCommunities.map((item: any) => item.community)}
							type='community'
							title={`${selectedCommunitiesCount} ${
								selectedCommunitiesCount > 1 ? 'communities' : 'community'
							} selected`}
						/>
					</div>
				)}
				{isFieldTouched && feedType === 'community' && selectedCommunitiesCount === 0 && (
					<p className='small text-danger mb-0'>
						Please select community name to see preview
					</p>
				)}
				{isFieldTouched && feedType === 'group' && selectedCommunitiesCount === 0 && (
					<p className='small text-danger mb-0'>
						Please select community name to see preview
					</p>
				)}
			</div>

			{feedType === 'group' && (
				<div className='col-12 col-md-6 col-xxl-4'>
					<DropdownTrigger
						label='Group'
						placeholder='No groups selected'
						variant='Text'
						items={mappedGroups}
						viewOnly
						isValid={!(isFieldTouched && selectedGroupsCount === 0)}
						open={false}
						setOpen={() => null}
						disabled={disabled}
					/>

					{selectedGroupsCount !== 0 && (
						<div className='mt-2'>
							<DropdownItems
								itemList={mappedGroups}
								type='group'
								title={`${selectedGroupsCount} ${
									selectedGroupsCount > 1 ? 'groups' : 'group'
								} selected`}
							/>
						</div>
					)}
					{isFieldTouched && feedType === 'group' && selectedGroupsCount === 0 && (
						<p className='small text-danger mb-0'>
							Please select group name to see preview
						</p>
					)}
				</div>
			)}
		</>
	);
};
