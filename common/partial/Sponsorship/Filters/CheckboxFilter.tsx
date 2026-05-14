import React, { FC } from 'react';

import Checkbox from '@common/partial/Manage/Checkbox';
import { STATUS_OPTIONS, SPONSORSHIP_TYPE_FILTER_OPTIONS } from '../constants';

import { IFilterOption } from './types';

export { STATUS_OPTIONS };
export const SPONSORSHIP_OPTIONS: IFilterOption[] =
	SPONSORSHIP_TYPE_FILTER_OPTIONS as IFilterOption[];

interface ICheckboxFilterProps {
	options: IFilterOption[];
	selected: string[];
	setSelected: React.Dispatch<React.SetStateAction<string[]>>;
}

const CheckboxFilter: FC<ICheckboxFilterProps> = ({ options, selected, setSelected }) => {
	const isSelected = (id: string) => selected.includes(id);

	const toggle = (id: string) => {
		if (isSelected(id)) {
			setSelected(selected.filter((s) => s !== id));
		} else {
			setSelected([...selected, id]);
		}
	};

	return (
		<div style={{ maxWidth: 560 }} className='p-3'>
			<div className='d-flex flex-column gap-2'>
				{options.map((option) => (
					<label
						key={option.id}
						htmlFor={`filter-${option.id}`}
						className={`d-flex align-items-center gap-2 ${
							option.disabled ? 'opacity-50' : 'cursor-pointer'
						} user-select-none`}>
						<Checkbox
							id={`filter-${option.id}`}
							checked={isSelected(option.id)}
							onChange={() => !option.disabled && toggle(option.id)}
						/>
						<span className='fw-normal text-gray-900'>{option.name}</span>
					</label>
				))}
			</div>
		</div>
	);
};

export default CheckboxFilter;
