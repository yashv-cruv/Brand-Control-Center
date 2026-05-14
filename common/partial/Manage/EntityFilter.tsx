import React, { useCallback, useEffect, useState, useMemo, useRef } from 'react';
import _ from 'lodash';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';
import Input from '@components/bootstrap/forms/Input';
import Avatar from '@components/Avatar';
import { getManageFilterAPI } from '@lib/api/manage';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Checkbox from './Checkbox';

// Generic entity type with required fields
interface IEntity {
	[key: string]: any;
}

// Configuration for entity-specific needs
interface EntityConfig<T extends IEntity> {
	type: 'owner' | 'group' | 'community'; // API entity type
	idField: keyof T; // Field name used as unique identifier
	getEntityId: (entity: T) => string; // Function to get entity ID as string (for comparison)
	getLabel: (entity: T) => string; // How to display the entity name
	getSubLabel?: (entity: T) => string | null; // Optional secondary label (e.g. nickname)
	getAvatar: (entity: T) => {
		src: string;
		fallbackType?:
			| 'group'
			| 'community'
			| 'user'
			| 'postCard'
			| 'communityBanner'
			| 'hyperlink';
	}; // Avatar configuration
	renderExtraContent?: (entity: T) => React.ReactNode; // Optional extra content (e.g. brand badge)
	searchPlaceholder: string; // Search input placeholder
}

interface IEntityFilter<T extends IEntity> {
	openedFrom: 'community' | 'loop' | 'post' | 'curate';
	selectedEntities: T[];
	setSelectedEntities: React.Dispatch<React.SetStateAction<T[]>>;
	totalEntities: number;
	config: EntityConfig<T>;
}

const EntityFilter = <T extends IEntity>({
	openedFrom,
	selectedEntities = [],
	setSelectedEntities,
	totalEntities,
	config,
}: IEntityFilter<T>) => {
	const [entities, setEntities] = useState<(T & { selected: boolean })[]>([]);
	const [searchQuery, setSearchQuery] = useState('');
	const [searchInputValue, setSearchInputValue] = useState('');
	const [loading, setLoading] = useState(false);
	const [hasMore, setHasMore] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const observerRef = useRef<IntersectionObserver | null>(null);
	const lastEntityRef = useRef<HTMLDivElement | null>(null);
	const scrollContainerRef = useRef<HTMLDivElement | null>(null);
	const loadingRef = useRef<HTMLDivElement | null>(null);

	// API call status tracking refs
	const isLoadingRef = useRef(false);
	const currentPageRef = useRef(1);
	const fetchedPagesRef = useRef<Set<number>>(new Set());
	const isInitialSearchRender = useRef(true);

	const PAGE_SIZE = 10;

	// Calculate count based on selected entities
	const count = useMemo(() => entities.filter((entity) => entity.selected).length, [entities]);

	// Fetch entities from API
	const fetchEntities = useCallback(
		async (pageNum: number, query: string, resetResults: boolean = false) => {
			// Skip if already loading
			if (isLoadingRef.current) {
				return;
			}

			// Only check for fetched pages if not resetting results
			if (!resetResults && fetchedPagesRef.current.has(pageNum)) {
				return;
			}

			try {
				// Set loading state and ref
				setLoading(true);
				isLoadingRef.current = true;
				setError(null);

				// Store current page in ref
				currentPageRef.current = pageNum;

				const response = await getManageFilterAPI(
					{
						page_no: pageNum,
						limit: PAGE_SIZE,
						query_string: query,
						type: config.type,
					},
					openedFrom,
				);

				// Only add to fetchedPages if we're not resetting
				if (!resetResults) {
					fetchedPagesRef.current.add(pageNum);
				}

				// Get the right key from the API response based on the entity type
				const dataKey = config.type === 'community' ? 'communities' : `${config.type}s`;
				const { data: apiData } = response as {
					data: { [key: string]: T[] };
				};

				const newEntities = apiData[dataKey].map((entity: T) => ({
					...entity,
					selected: selectedEntities.some(
						(selected) => config.getEntityId(selected) === config.getEntityId(entity),
					),
				}));

				// Check for data length to determine if more data exists
				const gotFullPage = newEntities.length === PAGE_SIZE;

				// Update hasMore based on whether we've reached the end
				setHasMore(gotFullPage);

				// For first page or reset, replace entities; otherwise append
				if (pageNum === 1 || resetResults) {
					// Reset fetched pages on new search or reset
					if (resetResults) {
						fetchedPagesRef.current = new Set([pageNum]);
					}
					setEntities(newEntities);
				} else {
					setEntities((prev) => {
						// Create a map of existing IDs to avoid duplicates
						const existingIds = new Set(
							prev.map((entity) => config.getEntityId(entity)),
						);
						const uniqueNewEntities = newEntities.filter(
							(entity) => !existingIds.has(config.getEntityId(entity)),
						);
						return [...prev, ...uniqueNewEntities];
					});
				}
			} catch (err) {
				console.error(`Error fetching ${config.type}s:`, err);
				setError(`Failed to load ${config.type}s. Please try again.`);
				// Remove failed page from fetched pages to allow retry
				fetchedPagesRef.current.delete(pageNum);
			} finally {
				setLoading(false);
				// Reduce delay for better responsiveness
				setTimeout(() => {
					isLoadingRef.current = false;
				}, 200);
			}
		},
		[openedFrom, selectedEntities, config],
	);

	// Sync entities when selectedEntities changes from parent
	useEffect(() => {
		// Only update the selected status of existing entities
		if (entities.length > 0) {
			setEntities((prevEntities) =>
				prevEntities.map((entity) => ({
					...entity,
					selected: selectedEntities.some(
						(selected) => config.getEntityId(selected) === config.getEntityId(entity),
					),
				})),
			);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [selectedEntities, config]);

	// Replace the current search query effect with this updated version
	useEffect(() => {
		// Skip the first render effect to avoid double loading on component mount
		if (isInitialSearchRender.current) {
			isInitialSearchRender.current = false;
			return;
		}

		// Handle all search query changes, including empty strings
		fetchedPagesRef.current.clear();
		currentPageRef.current = 1;
		// Reset with true to indicate a complete reset
		fetchEntities(1, searchQuery, true);
	}, [fetchEntities, searchQuery]);

	// Initial data fetch
	useEffect(() => {
		// Only fetch on initial mount if we haven't fetched page 1 yet
		if (!fetchedPagesRef.current.has(1)) {
			fetchEntities(1, searchQuery, false);
		}
	}, [fetchEntities, searchQuery]);

	// Debounced search function
	const debouncedSearch = useCallback(
		_.debounce((query: string) => {
			setSearchQuery(query);
		}, 300),
		[],
	);

	// Handle search input change
	const handleSearchChange = (e: { target: { value: any } }) => {
		const query = e.target.value;
		setSearchInputValue(query); // Update the input value immediately for UI
		debouncedSearch(query); // Debounce the actual search query update
	};

	// Handle row selection
	const handleRowClick = (id: string) => {
		// Find the entity being toggled
		const entityToToggle = entities.find((entity) => config.getEntityId(entity) === id);

		if (!entityToToggle) return;

		// Get current selection state before we change it
		const isCurrentlySelected = entityToToggle.selected;

		// Update local state
		setEntities((prevEntities) =>
			prevEntities.map((entity) =>
				config.getEntityId(entity) === id
					? { ...entity, selected: !entity.selected }
					: entity,
			),
		);

		// Update parent state while preserving selections not in the current view
		if (isCurrentlySelected) {
			// Entity was selected and is now being unselected - remove from parent
			setSelectedEntities((prev) =>
				prev.filter((entity) => config.getEntityId(entity) !== id),
			);
		} else {
			// Entity was not selected and is now being selected - add to parent
			setSelectedEntities((prev) => [...prev, entityToToggle]);
		}
	};

	// Improved load more function with better error handling
	const loadMoreEntities = useCallback(() => {
		if (isLoadingRef.current) {
			return;
		}

		if (!hasMore) {
			return;
		}

		const nextPage = currentPageRef.current + 1;

		// Check if this page has already been fetched
		if (fetchedPagesRef.current.has(nextPage)) {
			return;
		}

		// Update both state and ref for consistency
		currentPageRef.current = nextPage;

		// Fetch immediately to prevent race conditions
		fetchEntities(nextPage, searchQuery, false);
	}, [fetchEntities, hasMore, searchQuery]);

	// Revised observer setup for better stability
	useEffect(() => {
		// Cleanup previous observer to prevent memory leaks
		if (observerRef.current) {
			observerRef.current.disconnect();
		}

		// Only set up observer if we have entities and more data to fetch
		if (!hasMore || entities.length === 0) {
			return;
		}

		const observerCallback = (entries: IntersectionObserverEntry[]) => {
			const [entry] = entries;
			if (entry?.isIntersecting && hasMore && !isLoadingRef.current) {
				loadMoreEntities();
			}
		};

		// Create new observer with appropriate options
		const observer = new IntersectionObserver(observerCallback, {
			threshold: 0.1,
			rootMargin: '100px', // Adjusted for better performance
		});

		// Use loading indicator as the target if available, otherwise use the last entity
		const target = loadingRef.current || lastEntityRef.current;
		if (target) {
			observer.observe(target);
		}

		// Save the observer reference
		observerRef.current = observer;

		// Cleanup on unmount or when dependencies change
		return () => {
			observer.disconnect();
		};
	}, [entities.length, hasMore, loadMoreEntities]);

	// Simplified scroll handler to work complementary to the observer
	useEffect(() => {
		if (!hasMore) {
			return;
		}

		const handleScroll = _.throttle(() => {
			if (!scrollContainerRef.current || isLoadingRef.current || !hasMore) {
				return;
			}

			const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
			const scrollPosition = scrollHeight - scrollTop - clientHeight;

			// If scrolled near bottom, trigger load more
			if (scrollPosition < 150) {
				loadMoreEntities();
			}
		}, 300);

		const scrollContainer = scrollContainerRef.current;
		if (scrollContainer) {
			scrollContainer.addEventListener('scroll', handleScroll);
		}

		return () => {
			if (scrollContainer) {
				scrollContainer.removeEventListener('scroll', handleScroll);
			}
			handleScroll.cancel();
		};
	}, [hasMore, loadMoreEntities]);

	// Render entity avatar based on entity type
	const renderAvatar = (entity: T) => {
		const avatarConfig = config.getAvatar(entity);

		return (
			<Avatar
				src={avatarConfig.src}
				size={24}
				placeholder={
					avatarConfig.fallbackType ? defaultImg(avatarConfig.fallbackType) : undefined
				}
				onError={
					avatarConfig.fallbackType
						? (e) => onImageError(e, avatarConfig.fallbackType || 'user')
						: undefined
				}
				className='mx-3'
			/>
		);
	};

	return (
		<>
			<InputGroup className='mb-3 position-sticky top-0 bg-white padding-top-12 z-9'>
				<InputGroupText className='py-0'>
					<Icon className='text-black-50 fs-3' icon='Search' forceFamily='material' />
				</InputGroupText>
				<Input
					id='searchInput'
					placeholder={config.searchPlaceholder}
					aria-label='Search'
					aria-describedby='addon1'
					value={searchInputValue}
					onChange={handleSearchChange}
				/>
			</InputGroup>
			<div
				className='brand-list-container overflow-y-auto'
				ref={scrollContainerRef}
				style={{ maxHeight: '400px' }}>
				<div className='d-flex align-items-center justify-content-between px-2 py-3 border-bottom'>
					<div className='d-flex align-items-center gap-3'>
						{/* Select All functionality can be re-implemented here if needed */}
					</div>
					<div className='text-gray-700 fw-normal'>
						{count} of {totalEntities}
					</div>
				</div>

				{/* Entity list */}
				<div>
					{entities.map((entity, index) => {
						// Reference for the last item for intersection observer
						const isLastItem = index === entities.length - 1;
						const entityId = config.getEntityId(entity);

						return (
							<div
								key={`${entityId}-${index}`}
								ref={isLastItem ? lastEntityRef : null}
								className='d-flex align-items-center justify-content-between px-2 py-2 hover:bg-gray-50 rounded-lg cursor-pointer'
								onClick={() => handleRowClick(entityId)}>
								<div className='d-flex align-items-center'>
									<Checkbox
										checked={entity.selected}
										onChange={() => handleRowClick(entityId)}
										id={`entity-${config.type}-${entityId}`}
									/>

									{renderAvatar(entity)}

									<div className='d-flex flex-column align-items-start text-nowrap'>
										<span className='hover-blue-text fw-normal text-gray-900 text-decoration-none'>
											{config.getLabel(entity)}
										</span>
										{config.getSubLabel && config.getSubLabel(entity) && (
											<small className='text-gray-600 fw-normal'>
												{config.getSubLabel(entity)}
											</small>
										)}
									</div>
								</div>

								{/* Optional extra content (e.g., brand badge for communities) */}
								{config.renderExtraContent && config.renderExtraContent(entity)}
							</div>
						);
					})}
				</div>

				{/* Loading indicator with ref for intersection observer */}
				{loading && (
					<div className='text-center py-3' ref={loadingRef}>
						<div className='spinner-border text-primary' role='status'>
							<span className='visually-hidden'>Loading...</span>
						</div>
					</div>
				)}

				{/* Error message */}
				{error && <div className='text-danger text-center py-3'>{error}</div>}

				{/* No results message */}
				{!loading && entities.length === 0 && (
					<div className='text-center py-3 text-gray-500'>
						{config.type === 'community'
							? 'No communities found'
							: `${config.type}s found`}
					</div>
				)}

				{/* Sentinel element for infinite scroll observation */}
				{hasMore && !loading && entities.length > 0 && (
					<div ref={loadingRef} className='h-20px' />
				)}
			</div>
		</>
	);
};

export default EntityFilter;
