import React from 'react';
import Spinner from '@components/bootstrap/Spinner';
import classNames from 'classnames';
import { SelectionDisplay } from './type';

/* ------------------------------------------------------------------ */
/* PROPS                                                              */
/* ------------------------------------------------------------------ */
interface SelectionInputDisplayProps {
	label: 'Community' | 'Group'; // Label shown on the left side of the input
	display: SelectionDisplay | null; // Selected item display data
	placeholder: string; // Placeholder text shown when no selection exists
	rightIcon?: React.ReactNode; // Optional right-side icon which clickeble
	isInitialLoading?: boolean; // Shows a spinner instead of the icon during initial API loading
}

const SelectionInputDisplay: React.FC<SelectionInputDisplayProps> = ({
	label,
	display,
	placeholder,
	rightIcon,
	isInitialLoading,
}) => {
	return (
		<>
			{/* Input label */}
			<label className='input-group-text text-gray-600 fw-medium'>{label}</label>

			{/* Input display container */}
			<span
				className={classNames(
					'form-control d-flex align-items-center justify-content-between gap-1',
					{
						'cursor-pointer': label === 'Community',
						'cursor-not-allowed': label === 'Group',
					},
				)}>
				{/* Placeholder when nothing is selected */}
				{!display && <span className='text-gray-500 fw-medium'>{placeholder}</span>}

				{/* Selected value display */}
				{display && (
					<>
						<span className='bg-white border border-gray-300 px-2 py-1 rounded text-overflow-clamp-1'>
							{display.name}
						</span>
						{typeof display?.moreCount === 'number' && display.moreCount > 0 && (
							<span className='text-gray-600 fw-medium white-space-nowrap'>
								+{display.moreCount} more
							</span>
						)}
					</>
				)}

				{/* Loading spinner or right-side icon */}
				{isInitialLoading ? (
					<Spinner isSmall color='primary' />
				) : (
					<span className='ms-auto'>{rightIcon}</span>
				)}
			</span>
		</>
	);
};

export default SelectionInputDisplay;
