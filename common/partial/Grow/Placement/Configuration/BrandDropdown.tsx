'use client';

import React, {
	useState,
	useRef,
	useEffect,
	ReactNode,
	HTMLAttributes,
	useCallback,
	ChangeEvent,
	RefObject,
	useMemo,
} from 'react';
import classNames from 'classnames';
import { createUseStyles } from 'react-jss';
// import { hasPermission } from '@common/function/permissionUtils';
import { COLORS } from '@styles/colors';
import SearchInput from '@components/forms/SearchInput';
import Avatar from '@components/Avatar';
import { defaultImg, onImageError } from '@common/function/onImageError';
import { DropdownTrigger } from '@common/partial/Embed/DropdownTrigger';
import Checks, { IChecksProps } from '@components/bootstrap/forms/Checks';
import { useOptionsStore } from '@providers/store';
import Spinner from '@components/bootstrap/Spinner';

interface Item {
	label: string;
	value: string | number;
	avatar: string;
}

interface BrandDropdownProps {
	items: Item[];
	selected: Item[];
	onChange: (updatedList: Item[]) => void;
	isLoading?: boolean;
	totalCount?: number;
	invalidFeedback?: string | null;
	disabled?: boolean;
}

const useStyles = createUseStyles({
	dropDown: { maxHeight: '250px', overflowY: 'auto' },
	option: {
		marginBottom: '4px',
		borderRadius: 8,
		'&:first-child': {
			marginTop: '4px',
		},
		'&:last-child': {
			marginBottom: 0,
		},
		'&:hover': {
			backgroundColor: COLORS.blue200,
		},
	},
	selected: {
		backgroundColor: COLORS.primary,
		color: '#ffffff',
		'&:hover': {
			backgroundColor: COLORS.primary,
		},
	},
	bottomButton: {
		position: 'sticky',
		bottom: 0,
	},
});

const Layout = ({
	children,
	className,
	...restPtops
}: { children: ReactNode } & HTMLAttributes<HTMLDivElement>) => {
	return (
		<div
			className={`position-absolute w-100 z-2 p-3 mt-2 bg-white border rounded shadow ${className}`}
			role='listbox'
			tabIndex={-1}
			{...restPtops}>
			{children}
		</div>
	);
};

interface IListItem extends HTMLAttributes<HTMLDivElement> {
	item: Partial<Item>;
	info?: string | ReactNode;
	checkProps?: IChecksProps & { ref?: RefObject<HTMLInputElement> };
}

const ListItem = ({ item, info, checkProps, className, ...restProps }: IListItem) => {
	return (
		<div
			className={`w-100 d-flex align-items-center justify-cotent-between cursor-pointer py-2 px-2 ${className}`}
			{...restProps}>
			<div className='w-100 d-flex align-items-center gap-2'>
				<Checks {...checkProps} ref={checkProps?.ref} />
				{item.avatar && (
					<Avatar
						src={item.avatar}
						placeholder={defaultImg('user')}
						onError={(e) => onImageError(e, 'user')}
						size={20}
					/>
				)}
				<span className='flex-fill text-overflow-clamp-1 wb-break-all text-gray-900'>
					{item?.label}
				</span>
			</div>
			{info}
		</div>
	);
};

const ListGroupTitle = ({ children }: { children: string }) => {
	return <p className='text-gray-600 my-2'>{children}</p>;
};

export const BrandDropdown: React.FC<BrandDropdownProps> = ({
	selected,
	onChange,
	items,
	isLoading = false,
	totalCount,
	invalidFeedback,
	disabled,
}) => {
	const classes = useStyles();
	const brand = useOptionsStore((state) => state.brand);
	const dropdownRef = useRef<HTMLDivElement>(null);
	const selectAllCheckRef = useRef<HTMLInputElement>(null);
	const myBrandOption = useMemo(
		() => ({
			value: brand?.brand_id || '',
			label: brand?.name || '',
			avatar: brand?.logo || '',
		}),
		[brand],
	);

	const [isOpen, setIsOpen] = useState(false);
	const [query, setQuery] = useState('');

	// Dropdown Open & Close Logic
	useEffect(() => {
		function handleClickOutside(event: MouseEvent) {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
				setIsOpen(false);
			}
		}
		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === 'Escape') {
				setIsOpen(false);
			}
		}
		document.addEventListener('mousedown', handleClickOutside);
		document.addEventListener('keydown', handleKeyDown);
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
			document.removeEventListener('keydown', handleKeyDown);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	// Manage Indeterminate of Select All Check
	useEffect(() => {
		if (!selectAllCheckRef.current) return;

		if (selected.length === 0) {
			selectAllCheckRef.current.indeterminate = false;
			selectAllCheckRef.current.checked = false;
		} else if (selected.length === totalCount) {
			selectAllCheckRef.current.indeterminate = false;
			selectAllCheckRef.current.checked = true;
		} else {
			selectAllCheckRef.current.indeterminate = true;
		}
	}, [selected, totalCount]);

	const handleSelect = useCallback(
		(item: Item) => {
			const updatedList = selected.some((el) => el.value === item.value)
				? selected.filter((el) => el.value !== item.value)
				: [...selected, item];
			onChange(updatedList);
		},
		[onChange, selected],
	);

	const handleSelectAll = useCallback(
		(e: ChangeEvent<HTMLInputElement>) => {
			onChange(e.target.checked ? [...items, myBrandOption] : []);
		},
		[items, myBrandOption, onChange],
	);

	// Function to filter items based on the query
	const filterList = (str: string) => {
		return items.filter((item) => item.label.toLowerCase().includes(str.toLowerCase()));
	};

	// Get the filtered list
	const filteredItems = filterList(query) || items;

	const isValid = !(typeof invalidFeedback === 'string' && selected.length === 0);

	return (
		<div className='position-relative' ref={dropdownRef}>
			<DropdownTrigger
				open={isOpen}
				setOpen={setIsOpen}
				label='Brand'
				placeholder='Select'
				variant='Pill'
				isValid={isValid}
				items={selected}
				disabled={disabled}
			/>

			{!isValid ? <small className='text-danger'>{invalidFeedback}</small> : null}

			{isOpen && (
				// eslint-disable-next-line react/jsx-no-useless-fragment
				<>
					{isLoading ? (
						<Layout className='text-center'>
							<Spinner size={20} color='info' />
						</Layout>
					) : (
						<Layout>
							{/* eslint-disable-next-line no-nested-ternary */}
							<SearchInput
								id='brand-search'
								value={query}
								onChange={setQuery}
								placeholder='Search Brand'
							/>

							<div className={`mt-2 ${classes.dropDown}`}>
								{/* ALL SELECT */}
								{!query && (
									<ListItem
										item={{ label: 'All Brands' }}
										info={
											<span className='text-gray-600 text-nowrap'>
												{selected.length} of {totalCount || 0}
											</span>
										}
										checkProps={{
											ref: selectAllCheckRef,
											checked:
												items.length > 0 && totalCount === selected.length,
											onChange: handleSelectAll,
										}}
									/>
								)}

								{/* MY BRAND */}
								{!query && (
									<div>
										<ListGroupTitle>MY BRAND</ListGroupTitle>
										<ListItem
											className={classNames('text-gray-900', classes.option)}
											item={myBrandOption}
											onClick={() => handleSelect(myBrandOption)}
											checkProps={{
												checked: selected?.some(
													(item) => item?.value === brand?.brand_id,
												),
												onChange: () => handleSelect(myBrandOption),
											}}
										/>
									</div>
								)}

								{/* CONSUMER BRAND LIST */}
								{filteredItems?.length > 0 && (
									<div>
										<ListGroupTitle>CONSUMER BRAND</ListGroupTitle>
										{filteredItems.map((item, index: number) => {
											const isSelected = selected.length
												? selected?.some(
														({ value }) => value === item?.value,
												  )
												: false;

											return (
												<ListItem
													key={index?.toString()}
													role='option'
													onClick={() => handleSelect(item)}
													onKeyDown={(e) => {
														if (e.key === 'Enter' || e.key === ' ') {
															e.preventDefault();
															handleSelect(item);
														}
													}}
													className={classNames(
														'text-gray-900',
														classes.option,
													)}
													aria-selected={isSelected}
													checkProps={{
														checked: isSelected,
														onChange: () => handleSelect(item),
													}}
													item={{
														avatar: item.avatar,
														label: item.label,
													}}
												/>
											);
										})}
									</div>
								)}
							</div>
						</Layout>
					)}
				</>
			)}
		</div>
	);
};
