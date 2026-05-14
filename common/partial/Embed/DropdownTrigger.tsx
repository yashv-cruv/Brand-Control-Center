import React, { ComponentProps, useEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import Avatar from '@components/Avatar';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';

interface DropdownTriggerProps extends ComponentProps<'div'> {
	open: boolean;
	setOpen: (open: boolean) => void;
	label?: string;
	placeholder: string;
	variant: 'Pill' | 'Text';
	disabled?: boolean;
	items?: { label: string; avatar?: string }[];
	viewOnly?: boolean;
	isValid?: boolean; // Input field error state
	hiddenCountSuffix?: string;
	isLoading?: boolean;
	isSpinner?: boolean;
}

const PILL_MIN_WIDTH = 40;

const VisibleItem = ({
	avatar,
	label,
	...restProps
}: { avatar?: string; label: string } & ComponentProps<'div'>) => {
	return (
		<div {...restProps}>
			{avatar && (
				<Avatar
					src={avatar}
					size={18}
					// placeholder={PlaceholderImg}
					// onError={(e) => onImageError(e, 'user')}
					className='me-2'
				/>
			)}
			<span className='text-overflow-clamp-1 wb-break-all'>{label}</span>
		</div>
	);
};

export const DropdownTrigger: React.FC<DropdownTriggerProps> = ({
	open,
	setOpen,
	label,
	placeholder = 'Select',
	variant = 'Pill',
	items = [],
	disabled = false,
	viewOnly = false,
	isValid,
	className,
	hiddenCountSuffix = 'more',
	isLoading = false,
	isSpinner = true,
}) => {
	const hasItems = items.length > 0;

	const containerRef = useRef<HTMLDivElement>(null);
	const [visibleCount, setVisibleCount] = useState(items?.length || 0);

	useEffect(() => {
		const updateVisibleCount = () => {
			const container = containerRef.current;
			if (!container) return;

			const containerWidth = container.offsetWidth;
			const reserveWidth = 70;

			const getItemWidths = () => {
				if (variant === 'Pill') {
					return items.map((item) =>
						Math.max(PILL_MIN_WIDTH, (item?.label?.length || 0) * 8 + 40),
					);
				}
				return items.map(
					(item, idx) => (item?.label?.length || 0) * 8 + (idx > 0 ? 10 : 0),
				);
			};

			const widths = getItemWidths();

			// Using reduce to calculate visible items
			const { count } = widths.reduce(
				(acc, width, index) => {
					if (index === 0) {
						return { usedWidth: width, count: 1 };
					}

					const newWidth = acc.usedWidth + width;
					if (newWidth <= containerWidth - reserveWidth) {
						return { usedWidth: newWidth, count: acc.count + 1 };
					}

					return acc;
				},
				{ usedWidth: 0, count: 0 },
			);

			setVisibleCount(count);
		};

		updateVisibleCount();
		window.addEventListener('resize', updateVisibleCount);
		return () => window.removeEventListener('resize', updateVisibleCount);
	}, [items, variant]);

	const visibleItems = items.slice(0, visibleCount);
	const hiddenCount = items.length - visibleCount;

	return (
		<div className={classNames('input-group h-40px', className)} id='dropdown-trigger'>
			{typeof label === 'string' && (
				<label
					className='input-group-text text-gray-600 fw-medium'
					htmlFor='dropdown-trigger'>
					{label}
				</label>
			)}
			{/* As Input */}
			<div
				className={classNames(
					'form-control',
					'd-flex align-items-center justify-content-between',
					{ 'focus-ring': !viewOnly },
					{ 'cursor-default pe-none': viewOnly },
					{ 'bg-gray-200 pe-none': disabled },
					{ 'is-invalid pe-3': !isValid },
				)}
				role='button'
				tabIndex={0}
				onClick={() => {
					if (disabled || viewOnly) {
						return;
					}
					setOpen(!open);
				}}
				onKeyDown={(e) => {
					if (disabled || viewOnly) {
						return;
					}
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault();
						setOpen(!open);
					}
				}}>
				<div className='w-100 d-flex align-items-center gap-1' ref={containerRef}>
					{!hasItems && <span className='text-gray-500 fw-medium'>{placeholder}</span>}
					{hasItems && (
						// eslint-disable-next-line react/jsx-no-useless-fragment
						<>
							{variant === 'Pill' ? (
								<>
									{visibleItems.map((item, idx) => (
										<VisibleItem
											label={item.label}
											avatar={item.avatar}
											key={idx?.toString()}
											className='d-flex align-items-center text-overflow-clamp-1 wb-break-all border rounded bg-white p-1'
											style={{
												minWidth: idx === 0 ? 0 : PILL_MIN_WIDTH,
												maxWidth: idx === 0 ? '100%' : 200,
											}}
										/>
									))}
								</>
							) : (
								<span className='text-overflow-clamp-1 wb-break-word'>
									{visibleItems.map((item, idx: number) => (
										<>
											{idx > 0 && ', '}
											{item.label}
										</>
									))}
								</span>
							)}
						</>
					)}
				</div>
				<div className='text-end text-nowrap ms-1'>
					{hasItems && hiddenCount > 0 && (
						<span
							className={`text-gray-600 fw-medium me-1 flex-shrink-0 ${
								// 'visible' is redundant – element not rendered if hiddenCount is 0
								hiddenCount > 0 ? 'visible' : 'invisible'
							}`}>
							+{hiddenCount} {hiddenCountSuffix}
						</span>
					)}

					{isLoading && isSpinner && <Spinner isSmall color='info' />}

					{!viewOnly && !isLoading && (
						<Icon
							icon={open ? 'KeyboardArrowUp' : 'KeyboardArrowDown'}
							size='lg'
							className='text-gray-600'
						/>
					)}
				</div>
			</div>
		</div>
	);
};
