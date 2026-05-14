import React, { useCallback, useEffect, useState, useMemo, useRef } from 'react';
import _ from 'lodash';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';
import Input from '@components/bootstrap/forms/Input';
import Avatar from '@components/Avatar';
import { getManageFilterAPI } from '@lib/api/manage';
import { defaultImg, onImageError } from '@common/function/onImageError';
import { useOptionsStore } from '@providers/store';
import { InfiniteScroll } from '@components/InfiniteScroll';
import Checkbox from './Checkbox';

// Generic entity type with required fields
interface IEntity {
	[key: string]: any;
}

// Configuration for entity-specific needs
interface EntityConfig<T extends IEntity> {
	type: 'owner' | 'group' | 'community' | 'category' | 'topic'; // API entity type
	idField: keyof T; // Field name used as unique identifier
	getEntityId: (entity: T) => string; // Function to get entity ID as string (for comparison)
	getLabel: (entity: T) => string; // How to display the entity name
	getSubLabel?: (entity: T) => string | null; // Optional secondary label (e.g. nickname)
	getAvatar?: (entity: T) => {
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
	openedFrom: 'community' | 'loop' | 'post' | 'curate' | 'sponsorship';
	selectedEntities: T[];
	setSelectedEntities: React.Dispatch<React.SetStateAction<T[]>>;
	// totalEntities?: number;
	config: EntityConfig<T>;
}

const DATA_KEY_MAPPING = {
	community: 'communities',
	owner: 'owners',
	group: 'groups',
	category: 'categories',
	topic: 'topics',
};

const NewEntityFilter = <T extends IEntity>({
	openedFrom,
	selectedEntities = [],
	setSelectedEntities,
	// totalEntities,
	config,
}: IEntityFilter<T>) => {
	const brandId = useOptionsStore.getState().brand?.brand_id;
	const [entities, setEntities] = useState<(T & { selected: boolean })[]>([]);
	const [searchQuery, setSearchQuery] = useState('');
	const [searchInputValue, setSearchInputValue] = useState('');
	const [loading, setLoading] = useState(false);
	const [hasMore, setHasMore] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [totalEntities, setTotalEntities] = useState(0);

	// API call status tracking refs
	const currentPageRef = useRef(1);
	const fetchedPagesRef = useRef<Set<number>>(new Set());

	const PAGE_SIZE = 15;

	// Calculate count based on selected entities
	const count = useMemo(() => entities.filter((entity) => entity.selected).length, [entities]);

	// Fetch entities from API
	const fetchEntities = useCallback(
		async (pageNum: number, query: string, resetResults: boolean = false) => {
			// Only check for fetched pages if not resetting results
			if (!resetResults && fetchedPagesRef.current.has(pageNum)) {
				return;
			}

			try {
				// Set loading state and ref
				setLoading(true);
				setError(null);

				// Store current page in ref
				currentPageRef.current = pageNum;

				const response = await getManageFilterAPI(
					{
						brand_id: brandId as number,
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
				const dataKey = DATA_KEY_MAPPING[config.type];

				const { data: apiData } = response as {
					data: { [key: string]: T[] };
				};

				// Todo: Set total count of entity logic add here once done from backend side
				// Todo: Remove length logic because it cause issue when page change to 2, or 3
				setTotalEntities(apiData[dataKey].length ?? 0);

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
			}
		},
		[brandId, config, openedFrom, selectedEntities],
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

	// Render entity avatar based on entity type
	const renderAvatar = (entity: T) => {
		if (!config.getAvatar) return null;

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
		<div className='d-flex flex-column h-100'>
			<div>
				<InputGroup className='mb-3 bg-white padding-top-12 z-9'>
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

				<div className='d-flex align-items-center justify-content-between px-2 py-3 border-bottom'>
					<div className='d-flex align-items-center gap-3'>
						{/* Select All functionality can be re-implemented here if needed */}
					</div>
					<div className='text-gray-700 fw-normal'>
						{count} of {totalEntities}
					</div>
				</div>
			</div>

			<div className='brand-list-container h-100 overflow-y-auto'>
				<InfiniteScroll
					hasNextPage={hasMore}
					isLoadingNextPage={loading}
					getNextPage={() => loadMoreEntities()}>
					{entities.map((entity, index) => {
						// Reference for the last item for intersection observer
						const entityId = config.getEntityId(entity);

						return (
							<div
								key={`${entityId}-${index?.toString()}`}
								// ref={isLastItem ? lastEntityRef : null}
								className='d-flex align-items-center justify-content-between px-2 py-2 hover:bg-gray-50 rounded-lg cursor-pointer'
								role='button'
								tabIndex={0}
								onKeyDown={() => null}
								onClick={() => handleRowClick(entityId)}>
								<div className='d-flex align-items-center gap-2'>
									<Checkbox
										checked={entity.selected}
										onChange={() => handleRowClick(entityId)}
										id={`entity-${config.type}-${entityId}`}
									/>

									{renderAvatar(entity)}

									<div className='d-flex flex-column align-items-start'>
										<span className='hover-blue-text fw-normal text-gray-900 text-decoration-none text-overflow-clamp-1 wb-break-all'>
											{config.getLabel(entity)}
										</span>
										{config.getSubLabel && config.getSubLabel(entity) && (
											<small className='text-gray-600 fw-normal text-overflow-clamp-1 wb-break-all'>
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
				</InfiniteScroll>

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
			</div>
		</div>
	);
};

export default NewEntityFilter;
