import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import Icon from '@components/icon/Icon';
import { onImageError } from '@common/function/onImageError';
import Avatar from '@components/Avatar';
import PlaceholderImg from '@assets/images/user-placeholder.png';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import { sanitizeInput } from '@components/bootstrap/utils';
import SearchInput from '@components/forms/SearchInput';
import { DropdownTrigger } from './DropdownTrigger';

interface Props {
	embedType?: string;
	communityList: any;
	loopList: any;
	selectedCommunities?: any;
	onOutsideClick(): void;
	onSelect(selected: any): void;
	onViewLoop(selected: any): void;
	onLoopSelect(item: any, currentCommunity: any): void;
	onDropdownToggle(isOpen: boolean): void;
	isDropdownTouched: boolean;
	totalCount: { community: number; group: number };
	CommunityIsLoading?: boolean;
	hasMoreCommunity?: boolean;
	communityParams?: any;
	handleParamsCommunity?: any;
	hasMoreLoop?: boolean;
	LoopParams?: any;
	LoopIsLoading?: boolean;
	initialLoopLoading?: boolean;
	handleParamsLoop?: any;
	isDisabled?: boolean;
}

type Selected = {
	community: {
		value: string;
		label: string;
		icon: string;
		id: string;
	};
	group: {
		value: string;
		label: string;
		id: string;
	}[];
};

const CustomDropdown = (Props: Props) => {
	const {
		embedType,
		communityList,
		loopList,
		onOutsideClick,
		onSelect,
		onLoopSelect,
		onViewLoop,
		onDropdownToggle,
		isDropdownTouched,
		totalCount,
		selectedCommunities,
		CommunityIsLoading,
		hasMoreCommunity,
		communityParams,
		handleParamsCommunity,
		hasMoreLoop,
		LoopParams,
		LoopIsLoading,
		initialLoopLoading,
		handleParamsLoop,
		isDisabled,
	} = Props;

	const [searchQueryCommunity, setSearchQueryCommunity] = useState(''); // Search input value
	const [searchQueryLoop, setSearchQueryLoop] = useState(''); // Search input value
	const [isOpen, setIsOpen] = useState(false); // Dropdown open/close state
	const [selectedCommunity, setSelectedCommunity] = useState<any>(null);
	const dropdownRef = useRef(null); // Ref to the dropdown container
	const listRef = useRef(null); // Ref to the list container
	const communityObserver = useRef<IntersectionObserver | null>(null); // Explicitly set type
	const loopObserver = useRef<IntersectionObserver | null>(null); // Explicitly set type

	const lastElementRef = useCallback(
		(node: HTMLDivElement) => {
			if (CommunityIsLoading) return;

			// Disconnect the previous observer instance if any
			if (communityObserver.current) {
				communityObserver.current.disconnect();
			}

			// Create a new observer instance
			communityObserver.current = new IntersectionObserver((entries) => {
				// Check if the last element is visible and if more data is available
				if (entries[0].isIntersecting && hasMoreCommunity) {
					// Call handleParams to load the next page
					const nextPage = (communityParams?.page ?? 1) + 1;
					handleParamsCommunity(nextPage, searchQueryCommunity);
				}
			});

			if (node) {
				communityObserver.current.observe(node);
			}
		},
		[
			CommunityIsLoading,
			hasMoreCommunity,
			communityParams,
			searchQueryCommunity,
			handleParamsCommunity,
		],
	);

	const loopLastElementRef = useCallback(
		(node: HTMLDivElement) => {
			if (LoopIsLoading) return;

			// Disconnect the previous observer instance if any
			if (loopObserver.current) {
				loopObserver.current.disconnect();
			}

			// Create a new observer instance
			loopObserver.current = new IntersectionObserver((entries) => {
				// Check if the last element is visible and if more data is available
				if (entries[0].isIntersecting && hasMoreLoop) {
					// Call handleParams to load the next page
					const nextPage = (LoopParams?.page ?? 1) + 1;
					handleParamsLoop(selectedCommunity.id, nextPage, searchQueryLoop);
				}
			});

			if (node) {
				loopObserver.current.observe(node);
			}
		},
		[
			LoopIsLoading,
			hasMoreLoop,
			LoopParams,
			searchQueryLoop,
			handleParamsLoop,
			selectedCommunity,
		],
	);

	// Handle click outside dropdown to close it
	// eslint-disable-next-line react-hooks/exhaustive-deps
	const handleClickOutside = (event: any) => {
		// @ts-ignore
		if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
			setIsOpen(false);
			setSearchQueryCommunity('');
			setSearchQueryLoop('');
			setSelectedCommunity(null);
			onOutsideClick();
		}
	};

	// Attach click outside event listener on mount and remove it on unmount
	React.useEffect(() => {
		document.addEventListener('mousedown', handleClickOutside);
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, [handleClickOutside]);

	// Filter items based on search query
	const filteredItems = communityList?.filter((item: any) =>
		item.label.toLowerCase().includes(searchQueryCommunity.toLowerCase()),
	);

	// Filter items based on search query
	const filteredItemsLoops = loopList?.filter((item: any) =>
		item.label.toLowerCase().includes(searchQueryLoop.toLowerCase()),
	);

	// handle search
	useEffect(() => {
		let getData: ReturnType<typeof setTimeout>;

		const handleSearchQuery = () => {
			if (searchQueryCommunity !== communityParams?.query) {
				getData = setTimeout(() => {
					handleParamsCommunity(1, searchQueryCommunity);
				}, 300);
			}

			if (searchQueryCommunity === '') {
				handleParamsCommunity(1, '');
			}
			setSelectedCommunity(null);
		};

		handleSearchQuery();

		// Clean up function for clearing timeout
		return () => clearTimeout(getData);

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [searchQueryCommunity, communityParams?.query]);

	// handle search
	useEffect(() => {
		let getData: ReturnType<typeof setTimeout>;

		const handleSearchQuery = () => {
			if (searchQueryLoop !== LoopParams?.query) {
				getData = setTimeout(() => {
					handleParamsLoop(selectedCommunity?.id, 1, searchQueryLoop);
				}, 300);
			}

			if (searchQueryLoop === '') {
				handleParamsLoop(selectedCommunity?.id, 1, '');
			}
		};

		handleSearchQuery();

		// Clean up function for clearing timeout
		return () => clearTimeout(getData);

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [searchQueryLoop, LoopParams?.query]);

	// maps group labels from selected groups.
	const mappedCommunities = useMemo(() => {
		const communities = selectedCommunities.map(({ community }: Selected) => community);
		if (!communities.length) return [];
		return communities.map(({ icon, label }: Selected['community']) => ({
			avatar: icon,
			label,
		}));
	}, [selectedCommunities]);

	const selectedCommunitiesCount = mappedCommunities.length;

	// Rendered dropdown
	return (
		<div className='position-relative' ref={dropdownRef}>
			<DropdownTrigger
				open={isOpen}
				setOpen={(open) => {
					setIsOpen(open);
					onDropdownToggle(open);
				}}
				variant='Pill'
				label='Community'
				placeholder='Select'
				disabled={isDisabled || false}
				items={mappedCommunities}
				isValid={!(isDropdownTouched && selectedCommunitiesCount === 0)}
			/>
			{isOpen && (
				<>
					<div className='bg-white border border-radius-12 bottom custom-dropdown-wrap p-3 position-absolute shadow w-100 z-3 bg-white'>
						{/* Search Section */}
						<SearchInput
							id='community-search'
							value={searchQueryCommunity}
							onChange={(value: string) => {
								let query = sanitizeInput(value);
								query = query.replace(/\s+/g, ' ').trimStart();
								setSearchQueryCommunity(query);
							}}
							placeholder='Search Community'
						/>

						{/* Item List */}
						{filteredItems?.length > 0 ? (
							<div
								className='custom-dropdown-list overflow-x-hidden overflow-y-scroll'
								style={{
									maxHeight: '300px',
								}}
								ref={listRef}>
								<span className='my-2'>
									{selectedCommunitiesCount} of {totalCount.community} Communities
								</span>
								{filteredItems.map((item: any, index: number) => (
									<div
										key={item?.id}
										ref={
											filteredItems.length === index + 1
												? lastElementRef
												: null
										} // Attach observer to the last item
										className={`${
											selectedCommunity?.id === item?.id &&
											embedType === 'loop_feed' &&
											'bg-info-subtle'
										} custom-dropdown-item d-flex justify-content-between`}>
										<Button
											className='d-flex fw-medium outline-0 border-0 p-0 w-100 gap-2'
											onClick={() => {
												onViewLoop(item);
												setSelectedCommunity(
													(prevSelectedCommunity: any) =>
														prevSelectedCommunity?.id === item.id
															? null
															: item,
												);
											}}>
											<input
												type='checkbox'
												checked={selectedCommunities.some(
													(selected: any) =>
														selected.community?.id === item.id,
												)}
												onChange={() => {
													if (embedType === 'loop_feed') {
														setSelectedCommunity(() =>
															selectedCommunities.some(
																(selected: any) =>
																	selected.community?.id ===
																	item.id,
															)
																? null
																: item,
														);
													}
													onSelect(item);
												}}
											/>
											<div className='w-100 d-flex align-items-center'>
												<Avatar
													src={item.icon ?? PlaceholderImg}
													size={24}
													placeholder={PlaceholderImg}
													onError={(e) => onImageError(e, 'user')}
													className='me-2'
												/>
												<span className='text-overflow-clamp-1 wb-break-all'>
													{item.label}
												</span>
											</div>
										</Button>
										{embedType === 'loop_feed' && (
											// eslint-disable-next-line react/jsx-no-useless-fragment
											<>
												{initialLoopLoading &&
												item?.id === selectedCommunity?.id ? (
													<Spinner
														isSmall
														className='me-2 text-gray-600'
														color='dark'
													/>
												) : (
													<Icon
														icon='KeyboardArrowRight'
														size='2x'
														className='fs-3 text-gray-600 flex-shrink-0'
														onClick={() => {
															onViewLoop(item);
															setSelectedCommunity(
																(prevSelectedCommunity: any) =>
																	prevSelectedCommunity?.id ===
																	item.id
																		? null
																		: item,
															);
														}}
													/>
												)}
											</>
										)}
									</div>
								))}
							</div>
						) : (
							<div className='d-flex align-items-center justify-content-center mt-2 fw-medium'>
								No options
							</div>
						)}
						{/* {isLoading && <p className='mb-0 text-center'>Load more...</p>} */}
					</div>

					{!initialLoopLoading && selectedCommunity && embedType === 'loop_feed' && (
						<div
							className='shadow bg-white border border-radius-12 margin-left-4 overflow-hidden p-3 position-absolute start-100 submenuContainer-0-2-378 w-100 z-2'
							style={{
								top: 90,
							}}>
							{/* Search Section */}
							<SearchInput
								id='group-search'
								value={searchQueryLoop}
								onChange={(value: string) => {
									let query = sanitizeInput(value);
									query = query.replace(/\s+/g, ' ').trimStart();
									setSearchQueryLoop(query);
								}}
								placeholder='Search Group'
							/>

							{/* Item List */}
							{filteredItemsLoops?.length > 0 ? (
								<div
									className='custom-dropdown-list overflow-x-hidden overflow-y-scroll'
									style={{
										maxHeight: '300px',
									}}
									ref={listRef}>
									<span className='my-2'>
										{selectedCommunities.find(
											(selected: any) =>
												selected?.community?.id === selectedCommunity?.id,
										)?.group?.length ?? 0}{' '}
										of {totalCount.group} Groups
									</span>
									{filteredItemsLoops.map((item: any, index: number) => (
										<div
											key={item?.id}
											ref={
												filteredItemsLoops.length === index + 1
													? loopLastElementRef
													: null
											} // Attach observer to the last item
											className='custom-dropdown-item gap-3'>
											<Button
												className='d-flex fw-medium outline-0 border-0 p-0 w-100'
												onClick={() =>
													onLoopSelect(item, selectedCommunity)
												}>
												<input
													type='checkbox'
													className='me-2'
													checked={selectedCommunities.some(
														(selected: any) =>
															selected.community.id ===
																selectedCommunity.id &&
															selected.group?.some(
																(groupItem: any) =>
																	groupItem.id === item.id,
															),
													)}
												/>
												<div>{item.label}</div>
											</Button>
										</div>
									))}
								</div>
							) : (
								<div className='d-flex align-items-center justify-content-center mt-2 fw-medium'>
									No options
								</div>
							)}
						</div>
					)}
				</>
			)}
		</div>
	);
};

export default CustomDropdown;
