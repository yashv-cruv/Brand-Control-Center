import React from 'react';
import classNames from 'classnames';
import Light from '@assets/images/Light.png';
import Dark from '@assets/images/Dark.png';
import ApplicationTheme from '@assets/images/ApplicationTheme.png';
import Checks from '@components/bootstrap/forms/Checks';
import { isReadOnlyField } from '@common/function/permissionUtils';

interface AppearanceOption {
	id: string;
	value: string;
	imgSrc: string;
	alt: string;
}

interface SdkAppearanceSelectorProps {
	selectedAppearance: string;
	onSelect: (value: string) => void;
}

const options: AppearanceOption[] = [
	{ id: 'sdk_appearance_1', value: 'light', imgSrc: Light, alt: 'Light' },
	{ id: 'sdk_appearance_2', value: 'dark', imgSrc: Dark, alt: 'Dark' },
	{
		id: 'sdk_appearance_3',
		value: 'application_theme',
		imgSrc: ApplicationTheme,
		alt: 'ApplicationTheme',
	},
];

const SdkAppearanceSelector: React.FC<SdkAppearanceSelectorProps> = ({
	selectedAppearance,
	onSelect,
}) => {
	const handleKeyPress = (event: React.KeyboardEvent<HTMLDivElement>, value: string) => {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			onSelect(value);
		}
	};

	return (
		<div className='d-flex gap-4 category'>
			{options.map(({ id, value, imgSrc, alt }) => (
				<div
					key={id}
					className={classNames('category-box p-0 w-auto gap-0', {
						active: selectedAppearance === value,
					})}
					onClick={() => {
						if (!isReadOnlyField('brand_assets')) {
							onSelect(value);
						}
					}}
					onKeyPress={(event) => {
						if (!isReadOnlyField('brand_assets')) {
							handleKeyPress(event, value);
						}
					}}
					role='button'
					tabIndex={0}
					aria-pressed={selectedAppearance === value}
					aria-labelledby={id}>
					<img src={imgSrc} alt={alt} />
					<Checks
						type='radio'
						id={id}
						name='sdk_appearance'
						value={value}
						checked={selectedAppearance === value}
						disabled={isReadOnlyField('brand_assets')}
					/>
				</div>
			))}
		</div>
	);
};

export default SdkAppearanceSelector;
