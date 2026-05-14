'use client';

import { FC, useCallback, useMemo, useState } from 'react';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import Dropdown, { DropdownMenu, DropdownToggle } from '@components/bootstrap/Dropdown';
import Checks from '@components/bootstrap/forms/Checks';

interface IFilterComponentProps {
	filters: TFilter['key'][];
	setFilters: (filters: TFilter['key'][]) => void;
}
type TFilter = { label: string; key: string };

const FILTERS: TFilter[] = [
	{ label: 'Unblocked links', key: 'unblocked' },
	{ label: 'Blocked links', key: 'blocked' },
];

export const FiltersComponent: FC<IFilterComponentProps> = ({ filters, setFilters }) => {
	const [open, setOpen] = useState(false);
	const [draftFilters, setDraftFilters] = useState(filters);

	const toggleFilterItem = ({ key }: TFilter) => {
		const updatedFilter = draftFilters.includes(key)
			? draftFilters.filter((item) => item !== key)
			: [...draftFilters, key];
		setDraftFilters(updatedFilter);
	};

	const handleApplyFilter = useCallback(() => {
		setFilters(draftFilters);
		setOpen(false);
	}, [draftFilters, setFilters]);

	const handleClearFilters = useCallback(() => {
		setDraftFilters([]);
		setFilters([]);
		setOpen(false);
	}, [setDraftFilters, setFilters]);

	const hasChanged = useMemo(
		() => JSON.stringify(filters) !== JSON.stringify(draftFilters),
		[filters, draftFilters],
	);

	return (
		<Dropdown direction='down' setIsOpen={setOpen} isOpen={open}>
			<DropdownToggle hasIcon={false}>
				<Button
					color='primary'
					isLight
					className='border-radius-9 padding-left-8 padding-right-8 px-3'>
					<Icon icon='FilterAlt' size='lg' /> {filters.length > 0 && filters.length}{' '}
					Filter {filters.length > 0 && 'applied'}
				</Button>
			</DropdownToggle>
			<DropdownMenu
				className='pt-0 user-select-none '
				isAlignmentEnd
				isCloseAfterLeave={false}>
				<div className='filter-box-header border-bottom' style={{ width: '300px' }}>
					<span
						className='small fw-semibold text-gray-800 fs-12px'
						style={{ lineHeight: '20px' }}>
						Filters
					</span>
					<div className='d-flex align-items-center gap-3'>
						{hasChanged && (
							<Button
								isLink
								className='text-primary p-0 fw-medium fs-12px'
								onClick={handleApplyFilter}>
								Apply
							</Button>
						)}
						{draftFilters.length > 0 && (
							<Button
								isLink
								className='text-gray-800 p-0 fw-medium fs-12px'
								onClick={handleClearFilters}>
								Clear
							</Button>
						)}
					</div>
				</div>
				<div className='filter-box-body w-100'>
					<div className='w-100 px-2 pt-2'>
						{FILTERS.map((item: TFilter) => (
							// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
							<div
								key={item.key}
								className='d-flex align-items-center gap-2 py-2 px-1 rounded hover-bg-light cursor-pointer'
								onClick={() => toggleFilterItem(item)}>
								<Checks
									id={`filter-${item}`}
									checked={draftFilters.includes(item.key)}
									onChange={() => toggleFilterItem(item)} // Direct onChange handler
									className='cursor-pointer w-16px h-16px'
									onClick={(e) => e.stopPropagation()}
								/>
								<span className='flex-fill fw-medium text-gray-800 m-0'>
									{item.label}
								</span>
							</div>
						))}
					</div>
				</div>
			</DropdownMenu>
		</Dropdown>
	);
};
