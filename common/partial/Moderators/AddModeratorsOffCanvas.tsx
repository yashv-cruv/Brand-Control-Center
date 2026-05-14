import React, { FC, useEffect, useState, useRef, useCallback } from 'react';
import { debounce } from 'lodash';
import Button from '@components/bootstrap/Button';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Spinner from '@components/bootstrap/Spinner';
import SearchInput from '@components/forms/SearchInput';
import { getCommunityMembersAPI } from '@lib/api/community';
import CommunityMemberCard from './CommunityMemberCard';
import NoResultsState from '../CommonNoResult';

interface IAddModeratorsProps {
	defaultModerators: any[]; // Community Moderators Only
	communityId: string; // Added this to identify which community's members to fetch
	isCanvasOpen: boolean;
	isAdding: boolean; // API Response loading prop
	setIsCanvasOpen(isOpen: boolean): void;
	onAddModerators(...args: any): void;
}

const AddModeratorsOffCanvas: FC<IAddModeratorsProps> = ({
	defaultModerators,
	communityId,
	isCanvasOpen,
	isAdding,
	setIsCanvasOpen,
	onAddModerators,
}) => {
	const [searchInputVal, setSearchInputVal] = useState('');
	const [debouncedSearchValue, setDebouncedSearchValue] = useState('');
	const [membersList, setMembersList] = useState<any[]>([]);
	const [filteredMembersList, setFilteredMembersList] = useState<any[]>([]);
	const [selectedModerators, setSelectedModerators] = useState<any[]>([]);
	const [newlySelectedModerators, setNewlySelectedModerators] = useState<any[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [hasMore, setHasMore] = useState(true);
	const [paginationConfig, setPaginationConfig] = useState({
		pageNo: 1,
		limit: 10,
	});

	// Create a memoized debounced function with useCallback
	const debouncedSearch = useCallback(
		debounce((value: string) => {
			setDebouncedSearchValue(value);
		}, 500),
		[], // Empty dependency array ensures this is only created once
	);

	// Create a ref for the intersection observer
	const observerRef = useRef<IntersectionObserver | null>(null);
	const lastMemberElementRef = useCallback(
		(node: HTMLDivElement | null) => {
			if (isLoading) return;

			// Disconnect previous observer if it exists
			if (observerRef.current) {
				observerRef.current.disconnect();
			}

			// Create new intersection observer
			observerRef.current = new IntersectionObserver(
				(entries) => {
					// If the last element is intersecting (visible) and we're not loading and we have more to load
					if (entries[0].isIntersecting && !isLoading && hasMore) {
						loadMoreMembers();
					}
				},
				{
					rootMargin: '100px', // Load more when user is 100px from the bottom
					threshold: 0.1,
				},
			);

			// Observe the new node
			if (node) {
				observerRef.current.observe(node);
			}
		},
		[isLoading, hasMore],
	);

	// Fetch members function for initial load or reset
	const fetchMembers = useCallback(async () => {
		if (!communityId) return;

		try {
			setIsLoading(true);
			const payload = {
				community_id: communityId,
				page_no: 1,
				limit: paginationConfig.limit,
				query_string: debouncedSearchValue || undefined, // Use query_string instead of search
			};

			const response = await getCommunityMembersAPI(payload);

			// Check if response has members data and access the members property
			if (response && response.data && response.data.members) {
				const newMembers = response.data.members;
				setMembersList(newMembers);

				// If returned members count is less than limit, we've reached the end
				setHasMore(newMembers.length === paginationConfig.limit);

				// Set page number for next fetch
				setPaginationConfig((prev) => ({
					...prev,
					pageNo: 2,
				}));
			} else {
				setHasMore(false);
				setMembersList([]);
			}
		} catch (error) {
			console.error('Error fetching community members:', error);
			setMembersList([]);
			setHasMore(false);
		} finally {
			setIsLoading(false);
		}
	}, [communityId, paginationConfig.limit, debouncedSearchValue]);

	// Function to load more members when scroll reaches bottom
	const loadMoreMembers = useCallback(async () => {
		if (isLoading || !hasMore || !communityId) return;

		try {
			setIsLoading(true);
			const payload = {
				community_id: communityId,
				page_no: paginationConfig.pageNo,
				limit: paginationConfig.limit,
				query_string: debouncedSearchValue || undefined,
			};

			const response = await getCommunityMembersAPI(payload);

			if (response && response.data && response.data.members) {
				const newMembers = response.data.members;

				// Append new members to the list
				setMembersList((prev) => [...prev, ...newMembers]);

				// Check if we've reached the end
				setHasMore(newMembers.length === paginationConfig.limit);

				// Increment page number
				setPaginationConfig((prev) => ({
					...prev,
					pageNo: prev.pageNo + 1,
				}));
			} else {
				setHasMore(false);
			}
		} catch (error) {
			console.error('Error loading more community members:', error);
			setHasMore(false);
		} finally {
			setIsLoading(false);
		}
	}, [communityId, isLoading, hasMore, paginationConfig, debouncedSearchValue]);

	// Filter members list to exclude those who are already admins
	useEffect(() => {
		if (membersList.length > 0 && selectedModerators.length >= 0) {
			// Create a Set of member IDs that are already admins for O(1) lookup
			const moderatorIds = new Set(
				selectedModerators.map((moderator) => moderator.member_id),
			);

			// Filter out members who are already admins
			const filtered = membersList.filter((member) => !moderatorIds.has(member.member_id));

			setFilteredMembersList(filtered);
		} else {
			setFilteredMembersList([]);
		}
	}, [membersList, selectedModerators]);

	// Reset and fetch when canvas opens
	useEffect(() => {
		if (isCanvasOpen) {
			// Initialize with default moderators
			setSelectedModerators(defaultModerators);
			setNewlySelectedModerators([]);

			// Only reset search if it's a fresh open (not a search-triggered refresh)
			if (!debouncedSearchValue) {
				setPaginationConfig({
					pageNo: 1,
					limit: 10,
				});
				setMembersList([]);
				setFilteredMembersList([]);
				setHasMore(true);
				fetchMembers();
			}
		}

		// Clean up debounce on unmount
		return () => {
			debouncedSearch.cancel();
		};
	}, [defaultModerators, isCanvasOpen, fetchMembers, debouncedSearch, debouncedSearchValue]);

	// Effect to trigger fetch when debounced search value changes
	useEffect(() => {
		if (isCanvasOpen && debouncedSearchValue !== undefined) {
			// Reset pagination and prepare for new search
			setPaginationConfig({
				pageNo: 1,
				limit: 10,
			});
			setMembersList([]);
			setFilteredMembersList([]);
			setHasMore(true);
			fetchMembers();
		}
	}, [debouncedSearchValue, fetchMembers, isCanvasOpen]);

	// Handle search input change
	const handleOnChange = (val: string) => {
		setSearchInputVal(val); // Update UI immediately
		debouncedSearch(val); // Trigger debounced search
	};

	// Helper to check if member ID exists in the default moderators list
	const isDefaultModerator = (memberId: string) => {
		return defaultModerators.some((mod) => mod.member_id === memberId);
	};

	// Handle adding a member to selected moderators
	const handleAdd = (memberID: string) => {
		const findMember = membersList.find(({ member_id }) => member_id === memberID);
		if (findMember) {
			// Add to selected moderators list
			setSelectedModerators((prev) => [...prev, findMember]);

			// If this is not already in default moderators, add to newly selected list
			if (!isDefaultModerator(memberID)) {
				setNewlySelectedModerators((prev) => [...prev, findMember]);
			}
		}
	};

	// Handle removing a member from selected moderators
	const handleRemove = (memberID: string) => {
		// Remove from selected moderators list
		setSelectedModerators((prev) => prev.filter((mod) => mod.member_id !== memberID));

		// Also remove from newly selected list if present
		setNewlySelectedModerators((prev) => prev.filter((mod) => mod.member_id !== memberID));
	};

	// Submit only the newly selected moderators
	const handleSubmit = () => {
		onAddModerators(newlySelectedModerators);
	};

	// Clean up function when closing the canvas
	const onClose = () => {
		// Disconnect observer if it exists
		if (observerRef.current) {
			observerRef.current.disconnect();
		}

		// Reset all states
		setIsCanvasOpen(false);
		setSelectedModerators([]);
		setNewlySelectedModerators([]);
		setMembersList([]);
		setFilteredMembersList([]);
		setSearchInputVal('');
		setDebouncedSearchValue('');
		setPaginationConfig({
			pageNo: 1,
			limit: 10,
		});
		setHasMore(true);
	};

	// Calculate the number of newly added moderators
	const newlyAddedCount = newlySelectedModerators.length;

	return (
		<OffCanvas
			setOpen={setIsCanvasOpen}
			isOpen={isCanvasOpen}
			titleId='add-moderators-canvas'
			placement='end'>
			<OffCanvasHeader
				setOpen={(e: boolean) => {
					setIsCanvasOpen(e);
					onClose();
				}}>
				<OffCanvasTitle id='add-moderators-canvas' className='fs-6 fw-semibold'>
					Add Admins
				</OffCanvasTitle>
			</OffCanvasHeader>

			<OffCanvasBody>
				<div className='row'>
					<div className='col-12 mb-4'>
						<FormGroup style={{ minWidth: '332px' }}>
							<SearchInput
								id='searchInput'
								onChange={handleOnChange}
								value={searchInputVal}
							/>
						</FormGroup>
					</div>

					<div className='col-12 d-flex flex-column gap-3 mb-3'>
						{selectedModerators?.map((item: any, index: number) => (
							<CommunityMemberCard
								// eslint-disable-next-line react/no-array-index-key
								key={index}
								items={{ ...item, id: item.member_id }}
								selectedList={selectedModerators}
								onRemove={handleRemove}
							/>
						))}
					</div>

					<div className='col-12'>
						{filteredMembersList?.length > 0 && (
							<p className='fs-6'>Community Members</p>
						)}
					</div>

					<div className='col-12 d-flex flex-column gap-3'>
						{filteredMembersList?.map((item: any, index: number) => (
							<div
								key={index?.toString()}
								ref={
									index === filteredMembersList.length - 1
										? lastMemberElementRef
										: null
								}>
								<CommunityMemberCard
									items={{ ...item, id: item.member_id }}
									onAdd={handleAdd}
									onRemove={handleRemove}
									selectedList={selectedModerators}
								/>
							</div>
						))}

						{/* Loading indicator */}
						{isLoading && (
							<div className='d-flex justify-content-center my-3'>
								<Spinner color='primary' />
							</div>
						)}

						{/* No members available */}
						{filteredMembersList?.length === 0 &&
							!isLoading &&
							searchInputVal === '' && (
								<div className='d-flex justify-content-center text-center mt-5'>
									<p className='text-muted text-wrap' style={{ width: '254px' }}>
										No Community Members are available to add as Admin
									</p>
								</div>
							)}

						{/* No search results */}
						{filteredMembersList?.length === 0 &&
							!isLoading &&
							searchInputVal !== '' && (
								<NoResultsState title={`No results for "${searchInputVal}"`} />
							)}
					</div>
				</div>
			</OffCanvasBody>

			<div className='row m-0'>
				<div className='col-auto p-3 d-flex gap-3'>
					<Button
						color='primary'
						isDisable={
							isAdding || newlyAddedCount === 0 // Disable if no new moderators selected
						}
						onClick={handleSubmit}>
						{isAdding && <Spinner color='light' isSmall inButton />}
						Add Admins
						{newlyAddedCount > 0 && ` (${newlyAddedCount})`}
					</Button>

					<Button color='primary' isLink onClick={onClose} isDisable={isAdding}>
						Cancel
					</Button>
				</div>
			</div>
		</OffCanvas>
	);
};

export default AddModeratorsOffCanvas;
