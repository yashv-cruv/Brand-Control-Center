import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import { createUseStyles } from 'react-jss';
import classNames from 'classnames';
import { COLORS } from '@styles/colors';
import { DropdownItem } from '@components/bootstrap/Dropdown';

interface VariableItem {
	label: string;
	usageCount: number;
}

interface VariableDropdownProps {
	items: VariableItem[];
	searchQuery: string;
	onSelect: (item: VariableItem) => void;
	onClose?: () => void;
	emptyMessage?: string;
	onCreateVariable: () => void;
}

const useStyles = createUseStyles({
	listWrapper: {
		height: '100%',
		maxHeight: 175,
		overflowY: 'auto',
	},
	itemButton: {
		background: 'transparent',
		color: COLORS.gray600,
		'&:hover': {
			backgroundColor: COLORS.blue200,
			color: COLORS.primary,
		},
	},
	itemButtonActive: {
		backgroundColor: COLORS.blue200,
		color: COLORS.primary,
	},
	iconWrapper: {
		borderRadius: 8,
	},
});

const VariableDropdown: React.FC<VariableDropdownProps> = ({
	items,
	searchQuery,
	onSelect,
	onClose,
	emptyMessage = 'No results found',
	onCreateVariable,
}) => {
	const classes = useStyles();
	const listRef = useRef<HTMLDivElement>(null);

	// Filter based on label
	const filteredItems = useMemo(() => {
		if (!searchQuery) return items;
		return items.filter((item) => item.label.toLowerCase().includes(searchQuery.toLowerCase()));
	}, [items, searchQuery]);

	const [highlightIndex, setHighlightIndex] = useState(0);

	useEffect(() => {
		setHighlightIndex(0);
	}, [filteredItems]);

	const handleKeyDown = useCallback(
		(event: KeyboardEvent) => {
			if (filteredItems.length === 0) return;

			if (event.key === 'ArrowDown') {
				event.preventDefault();
				setHighlightIndex((prev) => (prev + 1) % filteredItems.length);
			}

			if (event.key === 'ArrowUp') {
				event.preventDefault();
				setHighlightIndex((prev) => (prev === 0 ? filteredItems.length - 1 : prev - 1));
			}

			if (event.key === 'Enter') {
				event.preventDefault();
				onSelect(filteredItems[highlightIndex]);
			}

			if (event.key === 'Escape' && onClose) {
				event.preventDefault();
				onClose();
			}
		},
		[filteredItems, highlightIndex, onSelect, onClose],
	);

	useEffect(() => {
		window.addEventListener('keydown', handleKeyDown);
		return () => {
			window.removeEventListener('keydown', handleKeyDown);
		};
	}, [handleKeyDown]);

	useEffect(() => {
		if (listRef.current) {
			const listEl = listRef.current;
			const activeEl = listEl.querySelectorAll<HTMLButtonElement>('button')[highlightIndex];
			if (activeEl) {
				activeEl.scrollIntoView({ block: 'nearest' });
			}
		}
	}, [highlightIndex]);

	return (
		<>
			<div ref={listRef} className={classes.listWrapper}>
				{filteredItems.length > 0 ? (
					filteredItems.map((item, index) => (
						<DropdownItem key={index?.toString()}>
							<Button
								key={item.label}
								className={classNames(
									'd-flex align-items-center w-100 fw-normal border-radius-4px gap-1 cursor-pointer',
									classes.itemButton,
									{ [classes.itemButtonActive]: index === highlightIndex },
								)}
								onClick={() => onSelect(item)}>
								<div className='w-100 d-flex align-items-center gap-1'>
									<div className='d-flex flex-fill align-items-center gap-2 overflow-hidden'>
										<Icon icon='PhotoFilter' className='m-0 flex-shrink-0' />
										<p className='wb-break-all text-overflow-clamp-1 m-0'>
											{item.label}
										</p>
									</div>
									{item.usageCount > 0 && (
										<span className='bg-light-100 text-gray-600 px-2 py-1 rounded-1 fs-11px'>
											{item.usageCount} used
										</span>
									)}
								</div>
							</Button>
						</DropdownItem>
					))
				) : (
					<div className='px-3 py-2 text-gray-400 text-sm'>{emptyMessage}</div>
				)}
			</div>
			<Button
				className={classNames(
					'align-items-center border-0 border-top btn cursor-pointer d-flex fw-normal gap-2 px-4 py-2.5 rounded-0 text-gray-600 text-primary text-start w-100',
				)}
				onClick={onCreateVariable}>
				<span
					className={classNames(
						'd-flex align-items-center justify-content-center w-24px h-24px bg-blue-200 text-primary border-radius-8px',
						classes.iconWrapper,
					)}>
					<Icon icon='Add' size='lg' />
				</span>
				Insert New Variable
			</Button>
		</>
	);
};

export default VariableDropdown;
