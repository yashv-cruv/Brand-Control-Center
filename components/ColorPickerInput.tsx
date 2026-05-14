import React, { useMemo } from 'react';
import Input, { IInputProps } from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';

interface IColorPickerInput extends IInputProps {
	value: string;
	setValue: (value: string) => void;
}

export const ColorPickerInput: React.FC<IColorPickerInput> = ({
	name,
	value,
	onChange,
	setValue,
	disabled,
	...restProps
}) => {
	const invalidHexCode = useMemo(() => value?.length <= 6 || value === '', [value]);

	return (
		<div className='d-flex align-items-center gap-2'>
			{/* Color preview (clickable) */}
			<label
				htmlFor={`${name}-picker`}
				className='position-relative d-inline-block cursor-pointer'>
				<div
					className='position-relative w-33px h-33px border border-radius-8'
					style={{ backgroundColor: invalidHexCode ? 'white' : value || 'white' }}>
					{invalidHexCode && (
						<div
							className='position-absolute top-50 start-0 w-100 h-2px bg-danger'
							style={{ transform: 'rotate(135deg)' }}
						/>
					)}
				</div>
				<input
					id={`${name}-picker`}
					type='color'
					value={value || '#ffffff'}
					onChange={(e) => setValue(e.target.value)}
					className='position-absolute top-0 start-0 w-100 h-100 opacity-0'
					disabled={disabled}
				/>
			</label>

			{/* Hex input */}
			<InputGroup>
				<InputGroupText className='text-gray-600'>#</InputGroupText>
				<Input
					autoComplete='off'
					value={typeof value === 'string' ? value.replace('#', '') : value}
					maxLength={6}
					onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
						setValue(e.target.value === '' ? '' : `#${e.target.value}`)
					}
					disabled={disabled}
					{...restProps}
				/>
			</InputGroup>
		</div>
	);
};
