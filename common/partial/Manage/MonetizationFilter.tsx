import React from 'react';
import Checks from '@components/bootstrap/forms/Checks';

interface IMonetizationFilterProps {
	selected: string[];
	setSelected: React.Dispatch<React.SetStateAction<string[]>>;
}

const monetizationOptions = [
	{ id: 'house_ad', label: 'House Ad' },
	{ id: 'sponsored', label: 'Sponsored', isDisabled: true },
	{ id: 'organic', label: 'Organic', isDisabled: true },
];

const MonetizationFilter = ({ selected, setSelected }: IMonetizationFilterProps) => {
	const handleChange = (id: string) => {
		if (selected.includes(id)) {
			setSelected(selected.filter((item) => item !== id));
		} else {
			setSelected([...selected, id]);
		}
	};

	return (
		<>
			<div className='d-flex align-items-center justify-content-between px-2 py-3 border-bottom'>
				<div className='d-flex align-items-center gap-3'>
					{/* Select All functionality can be re-implemented here if needed */}
				</div>
				<div className='text-gray-700 fw-normal'>
					{selected.length} of {monetizationOptions.length}
				</div>
			</div>
			<div className='d-flex flex-column gap-2 p-3 px-2'>
				{monetizationOptions.map((item) => (
					<Checks
						key={item.id}
						type='checkbox'
						id={item.id}
						label={item.label}
						checked={selected.includes(item.id)}
						onChange={() => handleChange(item.id)}
						className='border-gray-600'
						disabled={item.isDisabled}
					/>
				))}
			</div>
		</>
	);
};

export default MonetizationFilter;
