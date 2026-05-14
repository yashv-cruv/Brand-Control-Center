import React, { FC, useState, ChangeEvent } from 'react';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Input from '@components/bootstrap/forms/Input';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import { isReadOnlyField } from '@common/function/permissionUtils';

interface ColorState {
	primary: string;
	secondary: string;
	tertiary: string;
}
interface BrandColoursProps {
	brandColors: ColorState;
	onColorsChange: (update: (prevState: ColorState) => ColorState) => void;
}

export const brandDefaultColor: ColorState = {
	primary: '#0645FF',
	secondary: '#323232',
	tertiary: '#ACACAC',
};

const BrandColours: FC<BrandColoursProps> = ({ brandColors, onColorsChange }) => {
	const [defaultColors] = useState<ColorState>({
		primary: brandColors.primary ?? brandDefaultColor.primary,
		secondary: brandColors.secondary ?? brandDefaultColor.secondary,
		tertiary: brandColors.tertiary ?? brandDefaultColor.tertiary,
	});

	const getDefaultColor = (color: keyof ColorState): string => {
		switch (color) {
			case 'primary':
				return defaultColors.primary;
			case 'secondary':
				return defaultColors.secondary;
			case 'tertiary':
				return defaultColors.tertiary;
			default:
				return '#000000';
		}
	};

	const handleColorChange = (color: keyof ColorState) => (e: ChangeEvent<HTMLInputElement>) => {
		let newColour = e.target.value;

		if (!newColour.startsWith('#')) {
			newColour = `#${newColour}`;
		}

		if (/^#[0-9A-Fa-f]{0,6}$/.test(newColour)) {
			onColorsChange((prevColors) => ({ ...prevColors, [color]: newColour }));
		}
	};

	const handleRestoreColor = (color: keyof ColorState) => () => {
		onColorsChange((prevColors) => ({
			...prevColors,
			[color]: getDefaultColor(color),
		}));
	};

	function getKeyHeader(key: keyof ColorState): string {
		if (key === 'primary') {
			return 'Primary';
		}
		if (key === 'secondary') {
			return 'Secondary';
		}
		return 'Tertiary';
	}

	function getKeyDescription(key: keyof ColorState): string {
		if (key === 'primary') {
			return 'Used for buttons, selected states, and links.';
		}
		if (key === 'secondary') {
			return 'Used for text and contrast for backgrounds.';
		}
		return 'Used for backgrounds and subtle accents.';
	}

	return (
		<>
			{Object.entries(brandColors).map(([key, value]) => (
				<div
					key={key}
					className='row justify-content-between align-items-center border py-3 px-2 mb-3 border-radius-8'>
					<div className='col-6'>
						<p className='fw-semibold text-gray-800 mb-0'>
							{getKeyHeader(key as keyof ColorState)}
						</p>
						<p className='mb-0 text-gray-600 small'>
							{getKeyDescription(key as keyof ColorState)}
						</p>
					</div>
					<div className='col-auto d-flex align-items-center gap-3'>
						<input
							name='colour-picker'
							type='color'
							value={value}
							onChange={handleColorChange(key as keyof ColorState)}
							className='border-0 border-radius-2 h-36px p-0 w-36px'
							disabled={isReadOnlyField('brand_assets')}
						/>
						<InputGroup
							className='h-36px'
							style={{
								maxWidth: '140px',
							}}>
							<InputGroupText id={`${key}Code`}>#</InputGroupText>
							<Input
								id={`${key}Code`}
								placeholder='HEX Code'
								aria-label={`${key}Code`}
								autoComplete={`${key}Code`}
								ariaDescribedby={`${key}Code`}
								onChange={handleColorChange(key as keyof ColorState)}
								value={value.replace('#', '')}
								disabled={isReadOnlyField('brand_assets')}
							/>
						</InputGroup>
						<Button
							type='button'
							onClick={handleRestoreColor(key as keyof ColorState)}
							className='align-items-center d-flex justify-content-center cursor-pointer p-1 border-0 w-24px h-24px bg-gray-100 border-radius-8'>
							<Icon icon='Restore' color='dark' className='fs-4 text-black-50' />
						</Button>
					</div>
				</div>
			))}
		</>
	);
};

export default BrandColours;
