import React, { useMemo, useState } from 'react';
import classNames from 'classnames';
import { HoverSelectedListItem } from './type';

/* ------------------------------------------------------------------ */
/* PROPS                                                              */
/* ------------------------------------------------------------------ */
interface HoverSelectedListProps {
	items: HoverSelectedListItem[]; // List of selected items to display
	label: string; // Label used in summary text (e.g. "communities", "groups")
	isDropdownOpen?: boolean; // Whether the parent dropdown is currently open
	className?: string; // Optional custom class for the wrapper
	isOpenPosition: 'top' | 'bottom'; // Position where the hover list should open
}

/**
 * HoverSelectedList Component
 */
const HoverSelectedList: React.FC<HoverSelectedListProps> = ({
	items,
	label,
	isDropdownOpen = false,
	className,
	isOpenPosition = 'bottom',
}) => {
	// Controls visibility of the hover list
	const [showList, setShowList] = useState(false);

	// Remove duplicate names
	const uniqueItems = useMemo(() => {
		const map = new Map();
		items.forEach((item) => {
			if (!map.has(item.name)) {
				map.set(item.name, item);
			}
		});
		return Array.from(map.values());
	}, [items]);

	// Do not render anything if there are no selected items
	if (!items.length) return null;

	return (
		<div
			className={classNames('position-relative mt-2', className)}
			onMouseEnter={() => setShowList(true)}
			onMouseLeave={() => setShowList(false)}>
			{/* Summary text (e.g. "3 items selected") */}
			<div className='text-primary cursor-pointer'>
				{uniqueItems.length} {label} selected
			</div>

			{/* Hover list shown only when:
				 - User is hovering
				 - Parent dropdown is not open
			*/}
			{showList && !isDropdownOpen && (
				<div
					className={classNames(
						'position-absolute bg-white shadow-lg border rounded p-2 mt-1 z-3 w-100',
						{
							'bottom-100': isOpenPosition === 'top',
						},
					)}>
					<ul className='list-unstyled mb-0 d-flex flex-wrap gap-1'>
						{uniqueItems.map((item) => (
							<li
								key={item.id}
								className='fs-12px text-gray-700 border py-1 px-2 rounded bg-light-100'>
								{item.name}
							</li>
						))}
					</ul>
				</div>
			)}
		</div>
	);
};

export default HoverSelectedList;
