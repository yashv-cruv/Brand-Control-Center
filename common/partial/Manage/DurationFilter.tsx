import React, { FC, useMemo, useState } from 'react';
import Checkbox from './Checkbox';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';
import Input from '@components/bootstrap/forms/Input';

interface IDuration {
	id: string;
	label?: string;
}
interface IFilterDurations {
	selectedDurations?: IDuration[];
	setSelectedDurations?: React.Dispatch<React.SetStateAction<IDuration[]>>;
}

const DurationFilter: FC<IFilterDurations> = ({
	selectedDurations = [],
	setSelectedDurations = () => {},
}) => {
	const [searchInputValue, setSearchInputValue] = useState('');

	const durations: IDuration[] = [
		{ id: '0', label: 'Less than 15 seconds' },
		{ id: '1', label: '00:16 - 00:30' },
		{ id: '2', label: '00:31 - 01:00' },
		{ id: '3', label: '01:01 - 02:00' },
		{ id: '4', label: '02:01 - 03:00' },
		{ id: '5', label: '03:01 - 04:00' },
	];

	const isSelected = (id: string) => !!selectedDurations.find((d) => d.id === id);

	const toggle = (duration: IDuration) => {
		if (isSelected(duration.id)) {
			setSelectedDurations(selectedDurations.filter((d) => d.id !== duration.id));
		} else {
			setSelectedDurations([...selectedDurations, duration]);
		}
	};

	const filteredDuration = useMemo(() => {
		if (!searchInputValue.trim()) return durations;

		const search = searchInputValue.toLowerCase();

		return durations.filter((item) => item?.label?.toLowerCase().includes(search));
	}, [searchInputValue, durations]);

	return (
		<div className='d-flex flex-column h-100'>
			<div>
				<InputGroup className='mb-3 bg-white padding-top-12 z-9'>
					<InputGroupText className='py-0'>
						<Icon className='text-black-50 fs-3' icon='Search' forceFamily='material' />
					</InputGroupText>
					<Input
						id='searchInput'
						placeholder='Search'
						aria-label='Search'
						aria-describedby='addon1'
						value={searchInputValue}
						onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
							setSearchInputValue(event.target.value);
						}}
					/>
				</InputGroup>

				<div className='d-flex align-items-center justify-content-between px-2 py-3 border-bottom'>
					<div className='d-flex align-items-center gap-3'>
						{/* Select All functionality can be re-implemented here if needed */}
					</div>
					<div className='text-gray-700 fw-normal'>
						{selectedDurations.length} of {durations.length}
					</div>
				</div>
			</div>

			<div className='brand-list-container h-100 overflow-y-auto'>
				<div className='d-flex flex-column gap-2'>
					{filteredDuration.map((item) => (
						<label
							key={item.id}
							htmlFor={`duration-${item.id}`}
							className='d-flex align-items-center gap-2 px-2 py-2 hover:bg-gray-50 rounded-lg cursor-pointer'
							style={{ userSelect: 'none' }}>
							<Checkbox
								id={`duration-${item.id}`}
								checked={isSelected(item.id)}
								onChange={() => toggle(item)}
							/>
							<span className='fw-normal text-gray-900'>{item.label}</span>
						</label>
					))}
				</div>
			</div>
		</div>
	);
};

export default DurationFilter;
