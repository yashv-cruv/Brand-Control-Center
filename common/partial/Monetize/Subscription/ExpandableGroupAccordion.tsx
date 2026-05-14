/* eslint-disable react/prop-types */
import { useState } from 'react';
import Icon from '@components/icon/Icon';
import { AccordionGroup } from './types';

type ExpandableGroupAccordionProps = {
	group: AccordionGroup;
	onToggleOption: (groupLabel: string, accessName: string) => void;
	onToggleGroup: (groupLabel: string) => void;
	customOptions?: (perm: AccordionGroup['options'][number]) => React.ReactNode;
};

const ExpandableGroupAccordion: React.FC<ExpandableGroupAccordionProps> = ({
	group,
	onToggleOption,
	onToggleGroup,
	customOptions,
}) => {
	const [isExpanded, setIsExpanded] = useState(!group.collapsed);

	const visibleGroups = group.options.filter((p) => p.visible);

	// Early exist for hide aa group
	if (!group.visible || visibleGroups.length === 0) return null;

	const checkedCount = visibleGroups.filter((p) => p.checked).length;
	const allChecked = checkedCount === visibleGroups.length;
	const isIndeterminate = checkedCount > 0 && !allChecked;

	return (
		<div className='border border-gray-600 border-radius-12 overflow-hidden mb-3'>
			{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events */}
			<div
				className='d-flex cursor-pointer px-3 py-3 align-items-center justify-content-between'
				onClick={() => setIsExpanded((prev) => !prev)}
				role='button'
				tabIndex={0}>
				<span className='fw-semibold d-flex align-items-center gap-2'>
					<Icon
						icon={isExpanded ? 'KeyboardArrowDown' : 'KeyboardArrowUp'}
						className='text-gray-600 flex-shrink-0 fs-4'
					/>
					{group.label}
				</span>
				<input
					id={group.label}
					type='checkbox'
					className='form-check-input ms-auto'
					checked={allChecked}
					ref={(el) => {
						if (el) el.indeterminate = isIndeterminate;
					}}
					onChange={(e) => {
						e.stopPropagation();
						onToggleGroup(group.label);
					}}
					onClick={(e) => e.stopPropagation()}
					disabled={group.disabled}
				/>
			</div>

			{isExpanded && (
				<div className='d-flex flex-column gap-3 border-top padding-left-40 py-3 pe-3'>
					{visibleGroups.map((perm) => (
						<>
							<div
								key={perm.value}
								id={perm.value}
								className='d-flex justify-content-between'>
								<label className='fw-medium' htmlFor={perm.value}>
									{perm.label}
								</label>
								<input
									id={perm.value}
									type='checkbox'
									className='form-check-input'
									checked={perm.checked}
									disabled={perm.disabled}
									onChange={() => onToggleOption(group.label, perm.value)}
								/>
							</div>
							{customOptions?.(perm)}
						</>
					))}
				</div>
			)}
		</div>
	);
};

export const ExpandableGroupAccordionSkeleton = () => {
	return Array.from({ length: 3 }).map((_, index) => (
		<div className='border border-gray-600 border-radius-12 mb-3' key={index?.toString()}>
			<div className='d-flex px-3 py-3 align-items-center justify-content-between'>
				<div className='d-flex align-items-center gap-2 flex-grow-1'>
					<div className='skeleton m-0 h-8px w-14px' />
					<div className='skeleton m-0 h-12px w-75' />
				</div>
				<div className='skeleton m-0 h-14px w-14px border-radius-4' />
			</div>

			<div className='d-flex flex-column gap-3 border-top padding-left-40 py-3 pe-3'>
				{Array.from({ length: 2 }).map((x, idx) => (
					<div
						className='d-flex justify-content-between align-items-center'
						key={idx?.toString()}>
						<div className='skeleton m-0 h-10px w-75' />
						<div className='skeleton m-0 h-14px w-14px border-radius-4' />
					</div>
				))}
			</div>
		</div>
	));
};

export default ExpandableGroupAccordion;

/* eslint-enable react/prop-types */
