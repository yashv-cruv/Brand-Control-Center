import React, { useEffect, useRef, useState } from 'react';
import SearchInput from '@components/forms/SearchInput';
import { InfiniteScroll } from '@components/InfiniteScroll';
import ListItem from './ListItem';
import Dropdown from './Dropdown';
import { NestedDropdownProps, Child, Parent } from './types';
import useDebouncedSearch from '../Subscription/useDebounceSearch';

const NestedDropdown = (props: NestedDropdownProps) => {
	const {
		label,
		state,
		setState,
		fetchItems,
		fetchChildren,
		hasNestedDropdown = true,
		apiSupportsPagination = true,
		triggerApiOnOpen = false,
		fetchDataOnMount = false,
		options = { childMenuPlacement: 'bottom' },
	} = props;

	// const actionOnChildren = hasNestedDropdown;
	const dropdownRef = useRef<HTMLDivElement | null>(null);
	const parentMenuRef = useRef<HTMLDivElement | null>(null);

	const [parents, setParents] = useState<Parent[]>([]);
	const [parentPage, setParentPage] = useState(0);
	const [activeParent, setActiveParent] = useState<string | null>(null);
	const [isParentOpen, setIsParentOpen] = useState(false);

	const [parentHasNext, setParentHasNext] = useState(true);
	const [parentDataFetching, setParentDataFetching] = useState(true);

	const [childrenHasNext, setChildrenHasNext] = useState(true);
	const [childrenDataFetching, setChildrenDataFetching] = useState(false);

	const [parentSearch, setParentSearch] = useState<string | null>(null);
	const [childSearch, setChildSearch] = useState<string | null>(null);

	const [parentIdInProcess, setParentIdInProcess] = useState<string | null>(null);
	const [childMenuStyles, setChildMenuStyles] = useState({ top: 90, left: '100%' });

	const loadMoreParents = async () => {
		if (!fetchItems) return;

		/* ***** If API have not pagination so happing this actions ***** */
		if (!apiSupportsPagination) {
			setParentHasNext(true); // Just for show spinner in infinite component
			setParentDataFetching(true);
			setParents([]); // Clear state initial
			try {
				const newParents = await fetchItems({ query: parentSearch || '' });
				setParents(newParents);
			} catch (error) {
				setParents([]);
				console.error('No pagination parent api error::', error);
			} finally {
				setParentDataFetching(false);
				setParentHasNext(false);
			}
			return;
		}

		/* ***** If API have pagination so happening this actions ***** */
		setParentDataFetching(true);
		const nextPage = parentPage + 1;

		try {
			const newParents = await fetchItems({ page: nextPage, query: parentSearch || '' });
			setParentPage(nextPage);

			if (nextPage === 1) {
				// New search or initial load: reset list
				setParents(newParents);

				// No results for a new search
				if (newParents.length === 0) {
					setParentHasNext(false);
					return; // Early exit
				}
			} else {
				// Paginated load: append to existing list
				setParents((prev) => [...prev, ...newParents]);
			}

			// Determine if more pages exist
			if (newParents.length === 0) {
				setParentHasNext(false);
			} else {
				setParentHasNext(true);
			}
		} catch (error) {
			console.error('Error in fetch parent list api::', error);
		} finally {
			setParentDataFetching(false);
		}
	};

	const loadMoreChildren = async (parentId: string) => {
		if (!fetchChildren) return;

		/* ***** If API have not pagination so happing this actions ***** */
		if (!apiSupportsPagination) {
			setChildrenDataFetching(true);
			try {
				const newChildren = await fetchChildren({ parentIds: [parentId] });

				const updatedSelectedChildren = [...state.selectedChildren];
				if (state.selectedParents.some((p) => p.id === parentId)) {
					newChildren.forEach((child: Child) => {
						if (!updatedSelectedChildren.find((c) => c.id === child.id)) {
							updatedSelectedChildren.push(child);
						}
					});
				}

				setState((prev) => ({
					...prev,
					childrenByParent: { ...prev.childrenByParent, [parentId]: newChildren },
					selectedChildren: updatedSelectedChildren,
				}));
			} catch (error) {
				setState((prev) => ({
					...prev,
					childrenByParent: { ...prev.childrenByParent, [parentId]: [] },
				}));
			} finally {
				setChildrenDataFetching(false);
				setChildrenHasNext(false);
			}
			return;
		}

		/* ***** If API have pagination so happening this actions ***** */
		const nextPage = (state.childrenByParent[parentId]?.length ?? 0) / 5 + 1;
		setChildrenDataFetching(true);

		try {
			const newChildren = await fetchChildren({
				page: nextPage,
				parentIds: [parentId],
				query: childSearch || '',
			});

			// Has more data
			if (newChildren.length === 0) {
				setChildrenHasNext(false);
			}

			const updatedChildrenList = [
				...(state.childrenByParent[parentId] || []),
				...newChildren,
			];

			const updatedSelectedChildren = [...state.selectedChildren];
			if (state.selectedParents.some((p) => p.id === parentId)) {
				newChildren.forEach((child: Child) => {
					if (!updatedSelectedChildren.find((c) => c.id === child.id)) {
						updatedSelectedChildren.push(child);
					}
				});
			}

			setState((prev) => ({
				...prev,
				childrenByParent: {
					...prev.childrenByParent,
					[parentId]: updatedChildrenList,
				},
				selectedChildren: updatedSelectedChildren,
			}));
		} catch (error) {
			console.error('Fetch child list error::', error);
		} finally {
			setChildrenDataFetching(false);
		}
	};

	const handleParentToggle = async (parent: Parent, checked: boolean) => {
		const selectedParents = [...state.selectedParents];
		const selectedChildren = [...state.selectedChildren];

		/* If have not child dropdown so happening this actions */
		if (!hasNestedDropdown) {
			if (checked) {
				if (!selectedParents.find((p) => p.id === parent.id)) selectedParents.push(parent);
				setState((prev) => ({ ...prev, selectedParents }));
			} else {
				setState((prev) => ({
					...prev,
					selectedParents: selectedParents.filter((p) => p.id !== parent.id),
				}));
			}
			return;
		}

		/* If have child dropdown so happening this actions */
		if (!fetchChildren) return;
		if (activeParent !== parent.id) {
			setParentIdInProcess(parent.id);
		}

		if (checked) {
			if (!selectedParents.find((p) => p.id === parent.id)) selectedParents.push(parent);

			setChildrenHasNext(true);
			const newChildren = await fetchChildren({ parentIds: [parent.id], page: 1 });
			newChildren.forEach((child: Child) => {
				if (!selectedChildren.find((c) => c.id === child.id)) selectedChildren.push(child);
			});
			setState((prev) => ({
				selectedParents,
				selectedChildren,
				childrenByParent: {
					...prev.childrenByParent,
					[parent.id]: newChildren,
				},
			}));
			setActiveParent(parent.id);
		} else {
			const updatedParents = selectedParents.filter((p) => p.id !== parent.id);
			const updatedChildren = selectedChildren.filter((c) => c.parentId !== parent.id);
			// eslint-disable-next-line @typescript-eslint/naming-convention
			const { [parent.id]: _, ...remainingChildren } = state.childrenByParent;
			setState({
				selectedParents: updatedParents,
				selectedChildren: updatedChildren,
				childrenByParent: remainingChildren,
			});
			if (activeParent === parent.id) {
				setActiveParent(null);
			}
		}

		setParentIdInProcess(null);
	};

	const handleChildOpenToggle = async (parent: Parent) => {
		if (!fetchChildren) return;

		// Early exit and close child dropdown
		if (activeParent === parent.id) {
			setActiveParent(null);
			return;
		}
		setParentIdInProcess(parent.id); // To manage child dropdown arrow spinner
		setChildrenHasNext(true);
		const res = await fetchChildren({ parentIds: [parent.id], page: 1 });
		const { data: newChildren }: any = res;
		setState((prev) => ({
			...prev,
			childrenByParent: { ...prev.childrenByParent, [parent.id]: newChildren },
		}));
		setActiveParent(parent.id);
		setParentIdInProcess(null); // To manage child dropdown arrow spinner
	};

	const handleChildToggle = (parentId: string, child: Child, checked: boolean) => {
		const selectedChildren = [...state.selectedChildren];
		const selectedParents = [...state.selectedParents];

		if (checked) {
			if (!selectedChildren.find((c) => c.id === child.id)) selectedChildren.push(child);
			if (!selectedParents.find((p) => p.id === parentId)) {
				const parent = parents.find((p) => p.id === parentId);
				if (parent) selectedParents.push(parent);
			}
		} else {
			const index = selectedChildren.findIndex((c) => c.id === child.id);
			if (index !== -1) selectedChildren.splice(index, 1);
		}

		const allChildren = state.childrenByParent[parentId] || [];
		const noneSelected = allChildren.every(
			(c) => !selectedChildren.find((sc) => sc.id === c.id),
		);
		if (noneSelected) {
			const parentIndex = selectedParents.findIndex((p) => p.id === parentId);
			if (parentIndex !== -1) selectedParents.splice(parentIndex, 1);
		}

		setState({
			...state,
			selectedChildren,
			selectedParents,
		});
	};

	const { loading: parentSearchLoading } = useDebouncedSearch({
		query: parentSearch,
		apiFunc: (query, signal) => fetchItems({ page: 0, query, signal }),
		resCallbackFunc: (res) => setParents(res || []),
	});

	const { loading: childSearchLoading } = useDebouncedSearch({
		query: childSearch,
		apiFunc: (query, signal) =>
			fetchChildren?.({
				query,
				signal,
				parentIds: activeParent ? [activeParent] : [],
			}),
		resCallbackFunc: (res) => {
			setState((prev) => ({
				...prev,
				childrenByParent: {
					...prev.childrenByParent,
					// @ts-ignore
					[activeParent]: res || [],
				},
			}));
		},
	});

	useEffect(() => {
		if (fetchDataOnMount) {
			loadMoreParents();
		}

		const handleClickOutside = (event: any) => {
			// @ts-ignore
			if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
				setIsParentOpen(false);
				setActiveParent(null);
			}
		};

		document.addEventListener('mousedown', handleClickOutside);
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
			setParents([]);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		if (options.childMenuPlacement === 'bottom' && parentMenuRef.current) {
			const parentHeight = parentMenuRef.current?.getBoundingClientRect().height;
			setChildMenuStyles({
				top: parentHeight + 48,
				left: '-5px',
			});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [options.childMenuPlacement, parentMenuRef?.current]);

	return (
		<div className='custom-dropdown' ref={dropdownRef}>
			<Dropdown
				title={label}
				selectedItems={state.selectedParents}
				onClick={() => {
					setIsParentOpen(!isParentOpen);
					// Only parent api will trigger if triggerApiOnOpen flag is true and isParentOpen is false
					if ((!fetchDataOnMount ? true : triggerApiOnOpen) && !isParentOpen) {
						loadMoreParents();
					}
				}}
			/>

			{isParentOpen && (
				<>
					{/* Parent Dropdown */}
					<div className='custom-dropdown-wrap mt-2 z-1' ref={parentMenuRef}>
						<SearchInput
							id='parent-search'
							value={parentSearch || ''}
							placeholder={`Search ${label}`}
							onChange={setParentSearch}
							isDisabled={
								parents?.length === 0 &&
								!parentSearch &&
								!parentDataFetching &&
								!parentSearchLoading
							}
						/>
						<div
							className='custom-dropdown-list overflow-hidden overflow-y-scroll thin-scrollbar'
							style={{ maxHeight: '160px' }}>
							<InfiniteScroll
								getNextPage={() => loadMoreParents()}
								hasNextPage={parentHasNext}
								isLoadingNextPage={parentDataFetching || parentSearchLoading}>
								{/* Empty State */}
								{parents?.length === 0 &&
									!parentDataFetching &&
									!parentSearchLoading && (
										<div className='text-center fw-medium text-gray-500'>
											<span>There are no {label}'s</span>
										</div>
									)}

								{/* List Items */}
								{parents.map((parent, index) => {
									return (
										<ListItem
											key={index?.toString()}
											id={parent.id}
											title={parent.name}
											// eslint-disable-next-line react/jsx-props-no-spreading
											{...(Object.keys(parent).includes('avatarImage') && {
												avatarImage: {
													url: parent.avatarImage || '',
													alt: parent.name || '',
												},
											})}
											checked={state.selectedParents.some(
												(p) => p.id === parent.id,
											)}
											onChange={(checked) => {
												handleParentToggle(parent, checked);
											}}
											handleOpenChild={() => handleChildOpenToggle(parent)}
											hasNestedDropdown={hasNestedDropdown}
											isLoading={parentIdInProcess === parent.id}
										/>
									);
								})}
							</InfiniteScroll>
						</div>
					</div>

					{/* Child Dropdown */}
					{activeParent && (
						<div
							className='custom-dropdown-wrap mx-1 z-1'
							style={{ ...childMenuStyles }}>
							<SearchInput
								id='child-search'
								value={childSearch || ''}
								placeholder={`Search ${label}`}
								onChange={setChildSearch}
								isDisabled={
									state?.childrenByParent[activeParent]?.length === 0 &&
									!childSearch
								}
							/>
							<div
								className='custom-dropdown-list overflow-hidden overflow-y-auto thin-scrollbar'
								style={{ maxHeight: '160px' }}>
								<InfiniteScroll
									getNextPage={() => loadMoreChildren(activeParent)}
									hasNextPage={childrenHasNext}
									isLoadingNextPage={childrenDataFetching || childSearchLoading}>
									{/* Empty State */}
									{state.childrenByParent[activeParent]?.length === 0 && (
										<div className='text-center fw-medium text-gray-500'>
											<span>There are no {label}'s</span>
										</div>
									)}

									{/* List Items */}
									{(state.childrenByParent[activeParent] || []).map(
										(child, index) => (
											<ListItem
												key={index?.toString()}
												id={child.id}
												title={child.name}
												checked={state.selectedChildren.some(
													(c) => c.id === child.id,
												)}
												onChange={(checked) => {
													handleChildToggle(activeParent, child, checked);
												}}
											/>
										),
									)}
								</InfiniteScroll>
							</div>
						</div>
					)}
				</>
			)}
		</div>
	);
};

export default NestedDropdown;
