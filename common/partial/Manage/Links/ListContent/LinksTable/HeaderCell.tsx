'use client';

import { FC, memo } from 'react';
import classNames from 'classnames';
import Checks from '@components/bootstrap/forms/Checks';
import SvgCustomSort from '@components/icon/svg-icons/CustomSort';
import { TPagination } from '../../types';

interface ITableHeaderCellProps {
	column: { key: string; label: string; width?: string; sort?: boolean };
	paginationConfig: TPagination;
	isAllSelected: boolean;
	handleSelectAll: () => void;
	handleUpdateConfig: (config: TPagination) => void;
}

const TableHeaderCell: FC<ITableHeaderCellProps> = ({
	column,
	paginationConfig,
	isAllSelected,
	handleSelectAll,
	handleUpdateConfig,
}) => {
	const handleSortChange = (key: any) => {
		if (paginationConfig.sortBy === key) {
			if (paginationConfig.sortDir === 'asc') {
				// Change from ascending to descending
				handleUpdateConfig({ ...paginationConfig, sortBy: key, sortDir: 'desc' });
			} else {
				// Reset to no sorting if already descending
				handleUpdateConfig({ ...paginationConfig, sortBy: null, sortDir: null });
			}
		} else {
			// New column, start with ascending
			handleUpdateConfig({ ...paginationConfig, sortBy: key, sortDir: 'asc' });
		}
	};

	return (
		<th
			key={column.key}
			style={{ width: column?.width || 'auto' }}
			aria-label={`${column.key}-col`}
			className={classNames('bg-gray-200 py-3 px-3 text-gray-800', {
				'cursor-pointer': column.sort,
				'cursor-default': !column.sort,
			})}
			onClick={() => {
				if (column.sort) {
					handleSortChange(column.key);
				}
			}}
			scope='col'>
			{column.key === 'selection' ? (
				<Checks
					className='cursor-pointer w-16px h-16px'
					checked={isAllSelected}
					onChange={() => handleSelectAll()}
				/>
			) : (
				<div className='d-flex gap-1 align-items-center'>
					{column.label}
					{column?.sort &&
						(paginationConfig.sortBy === column.key ? (
							<SvgCustomSort sortDir={paginationConfig.sortDir} />
						) : (
							<SvgCustomSort />
						))}
				</div>
			)}
		</th>
	);
};

export const HeaderCell = memo(TableHeaderCell);
