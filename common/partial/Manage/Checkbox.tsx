import { FC } from 'react';

interface CheckboxProps {
	checked: boolean;
	onChange: () => void;
	id: string;
}

const Checkbox: FC<CheckboxProps> = ({ checked, onChange, id }) => {
	return (
		<div className='d-flex align-items-center'>
			<input
				type='checkbox'
				id={id}
				checked={checked}
				onChange={onChange} // Direct onChange handler
				className='cursor-pointer'
				onClick={(e) => e.stopPropagation()} // Prevent double-triggering when clicking directly on checkbox
			/>
		</div>
	);
};
export default Checkbox;
