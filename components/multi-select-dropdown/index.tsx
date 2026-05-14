import React, { useState, useRef, useEffect, ChangeEvent } from 'react';
import { createUseStyles } from 'react-jss';
import classNames from 'classnames';
import { useEeUploadStore } from '@providers/stores/EngageEngine/uploads';
import Spinner from '@components/bootstrap/Spinner';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import { COLORS } from '@styles/colors';
import SelectButton from './SelectButton';
import SearchInput from './SearchInput';
import { Option, SubOption } from './types';

const useStyles = createUseStyles({
	dropdownContainer: {
		position: 'relative',
		display: 'inline-block',
		maxWidth: 528,
	},
	dropdown: {
		width: '100%',
		listStyle: 'none',
		position: 'absolute',
		border: '1px solid rgba(222, 226, 230, 0.50)',
		padding: '0px 5px 10px',
		background: '#fff',
		zIndex: 9,
		boxShadow: '0px 20.8px 39px 0px rgba(0, 0, 0, 0.10)',
		borderRadius: '12px',
		marginTop: '4px',
		maxHeight: '250px',
		overflowY: 'auto',
	},
	dropdownItem: {
		padding: '5px 12px',
		cursor: 'pointer',
		height: 35,
		alignItems: 'center',
		borderRadius: '8px',
		'&:hover': {
			backgroundColor: COLORS.blue200,
		},
	},
	subDropdown: {
		width: '100%',
		listStyle: 'none',
		position: 'absolute',
		border: '1px solid rgba(222, 226, 230, 0.50)',
		padding: '0px 10px 10px',
		background: '#fff',
		zIndex: 1,
		boxShadow: '0px 20.8px 39px 0px rgba(0, 0, 0, 0.10)',
		borderRadius: '12px',
		marginTop: '4px',
		left: `calc(100% + 10px)`,
		top: '110px',
		overflowY: 'auto',
		maxHeight: '300px',
	},
	subDropdownItem: {
		padding: '5px 12px',
		cursor: 'pointer',
		height: 35,
		alignItems: 'center',
		borderRadius: '8px',
		display: 'flex',
		'&:hover': {
			backgroundColor: COLORS.blue200,
		},
	},
	hover: {
		display: 'block',
	},
	active: {
		backgroundColor: COLORS.light200,
		borderRadius: 8,
	},
});

interface IMultiSelectDropdown {
	options: Option[];
	loader?: string | null;
	defaultSelected?: string | null;
	onSelectedValue: (id: string) => void;
	isDisabled: boolean;
}

const MultiSelectDropdown: React.FC<IMultiSelectDropdown> = ({
	options,
	loader,
	defaultSelected,
	onSelectedValue,
	isDisabled,
}) => {
	const { setSelectedCommunityIds, setSelectedLoopIds } = useEeUploadStore();

	const classes = useStyles();
	const dropdownRef = useRef<HTMLDivElement | null>(null);
	const prevSelectedValue = useRef<string | null>(null);
	const [searchItem, setSearchItem] = useState<string>('');
	const [searchSubItem, setSearchSubItem] = useState<string>('');
	const [isDropdownOpen, setIsDropdownOpen] = useState(false);
	const [selectedItems, setSelectedItems] = useState<Option[]>(
		options.filter((item) => defaultSelected?.includes(item.handle)),
	);
	const [selectedSubItem, setSelectedSubItem] = useState<SubOption[]>([]);
	const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);
	const [clickSubmenu, setClickSubmenu] = useState(false);

	// toggle dropdown visibility
	const toggleDropdown = () => {
		setIsDropdownOpen((prev) => !prev);
	};

	// handle parent item selection
	const handleSelectItem = (item: Option) => {
		setSelectedItems((prev) => {
			const isAlreadySelected = prev.some((selected) => selected.value === item.value);

			if (isAlreadySelected) {
				setSelectedSubItem([]);
				return prev.filter((selected) => selected.value !== item.value);
			}

			onSelectedValue(item.value);
			return [...prev, item];
		});
	};

	const handleSelectSubItem = (item: SubOption, parent: Option) => {
		setSelectedSubItem((prev) => {
			const isAlreadySelected = prev.some((selected) => selected.value === item.value);

			if (isAlreadySelected) {
				const updatedSubItems = prev.filter((selected) => selected.value !== item.value);

				// If no more sub-items are selected for this parent, remove it from selectedItems
				if (
					!updatedSubItems.some(
						(sub) => parent.submenu?.some((p) => p.value === sub.value),
					)
				) {
					setSelectedItems((prevItems) =>
						prevItems.filter((sel) => sel.value !== parent.value),
					);
				}

				return updatedSubItems;
			}

			// Ensure parent item is selected if any of its sub-items is selected
			setSelectedItems((prevItems) => {
				if (!prevItems.some((sel) => sel.value === parent.value)) {
					return [...prevItems, parent];
				}
				return prevItems;
			});

			return [...prev, item];
		});
	};

	const filteredOptions = options.filter(
		(item) =>
			item.label.toLowerCase().includes(searchItem) ||
			item.submenu?.some((sub) => sub.name.toLowerCase().includes(searchItem)),
	);

	const handleIconClick = async (item: Option) => {
		await onSelectedValue(item.value);

		setTimeout(() => {
			setActiveSubmenu((prev) => (prev === item.value ? null : item.value));
		}, 100);
	};

	// Close dropdown on outside click
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
				setIsDropdownOpen(false);
			}
		};
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, []);

	// set default parent item
	useEffect(() => {
		setSelectedItems((prev) => {
			if (prev.length > 0) return prev;
			return options.filter((item) => defaultSelected?.includes(item.handle));
		});
	}, [defaultSelected, options]);

	useEffect(() => {
		if (selectedItems.length > 0 && prevSelectedValue.current !== selectedItems[0].value) {
			prevSelectedValue.current = selectedItems[0].value;
			onSelectedValue(selectedItems[0].value);
		}
	}, [selectedItems, onSelectedValue]);

	// set default sub menu item
	useEffect(() => {
		const defaultSubItemSelected = options
			.filter((item) => selectedItems.some((selected) => selected.value === item.value))
			.flatMap((item) => item.submenu || []);
		if (!clickSubmenu) setSelectedSubItem(defaultSubItemSelected);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [options, selectedItems]);

	// set selected community ids
	useEffect(() => {
		setSelectedCommunityIds(selectedItems.map((item) => item.value));
	}, [selectedItems, setSelectedCommunityIds]);

	// set selected loops ids
	useEffect(() => {
		setSelectedLoopIds(selectedSubItem.map((item) => item.value));
	}, [selectedSubItem, setSelectedLoopIds]);

	return (
		<div className={classes.dropdownContainer} ref={dropdownRef}>
			<div className='d-flex gap-3'>
				<SelectButton
					label='Community'
					selectedItems={selectedItems}
					toggleDropdown={toggleDropdown}
					isDropdownOpen={isDropdownOpen}
					isDisabled={isDisabled}
				/>

				{selectedSubItem.length > 0 && (
					<SelectButton
						isDisabled={isDisabled}
						label='Groups'
						selectedItems={selectedSubItem.map((item) => ({ label: item.name }))}
					/>
				)}
			</div>

			{isDropdownOpen && (
				<>
					<ul className={classes.dropdown}>
						<SearchInput
							kind='community'
							searchTerm={searchItem}
							onSearchChange={(e: ChangeEvent<HTMLInputElement>) => {
								setSearchItem(e.target.value);
							}}
							selectedCount={selectedItems.length}
							totalCount={options.length}
						/>
						{filteredOptions.map((item) => (
							<li
								key={item.value}
								className={classNames(
									classes.dropdownItem,
									'position-relative text-gray-700 fw-medium d-flex justify-content-between align-items-center',
									{ [classes.active]: activeSubmenu === item.value },
								)}>
								<Button
									className='d-flex fw-medium outline-0 border-0 p-0 w-100'
									onClick={() => {
										if (!defaultSelected?.includes(item.handle)) {
											handleIconClick(item);
										}
									}}>
									<input
										type='checkbox'
										className='me-2'
										checked={selectedItems.some(
											(selected) => selected.value === item.value,
										)}
										onChange={() => handleSelectItem(item)}
									/>
									{item.label}
								</Button>
								<Icon
									onClick={() => handleIconClick(item)}
									icon='KeyboardArrowRight'
									size='2x'
									className='fs-3 text-gray-600'
								/>
							</li>
						))}
					</ul>
					{filteredOptions.map((item) => (
						<div key={item.value}>
							{item.submenu && activeSubmenu === item.value && (
								<ul className={classNames(classes.subDropdown)}>
									<SearchInput
										kind='group'
										searchTerm={searchSubItem}
										onSearchChange={(e: ChangeEvent<HTMLInputElement>) =>
											setSearchSubItem(e.target.value)
										}
									/>
									{item.submenu.filter((subItem) =>
										subItem.name
											.toLowerCase()
											.includes(searchSubItem.toLowerCase()),
									).length > 0 ? (
										item.submenu
											.filter((subItem) =>
												subItem.name
													.toLowerCase()
													.includes(searchSubItem.toLowerCase()),
											)
											.map((subItem) => (
												<li
													key={subItem.value}
													className={`${classes.subDropdownItem} text-gray-700 fw-medium`}>
													<Button
														className='d-flex fw-medium outline-0 border-0 p-0 w-100'
														onClick={() => {
															handleSelectSubItem(subItem, item); // Pass parent item
															setClickSubmenu(true);
														}}>
														<input
															type='checkbox'
															className='me-2'
															checked={selectedSubItem.some(
																(selected) =>
																	selected.value ===
																	subItem.value,
															)}
														/>
														{subItem.name}
													</Button>
												</li>
											))
									) : (
										<li className='text-gray-900 fw-medium text-center'>
											{loader === item.value ? (
												<Spinner isSmall size='small' className='me-2' />
											) : (
												'No options'
											)}
										</li>
									)}
								</ul>
							)}
						</div>
					))}
				</>
			)}
		</div>
	);
};

export default MultiSelectDropdown;
