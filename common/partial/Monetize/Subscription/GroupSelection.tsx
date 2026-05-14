import React, { useCallback, useRef, useState } from 'react';
import { useDebounce } from 'react-use';
import { defaultImg, onImageError } from '@common/function/onImageError';
import { DropdownTrigger } from '@common/partial/Embed/DropdownTrigger';
import Avatar from '@components/Avatar';
import SearchInput from '@components/forms/SearchInput';
import Icon from '@components/icon/Icon';
import { InfiniteScroll } from '@components/InfiniteScroll';
import useEventOutside from '@hooks/useEventOutside';
import Spinner from '@components/bootstrap/Spinner';

type ChildOption = {
	value: string;
	label: string;
};

type ParentOption = {
	value: string;
	label: string;
	avatar?: string;
	children: ChildOption[];
};

interface IGroupSelectionProps {
	selectedItems: ChildOption[];
	items: ParentOption[];
	onSelect: (selection: ChildOption[]) => void;
	hasNextPage: boolean;
	isLoadingNextPage: boolean;
	getNextPage: () => void;
	onSearch: (searchTerm: string) => void;
}

const GroupSelection: React.FC<IGroupSelectionProps> = ({
	items,
	selectedItems,
	onSelect,
	hasNextPage,
	isLoadingNextPage,
	getNextPage,
	onSearch,
}) => {
	const dropdownRef = useRef(null);

	const [search, setSearch] = useState<string>('');
	const [isOpen, setIsOpen] = useState(false);
	const [childOpen, setChildOpen] = useState<undefined | string>(undefined);

	// Toggle parent → affects all children
	const toggleParent = (parent: ParentOption) => {
		const childs = parent.children;
		const allSelected = childs.every((c) =>
			selectedItems.some((sItem) => sItem.value === c.value),
		);

		if (allSelected) {
			// Uncheck all children
			onSelect(selectedItems.filter((item) => !childs.some((el) => el.value === item.value)));
		} else {
			// Check all children
			onSelect([
				...selectedItems,
				...childs.filter((e) => !selectedItems.some((item) => item.value === e.value)),
			]);
		}
	};

	// Toggle child independently
	const toggleChild = (childItem: ChildOption) => {
		onSelect(
			selectedItems.some((item) => item.value === childItem.value)
				? selectedItems.filter((item) => item.value !== childItem.value)
				: [...selectedItems, childItem],
		);
	};

	// Determine parent state
	const getParentState = (parent: ParentOption) => {
		const childs = parent.children;
		const selectedCount = childs.filter((el) =>
			selectedItems.some((p) => p.value === el.value),
		).length;

		if (selectedCount === 0) return 'unchecked';
		if (selectedCount === childs.length) return 'checked';
		return 'indeterminate';
	};

	// Clicking outside to close
	const closeMenu = useCallback(() => {
		if (isOpen !== null && !!setIsOpen) {
			setIsOpen(false);
			setChildOpen(undefined);
			setSearch('');
		}
	}, [isOpen, setIsOpen]);

	// useEventOutside(dropdownRef, 'mousedown', closeMenu);
	// // Search debounce
	// useDebounce(() => onSearch(search), 500, [search]);

	const onSearchChange = useCallback(() => {
		onSearch(search);
	}, [search, onSearch]);

	useEventOutside(dropdownRef, 'mousedown', closeMenu);
	// Search debounce
	useDebounce(
		() => {
			onSearchChange();
		},
		500,
		[search],
	);

	return (
		<div className='w-100 mb-3 position-relative'>
			<DropdownTrigger
				label='Group'
				placeholder='Select Groups'
				variant='Text'
				items={selectedItems}
				// isValid={!(isFieldTouched && selectedGroupsCount === 0)}
				isValid
				open={isOpen}
				setOpen={setIsOpen}
				hiddenCountSuffix=''
			/>

			{isOpen && (
				<div
					ref={dropdownRef}
					className='w-100 border rounded mt-1 p-2 bg-white shadow z-10'>
					<SearchInput
						className='mb-2'
						id='search-group'
						placeholder='Search Community or Group'
						value={search}
						onChange={setSearch}
					/>
					<div
						className='d-flex flex-column gap-2 overflow-y-auto'
						style={{ minHeight: 150, maxHeight: 200 }}>
						{items.length === 0 ? (
							<div className='w-100 h-100 flex-fill text-center align-content-center'>
								{isLoadingNextPage ? (
									<Spinner color='primary' isSmall />
								) : (
									<p className='text-gray-600'>No Data Found</p>
								)}
							</div>
						) : (
							<InfiniteScroll
								hasNextPage={hasNextPage}
								getNextPage={getNextPage}
								isLoadingNextPage={isLoadingNextPage}>
								{items.map((parent) => {
									const parentState = getParentState(parent);
									const hasAvatar = Object.keys(parent).includes('avatar');
									const noChildren = parent?.children?.length === 0;

									// If the parent has no children, remove the element from the list
									if (noChildren) return null;

									return (
										<div key={parent.value}>
											{/* Parent */}
											{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus */}
											<div
												className='d-flex align-items-center justify-content-between p-1 py-2 border-bottom'
												role='button'
												onClick={() => {
													setChildOpen((prev) =>
														prev === parent.value
															? undefined
															: parent.value,
													);
												}}>
												<div className='d-flex align-items-center gap-2'>
													<input
														type='checkbox'
														className='form-check-input w-16px h-16px'
														ref={(input) => {
															if (input)
																input.indeterminate =
																	parentState === 'indeterminate';
														}}
														checked={parentState === 'checked'}
														onClick={(e) => e.stopPropagation()}
														onChange={() => toggleParent(parent)}
													/>
													{hasAvatar && (
														<Avatar
															src={
																parent?.avatar ||
																defaultImg('community')
															}
															size={24}
															onError={(e) =>
																onImageError(e, 'community')
															}
														/>
													)}
													<span className='text-overflow-clamp-1 wb-break-all'>
														{parent.label}
													</span>
												</div>
												<Icon
													icon={
														childOpen === parent.value
															? 'KeyboardArrowUp'
															: 'KeyboardArrowDown'
													}
													size='lg'
												/>
											</div>

											{/* Children */}
											{childOpen === parent.value && (
												<div className='d-flex flex-column gap-2 margin-left-29 pt-1'>
													{parent.children.map((child) => (
														<div
															key={child.value}
															className='d-flex align-items-center'>
															<input
																type='checkbox'
																className='form-check-input m-0 w-16px h-16px'
																checked={selectedItems.some(
																	(i) => i.value === child.value,
																)}
																onChange={() => toggleChild(child)}
															/>
															<span className='margin-left-12'>
																{child.label}
															</span>
														</div>
													))}
												</div>
											)}
										</div>
									);
								})}
							</InfiniteScroll>
						)}
					</div>
				</div>
			)}
		</div>
	);
};

export default GroupSelection;
