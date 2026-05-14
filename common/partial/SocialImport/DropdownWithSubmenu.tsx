import React, { useState, useRef, ChangeEvent, useEffect } from 'react';
import { createUseStyles } from 'react-jss';
import Button from '@components/bootstrap/Button';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Spinner from '@components/bootstrap/Spinner';
import Icon from '@components/icon/Icon';
import classNames from 'classnames';
import { COLORS } from '@styles/colors';

// JSS Styles
const useStyles = createUseStyles({
	dropdownContainer: {
		position: 'relative',
		display: 'inline-block',
	},
	dropdown: {
		position: 'absolute',
		top: '100%',
		left: 0,
		border: '1px solid rgba(222, 226, 230, 0.50)',
		padding: '10px',
		width: '216px',
		background: COLORS.white,
		zIndex: 9, // Ensure dropdown is on top
		boxShadow: '0px 20.8px 39px 0px rgba(0, 0, 0, 0.10)',
		borderRadius: '12px',
		marginTop: '4px',
	},
	input: {
		width: '100%',
		marginBottom: '10px',
	},
	list: {
		listStyle: 'none',
		padding: 0,
		margin: 0,
		maxHeight: '200px',
		overflowY: 'auto',
	},
	listItem: {
		position: 'relative',
		cursor: 'pointer',
		padding: '7px 8px',
		fontWeight: 400,
		fontSize: '12px',
		paddingRight: '0px',
		height: '32px',
		display: 'flex',
		alignItems: 'center',
	},
	submenuButton: {
		marginLeft: '10px',
		background: 'none',
		border: 'none',
		cursor: 'pointer',
		color: '#007bff',
		paddingRight: '0px',
	},
	submenuContainer: {
		position: 'absolute',
		top: 0,
		left: '100%',
		width: '216px',
		maxHeight: '300px',
		overflowY: 'auto', // Ensure scrolling in the submenu
		background: '#fff',
		border: '1px solid rgba(222, 226, 230, 0.50)',
		padding: '10px',
		boxShadow: '0px 20.8px 39px 0px rgba(0, 0, 0, 0.10)',
		borderRadius: '12px',
		zIndex: 2, // Ensure submenu is on top of dropdown
		marginLeft: '4px',
	},
	selectedItem: {
		backgroundColor: COLORS.light100, // Highlight selected item
		borderRadius: '8px',
	},
	noDataFound: {
		padding: '10px',
		color: COLORS.gray600,
		textAlign: 'center',
	},
	searchIcon: {
		height: '32px',
		borderTopLeftRadius: '8px',
		borderBottomLeftRadius: '8px',
	},
	searchInput: {
		height: '32px',
		borderTopRightRadius: '8px',
		borderBottomRightRadius: '8px',
	},
});

// Define types for options and suboptions
interface SubOption {
	id: any;
	name: string;
}

interface MainOption {
	id: any;
	name: string;
	handle?: string;
	description?: string;
	is_new?: boolean;
	profile_image?: string;
	subOptions: SubOption[];
}

interface DropdownWithSubmenuProps {
	optionsItems: MainOption[];
	kind: string;
	onSetSelectId?: (id: string) => void;
	defaultSelectedName?: string;
	onSelectedOption?: (select: string) => void;
	onSelectedItem?: (select: string) => void;
	onSelectSubMenuLoopId?: (id: any) => void;
	isLoopLoading?: boolean;
}

const DropdownWithSubmenu: React.FC<DropdownWithSubmenuProps> = ({
	optionsItems,
	kind,
	onSetSelectId,
	defaultSelectedName,
	onSelectedOption,
	onSelectedItem,
	onSelectSubMenuLoopId,
	isLoopLoading,
}) => {
	const classes = useStyles();
	const [isOpen, setIsOpen] = useState<boolean>(false);
	const [searchTerm, setSearchTerm] = useState<string>('');
	const [submenuOpenId, setSubmenuOpenId] = useState<number | null>(null);
	const [submenuSearchTerm, setSubmenuSearchTerm] = useState<string>('');
	const [selectedItem, setSelectedItem] = useState<number | null>(null);
	const [selectedItemName, setSelectedItemName] = useState<any>('');

	useEffect(() => {
		setSelectedItemName(defaultSelectedName);
	}, [defaultSelectedName]);

	const mainDropdownRef = useRef<HTMLDivElement>(null);

	// Close dropdown when clicking outside
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (
				mainDropdownRef.current &&
				!mainDropdownRef.current.contains(event.target as Node)
			) {
				setIsOpen(false);
				setSubmenuOpenId(null); // Close submenu if it's open
			}
		};

		document.addEventListener('mousedown', handleClickOutside);

		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, []);

	const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
		setSearchTerm(e.target.value);
	};

	const handleSubmenuSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
		setSubmenuSearchTerm(e.target.value);
	};

	const handleItemClick = (id: any) => {
		setSelectedItem(id);
		setSubmenuOpenId(null);
	};

	const handleItemClickLoop = (id: any, name: string) => {
		setSelectedItem(id);
		setSelectedItemName(name);
		setSubmenuOpenId(null);
	};

	const filteredOptions = optionsItems.filter((option) =>
		option.name.toLowerCase().includes(searchTerm.toLowerCase()),
	);

	const getSubmenuOptions = (option: MainOption) => {
		return option?.subOptions?.filter((subOption) =>
			subOption.name.toLowerCase().includes(submenuSearchTerm.toLowerCase()),
		);
	};

	return (
		<div className={classes.dropdownContainer} ref={mainDropdownRef}>
			<Button
				isDisable={!optionsItems.length && kind === 'Groups'}
				style={{ width: '216px', boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.08) inset' }}
				className='align-items-center bg-white border border-gray-100 btn d-flex justify-content-between text-gray-900 text-start p-0 overflow-hidden'
				onClick={() => setIsOpen(!isOpen)}>
				<span className='p-2 ps-3 text-truncate'>
					{/* {selectedItem ? `${selectedItemName}` : `All ${kind}`}{' '} */}
					{selectedItemName || `All ${kind}`}
				</span>
				<div className='p-2 border-start bg-gray-100'>
					{isOpen ? (
						<Icon icon='KeyboardArrowUp' size='2x' className='fs-3 text-gray-600' />
					) : (
						<Icon icon='KeyboardArrowDown' size='2x' className='fs-3 text-gray-600' />
					)}
				</div>
			</Button>

			{isOpen && (
				<>
					<div className={classes.dropdown}>
						<FormGroup className='mb-2'>
							<InputGroup>
								<InputGroupText
									id='addon1'
									className={classNames('px-2', classes.searchIcon)}>
									<Icon
										icon='Search'
										size='lg'
										className='text-body-tertiary fs-4'
									/>
								</InputGroupText>
								<Input
									type='search'
									placeholder={
										kind === 'Groups' ? 'Search group' : 'Search community'
									}
									value={searchTerm}
									onChange={handleSearchChange}
									className={classes.searchInput}
								/>
							</InputGroup>
						</FormGroup>

						<ul className={classes.list}>
							{filteredOptions.length > 0 ? (
								filteredOptions.map((option, index) => {
									const isSelected =
										selectedItem === option.id ||
										(selectedItem === null && index === 0);

									const handleClick = () => {
										if (kind === 'Communities') {
											handleItemClick(option.id);
										} else {
											handleItemClickLoop(option.id, option.name);
											setIsOpen(false);
										}

										onSetSelectId?.(option.id);
										onSelectedItem?.(option.name);

										if (option?.subOptions?.length > 0) {
											setSubmenuOpenId(
												submenuOpenId === option.id ? null : option.id,
											);
										}
									};

									return (
										<li
											key={option.id}
											className={`text-gray-800 ${classes.listItem} ${
												isSelected ? classes.selectedItem : ''
											}`}
											onClick={handleClick}>
											<div className='w-100 d-flex align-items-center justify-content-between'>
												<span className='text-truncate'>
													{option?.is_new && (
														<Icon
															icon='info'
															className='text-gray-800 me-1 fs-6'
														/>
													)}
													{option.name}
												</span>

												{option?.subOptions?.length > 0 &&
													(selectedItem === option.id && isLoopLoading ? (
														<Spinner
															isSmall
															className='me-2 text-gray-600'
															color='dark'
														/>
													) : (
														<Icon
															icon='KeyboardArrowRight'
															size='2x'
															className='fs-3 text-gray-600'
														/>
													))}
											</div>
										</li>
									);
								})
							) : (
								<div className={classes.noDataFound}>No data found</div>
							)}
						</ul>
					</div>

					{submenuOpenId && (
						<div
							className={classes.submenuContainer}
							style={{
								top: 90,
								left: '100%',
								overflowX: 'hidden',
							}}>
							<FormGroup className='mb-2'>
								<InputGroup>
									<InputGroupText
										id='addon1'
										className={classNames('px-2', classes.searchIcon)}>
										<Icon
											icon='Search'
											size='lg'
											className='text-body-tertiary fs-4'
										/>
									</InputGroupText>
									<Input
										type='search'
										placeholder='Search group'
										value={submenuSearchTerm}
										onChange={handleSubmenuSearchChange}
										className={classes.searchInput}
									/>
								</InputGroup>
							</FormGroup>
							<ul className={classes.list}>
								{getSubmenuOptions(
									// @ts-ignore
									filteredOptions.find((opt) => opt.id === submenuOpenId),
								)?.length > 0 ? (
									getSubmenuOptions(
										// @ts-ignore
										filteredOptions.find((opt) => opt.id === submenuOpenId),
									)?.map((subOption) => (
										<li
											key={subOption.id}
											onClick={() => {
												handleItemClick(subOption.id);
												onSelectedOption?.(subOption.name);
												onSelectSubMenuLoopId?.(subOption.id);
												setIsOpen(false);
											}}
											className={`text-gray-800 ${classes.listItem} ${
												selectedItem === subOption.id
													? classes.selectedItem
													: ''
											}`}>
											{subOption.name}
										</li>
									))
								) : (
									<div className={classes.noDataFound}>No data found</div>
								)}
							</ul>
						</div>
					)}
				</>
			)}
		</div>
	);
};

export default DropdownWithSubmenu;
