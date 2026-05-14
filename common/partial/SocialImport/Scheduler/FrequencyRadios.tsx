import React from 'react';
import { useFormikContext } from 'formik';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import { Option } from './type';

/* -------------------------------------------------------------------------- */
/* PROPS                                                                      */
/* -------------------------------------------------------------------------- */
interface Props {
	index: number; // Index of the scheduler entry inside Formik's schedulers array
	name: string; // Formik field name for frequency selection
	options: Option[]; // List of radio options
	/**
	 * Layout direction for radio buttons
	 * - row (default): horizontal layout
	 * - column: vertical layout
	 */
	direction?: 'row' | 'column';
	onChange?: (e: any, index?: number) => void;
}

const FrequencyRadios: React.FC<Props> = ({
	index,
	name,
	options,
	direction = 'row',
	onChange,
}) => {
	// Access Formik values and change handler
	const { values, handleChange } = useFormikContext<any>();

	// Currently selected radio value for this scheduler row
	const currentValue = values.schedulers[index][name];

	const handleRadioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		handleChange(e); // Formik update

		if (onChange) {
			onChange?.(e, index); // Parent callback
		}
	};

	return (
		<ChecksGroup
			className={direction === 'column' ? 'd-flex flex-column gap-2' : 'd-flex gap-4'}>
			{options.map((opt) => (
				<div key={opt.id}>
					{/* Radio input */}
					<Checks
						type='radio'
						id={opt.id}
						label={opt.label}
						value={opt.value}
						name={`schedulers.${index}.${name}`}
						onChange={handleRadioChange}
						checked={currentValue}
						disabled={opt.disabled}
						isInline
						className='w-18px h-18px'
					/>

					{/* Optional helper description */}
					{opt.description && (
						<p className='fs-12px text-gray-600 padding-left-25 mb-2'>
							{opt.description}
						</p>
					)}
				</div>
			))}
		</ChecksGroup>
	);
};

export default FrequencyRadios;
