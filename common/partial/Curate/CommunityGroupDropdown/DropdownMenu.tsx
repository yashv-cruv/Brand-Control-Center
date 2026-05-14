'use client';

import { useState, useMemo, useEffect } from 'react';
import SearchInput from '@components/forms/SearchInput';
import Checks from '@components/bootstrap/forms/Checks';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import Avatar from '@components/Avatar';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Spinner from '@components/bootstrap/Spinner';
import { useDropdownStyles } from './styles';
import { Community, Group, TDropdownMenuProps } from './types';
import { debounce } from '../../../../helpers/helpers';
import classNames from 'classnames';

type DropdownItemProps = {
	item: Community;
	checked: boolean;
	hasChildren?: boolean;
	onSelect: () => void;
	onClick: () => void;
};

type BrandDestinationPillProps = {
	logo: string;
	name: string;
};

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

export const DropdownItem = ({
	item,
	checked,
	onClick,
	onSelect,
	hasChildren = false,
}: DropdownItemProps) => {
	const classes = useDropdownStyles();
	return (
		<li
			className={classNames(
				`d-flex align-items-center justify-content-between gap-1 px-3 py-2 pe-2 ${classes.dropdownItem}`,
			)}
			onClick={() => onClick()}
			role='presentation'>
			<div className='d-flex align-items-center gap-2'>
				<Checks
					className='w-14px h-14px'
					checked={checked}
					onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
						event.stopPropagation();
						onSelect();
					}}
				/>
				<span className='text-overflow-clamp-1 wb-break-all'>{item?.label}</span>
			</div>
			<div className='d-flex align-items-center gap-1'>
				{item?.destinationBrand && (
					<BrandDestinationPill
						logo={item.destinationBrand.logo}
						name={item.destinationBrand.name}
					/>
				)}
				{hasChildren && (
					<Icon
						onClick={() => onClick()}
						icon='KeyboardArrowRight'
						size='2x'
						className='fs-3 text-gray-600 align-content-end'
					/>
				)}
			</div>
		</li>
	);
};

export const DropdownMenu = ({
	items,
	selectedItems,
	updateSelection,
	open,
	isListScrollable = false,
	onSelectParent,
	onParentCtaClick,
	onChildCtaClick,
	isFetchingChildren,
	handleGroupParams,
	options = { showItemCountWithLabel: true, showSearchBar: true, showCTAButton: true },
	isOpenOption = 'bottom',
}: TDropdownMenuProps) => {
	const classes = useDropdownStyles();

	const [activeItemIndex, setActiveItemIndex] = useState<number | null>(null); // Track which parent item has an active child menu
	const [search, setSearch] = useState('');
	const [childSearch, setChildSearch] = useState('');

	// Filter items based on search
	const filteredItems = items.filter((item) =>
		item.label.toLowerCase().includes(search.toLowerCase()),
	);

	// Filter items based on search
	const childFilteredItems = useMemo(() => {
		if (!Number.isInteger(activeItemIndex) || typeof activeItemIndex === 'object') return [];
		return filteredItems[activeItemIndex].children.filter((item) =>
			item.label.toLowerCase().includes(childSearch.toLowerCase()),
		);
	}, [activeItemIndex, filteredItems, childSearch]);

	const toggleParentSelection = (item: Community, index: number, check: boolean) => {
		setActiveItemIndex(index);
		onSelectParent(item, check);

		// Clear search input on parent selection change
		setChildSearch('');

		if (check) {
			updateSelection({ ...selectedItems, [item.value]: [] });
		} else {
			const shallowCopy = { ...selectedItems };
			delete shallowCopy[item.value];
			updateSelection({ ...shallowCopy });
		}
	};

	const handleOpenChildren = (item: Community, index: number) => {
		setActiveItemIndex(index);
		onSelectParent(item, false);

		// Clear search input on parent selection change
		setChildSearch('');
	};

	const toggleChildSelection = (communityId: string, child: Group, check: boolean) => {
		if (!communityId) return;

		const communityItems = selectedItems[communityId] || [];
		// Update community items based on check
		const updatedItems = check
			? [...communityItems, { value: child.value, label: child.label }]
			: communityItems.filter((el) => el.value !== child.value);
		updateSelection({ ...selectedItems, [communityId]: updatedItems });
	};

	// Current Active Parent
	const parent = useMemo(() => {
		if (!Number.isInteger(activeItemIndex) || typeof activeItemIndex === 'object') return null;
		return filteredItems[activeItemIndex];
	}, [activeItemIndex, filteredItems]);

	// Calculates how many parent and child level items are selected.
	const parentSelectedItemCount = useMemo(() => {
		if (!selectedItems) return 0;
		return Object.keys(selectedItems).length;
	}, [selectedItems]);

	const childSelectedItemCount = useMemo(() => {
		if (typeof activeItemIndex !== 'number' || !selectedItems || !filteredItems) return 0;
		const targetedParentItem = filteredItems[activeItemIndex].value;
		return selectedItems[targetedParentItem]?.length || 0;
	}, [activeItemIndex, selectedItems, filteredItems]);

	// To close child menu when parent menu is closed
	useEffect(() => {
		if (!open) setActiveItemIndex(null);

		return () => {
			setSearch('');
			setChildSearch('');
		};
	}, [open]);

	const debouncedGroupSearch = useMemo(
		() =>
			// @ts-ignore
			debounce((page: number, query: string) => {
				if ((query !== '' && query?.length <= 2) || !handleGroupParams) return;
				handleGroupParams(filteredItems[activeItemIndex as number].value, page, query);
			}, 400),
		[activeItemIndex, handleGroupParams, filteredItems],
	);

	if (!open) return null;

	return (
		<>
			{/* ----- PARENT DROPDOWN ----- */}
			<div
				className={classNames(
					`w-100 bg-white border rounded shadow-lg p-2 pb-0 position-absolute ${classes.dropdown}`,
					{
						[classes.dropDownBottom]: isOpenOption === 'bottom',
						[classes.dropDownTop]: isOpenOption === 'top',
					},
				)}>
				{options?.showSearchBar && (
					<SearchInput
						id='dropdown-search'
						className='px-2'
						value={search}
						onChange={(value) => {
							setSearch(value);
							if (typeof activeItemIndex !== 'object') setActiveItemIndex(null);
						}}
						placeholder='Search...'
					/>
				)}

				{/* Count of items */}
				{options?.showItemCountWithLabel && (
					<div className='pt-3 pb-1 px-2'>
						<p className='fw-medium m-0 text-gray-600'>
							{parentSelectedItemCount} of {filteredItems.length} Communities
						</p>
					</div>
				)}

				{/* List of Parent Items */}
				<div
					style={{
						maxHeight: isListScrollable ? '250px' : 'auto',
						overflowY: isListScrollable ? 'auto' : 'hidden',
					}}
					className='my-2'>
					{filteredItems.length > 0 ? (
						<ul className='list-unstyled m-0'>
							{filteredItems.map((item, index: number) => {
								const checked = item.value in selectedItems;
								return (
									<DropdownItem
										key={index?.toString()}
										item={item}
										hasChildren
										checked={checked}
										onClick={() => handleOpenChildren(item, index)}
										onSelect={() =>
											toggleParentSelection(item, index, !checked)
										}
									/>
								);
							})}
						</ul>
					) : (
						<p className='text-muted text-center py-3 m-0'>No items found</p>
					)}
				</div>

				{/* CTA Button */}
				{options?.showCTAButton && (
					<Button
						onClick={() => onParentCtaClick()}
						color='primary'
						isOutline
						className='px-2 py-3 border-0 border-top text-gray-800 w-100 text-start bg-transparent rounded-0 d-flex align-items-center'>
						<span className='w-24px h-24px bg-primary-subtle d-flex align-items-center justify-content-center border-radius-8 me-3'>
							<Icon icon='Add' size='lg' color='primary' />
						</span>
						<span className='small'>Create a new Community</span>
					</Button>
				)}
			</div>

			{/* ----- CHILDREN DROPDOWN ----- */}
			{Number.isInteger(activeItemIndex) && (
				<div
					className={classNames(
						`w-100 bg-white border rounded shadow-lg p-2 pb-0 position-absolute ${classes.subDropdown}`,
						{
							[classes.dropDownBottom]: isOpenOption === 'bottom',
							[classes.dropDownTop]: isOpenOption === 'top',
						},
					)}>
					{options?.showSearchBar && (
						<SearchInput
							id='child-dropdown-search'
							className='px-2'
							value={childSearch}
							onChange={(value) => {
								// debounce API call
								debouncedGroupSearch(0, value);
								setChildSearch(value);
							}}
							placeholder='Search...'
						/>
					)}

					{/* Count of items */}
					{options?.showItemCountWithLabel && (
						<div className='pt-3 pb-1 px-2'>
							<p className='fw-medium m-0 text-gray-600'>
								{childSelectedItemCount} of {childFilteredItems.length} Groups
							</p>
						</div>
					)}

					{/* List of Child Items */}
					<div
						style={{
							maxHeight: isListScrollable ? '250px' : 'auto',
							overflowY: isListScrollable ? 'auto' : 'hidden',
						}}
						className='my-2'>
						{/* eslint-disable-next-line no-nested-ternary */}
						{isFetchingChildren ? (
							<div className='w-100 h-100 text-center'>
								<Spinner isSmall color='primary' />
							</div>
						) : childFilteredItems.length > 0 ? (
							<ul className='list-unstyled m-0'>
								{childFilteredItems.map((item, index: number) => {
									const checked = parent
										? selectedItems[parent?.value]?.some(
												(el) => el.value === item.value,
											)
										: false;

									return (
										<DropdownItem
											key={index?.toString()}
											checked={checked}
											item={item as Community}
											onClick={() => null}
											onSelect={() =>
												toggleChildSelection(
													parent?.value as Community['value'],
													item,
													!checked,
												)
											}
										/>
									);
								})}
							</ul>
						) : (
							<p className='text-muted text-center py-3 m-0'>No items found</p>
						)}
					</div>

					{/* CTA Button */}
					{options?.showCTAButton && (
						<Button
							onClick={() => onChildCtaClick()}
							color='primary'
							isOutline
							className='px-2 py-3 border-0 border-top text-gray-800 w-100 text-start bg-transparent rounded-0 d-flex align-items-center'>
							<span className='w-24px h-24px bg-primary-subtle d-flex align-items-center justify-content-center border-radius-8 me-3'>
								<Icon icon='Add' size='lg' color='primary' />
							</span>
							<span className='small'>Create a new Group</span>
						</Button>
					)}
				</div>
			)}
		</>
	);
};
