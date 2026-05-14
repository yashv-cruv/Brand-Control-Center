import React, { useState, useRef } from 'react';
import classNames from 'classnames';
import Icon from '@components/icon/Icon';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Badge from '@components/bootstrap/Badge';
import Spinner from '@components/bootstrap/Spinner';
import { sanitizeInput } from '@components/bootstrap/utils';
import { selectWithSearchStyles } from './styles';

type TItem = {
	value: string;
	label: string;
	[key: string]: string | number | boolean | React.ReactNode;
};

interface Props {
	name: string;
	id?: string;
	list: TItem[] | [];
	label: string;
	value: string;
	isValid?: boolean;
	disabled?: boolean;
	isSearchable?: boolean;
	isItemLoading?: boolean;
	itemHasArrowIcon?: boolean;
	searchInputPlaceholder?: string;
	menuPlacement?: string;
	isMenuOpen?: boolean;
	isSubmenuOpen?: boolean;
	width?: string | number; // Add width prop
	style?: React.CSSProperties; // Add custom style prop
	onBlur?(...args: unknown[]): unknown;
	onChange?(...args: unknown[]): unknown;
	onFocus?(...args: unknown[]): unknown;
	onInput?(...args: unknown[]): unknown;
	onInvalid?(...args: unknown[]): unknown;
	onSelect?(...args: unknown[]): unknown;
}

const SelectWithSearch = (Props: Props) => {
	const styles = selectWithSearchStyles();

	const {
		list,
		// label,
		value,
		menuPlacement,
		isSearchable = true,
		isItemLoading = false,
		itemHasArrowIcon = false,
		searchInputPlaceholder = 'Search',
		isValid = true,
		isMenuOpen = false,
		isSubmenuOpen = false,
		disabled,
		width, // Get width prop
		style = {}, // Get custom style prop with default empty object
		onSelect,
	} = Props;

	const [filteredItems, setFilteredItems] = useState<TItem[] | []>([]);
	const [isOpen, setIsOpen] = useState(false); // Dropdown open/close state
	const dropdownRef = useRef(null); // Ref to the dropdown container

	// Toggle dropdown open/close state
	const toggleDropdown = () => {
		setIsOpen(!isOpen);
	};

	// Handle click outside dropdown to close it
	const handleClickOutside = (event: any) => {
		// @ts-ignore
		if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
			setIsOpen(false);
		}
	};

	// Attach click outside event listener on mount and remove it on unmount
	React.useEffect(() => {
		document.addEventListener('mousedown', handleClickOutside);
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, []);

	// handle toggle
	const toggleItemSelection = (item: TItem) => {
		if (!onSelect) return;
		if (!itemHasArrowIcon) setIsOpen(false);
		onSelect(item);
	};

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		const query = sanitizeInput(e.target.value);
		const searchedItems = list?.filter(
			(item: TItem) =>
				item.label.toLowerCase().includes(query.toLowerCase()) ||
				item?.handle?.toString()?.toLowerCase()?.includes(query.toLowerCase()),
		);

		setFilteredItems(searchedItems);
	};

	React.useMemo(() => {
		setFilteredItems(list);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [list, isOpen]);

	React.useMemo(() => {
		setIsOpen(isMenuOpen);
	}, [isMenuOpen]);

	React.useMemo(() => {
		if (isSubmenuOpen) {
			setIsOpen(false);
		}
	}, [isSubmenuOpen]);

	// Merge provided styles with the width
	const containerStyle: React.CSSProperties = {
		...style,
		width: width || '100%', // Use provided width or default to 100%
	};

	return (
		<div
			className={classNames(styles.container, { disabled })}
			ref={dropdownRef}
			style={containerStyle}>
			<div
				role='button'
				tabIndex={0}
				onClick={toggleDropdown}
				onKeyDown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') {
						toggleDropdown();
					}
				}}
				aria-disabled={disabled}>
				<FormGroup
					className={classNames(styles.inputContainer, {
						'border border-danger border-radius-14 rounded-1': !value && !isValid,
					})}>
					{/* <InputGroup> */}
					{/* <InputGroupText className='text-gray-600 fw-medium'>{label}</InputGroupText> */}
					<Input
						type='text'
						className='fw-medium text-gray-900 bg-white pe-5'
						placeholder='Select'
						readOnly
						// @ts-ignore
						thousandSeparator
						value={list?.find((item) => item.value === value)?.label ?? ''}
					/>
					{/* </InputGroup> */}
					<Icon icon={!isOpen ? 'KeyboardArrowDown' : 'KeyboardArrowUp'} />
				</FormGroup>
			</div>

			{/* MENU SECTION */}
			{isOpen && (
				<div className={`${styles.menuContainer} ${menuPlacement ?? 'bottom'}`}>
					{/* Search Section */}
					{isSearchable && list?.length > 0 && (
						<div className={styles.menuSearchBar}>
							<Icon icon='Search' className='position-absolute' />
							<input
								type='search'
								placeholder={searchInputPlaceholder}
								onChange={handleSearch}
								className='w-100 form-control'
								// eslint-disable-next-line jsx-a11y/no-autofocus
								// autoFocus
							/>
						</div>
					)}

					{/* Item List */}
					{filteredItems?.length > 0 ? (
						<ul className={styles.menuList}>
							{filteredItems.map((item: TItem) => (
								// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
								<li
									key={item.value}
									className={classNames({
										'is-active': item.value === value,
										'justify-content-between':
											itemHasArrowIcon || isItemLoading,
									})}
									onClick={() => toggleItemSelection(item)}>
									<span className='text-truncate'>{item?.label ?? ''}</span>
									{item?.isNew && (
										<Badge
											color='success'
											isLight
											className='border fw-medium border-success-subtle bg-l25-success ms-2 border-radius-4'>
											New
										</Badge>
									)}

									{isItemLoading && item.value === value && <Spinner isSmall />}

									{itemHasArrowIcon && item.value !== value && (
										<Icon icon='KeyboardArrowRight' size='lg' />
									)}

									{/* Show icon on selected item which is not in loading state */}
									{itemHasArrowIcon && item.value === value && !isItemLoading && (
										<Icon icon='KeyboardArrowRight' size='lg' />
									)}
								</li>
							))}
						</ul>
					) : (
						<span className='d-flex align-items-center justify-content-center mt-3 fw-medium'>
							No options
						</span>
					)}
				</div>
			)}
		</div>
	);
};

export default SelectWithSearch;
