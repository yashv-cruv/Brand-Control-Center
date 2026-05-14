import React, { FC, useEffect, useState } from 'react';
import Icon from '@components/icon/Icon';
import { IBrandGuidelines } from '@common/partial/OnboardSteps/BrandGuidelines/type';

interface SuggestedBrandProps {
	defaultGuidelines: IBrandGuidelines[];
	onSelectedItems?: (selectedItems: IBrandGuidelines[]) => void;
}

const SuggestedBrand: FC<SuggestedBrandProps> = ({ defaultGuidelines, onSelectedItems }) => {
	const [selectedItems, setSelectedItems] = useState<IBrandGuidelines[]>([]);

	// filter selected guideline
	const handleClick = (itemId: number) => {
		const isSelected = selectedItems.some((selectedItem) => selectedItem.id === itemId);

		if (isSelected) {
			setSelectedItems(selectedItems.filter((selectedItem) => selectedItem.id !== itemId));
		} else {
			const selectedItem = defaultGuidelines?.find((item) => item.id === itemId);
			if (selectedItem) {
				setSelectedItems([...selectedItems, selectedItem]);
			}
		}
	};

	// selected guideline pass on parent component
	useEffect(() => {
		// Invoke the callback with the updated selectedItems whenever it changes
		if (onSelectedItems) {
			onSelectedItems(selectedItems);
		}
	}, [selectedItems, onSelectedItems]);

	return (
		<div className='row'>
			{defaultGuidelines.length > 0 && (
				<div className='col-12 mb-3'>
					<h5 className='fw-normal fw-medium'>Suggestions</h5>
				</div>
			)}
			<div className='col-12'>
				{defaultGuidelines?.map((item) => (
					<div
						key={item.title}
						className={`d-flex align-items-start mb-3 rounded-1 d-flex gap-3 cursor-pointer p-3 ${
							selectedItems.some((selectedItem) => selectedItem.id === item.id)
								? 'bg-gray-100 border'
								: 'bg-gray-100 border border-transparent'
						}`}
						onClick={() => handleClick(item.id)}
						onKeyDown={(e) => {
							if (e.key === 'Enter' || e.key === ' ') {
								handleClick(item.id);
							}
						}}
						role='button'
						tabIndex={0}>
						<div>
							<Icon
								color={
									selectedItems.some(
										(selectedItem) => selectedItem.id === item.id,
									)
										? 'info'
										: 'dark'
								}
								size='2x'
								icon={
									selectedItems.some(
										(selectedItem) => selectedItem.id === item.id,
									)
										? 'CheckCircleOutline'
										: 'AddCircleOutline'
								}
								forceFamily='material'
								className='fs-3'
							/>
						</div>
						<div className='text-break'>
							<p className='fw-medium text-gray-900 mb-1'>{item.title}</p>
							<p className='text-gray-600 mb-0 text-overflow-clamp-2 small'>
								{item.description}
							</p>
						</div>
					</div>
				))}
			</div>
		</div>
	);
};

export default SuggestedBrand;
