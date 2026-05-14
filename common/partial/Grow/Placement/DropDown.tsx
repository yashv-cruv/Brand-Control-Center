import React, { useState, useEffect, useRef } from 'react';
import { createUseStyles } from 'react-jss';
import Button from '@components/bootstrap/Button';
import Input from '@components/bootstrap/forms/Input';
import Icon from '@components/icon/Icon';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import classNames from 'classnames';
import { COLORS } from '@styles/colors';
import { hasPermission } from '@common/function/permissionUtils';

export type Option = {
	id: string;
	label: string;
	sections?: number;
};

interface DropdownProps {
	options: Option[];
	withSearch?: boolean;
	withCheckbox?: boolean;
	// createNewLabel?: string;
	placeholderLabel?: string;
	onSelect: (option: Option | Option[]) => void;
	// onCreateNew: () => void;
	defaultValue?: string[];
	error: boolean;
	className?: string;
}

const useStyles = createUseStyles({
	subDropdownItem: {
		'&:hover': {
			backgroundColor: COLORS.blue200,
		},
	},
});

export const Dropdown: React.FC<DropdownProps> = ({
	options,
	withSearch = false,
	withCheckbox = false,
	// createNewLabel = 'Create a New',
	placeholderLabel = 'Select Option',
	defaultValue,
	onSelect,
	// onCreateNew,
	error,
	className,
}) => {
	const classes = useStyles();
	const [search, setSearch] = useState('');
	const [isOpen, setIsOpen] = useState(false);
	const [selected, setSelected] = useState<Option | null>(null);
	const [checkedItems, setCheckedItems] = useState<string[]>([]);

	const dropdownRef = useRef<HTMLDivElement>(null);

	const filteredOptions = options.filter((opt) =>
		opt?.label?.toLowerCase().includes(search.toLowerCase()),
	);

	// Initialize state from defaultValue once
	useEffect(() => {
		if (!defaultValue) return;

		if (withCheckbox) {
			setCheckedItems(defaultValue);
			// onSelect(options.filter((o) => defaultValue.includes(o.id)));
		} else {
			const match = options.find((o) => o.id === defaultValue[0]);
			if (match) {
				setSelected(match);
				onSelect(match);
			}
		}
		// run only once (on mount)
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [defaultValue]);

	const handleSelect = (option: Option) => {
		if (withCheckbox) {
			// Toggle selection
			setCheckedItems((prev) => {
				const isSelected = prev.includes(option.id);
				const newSelection = isSelected
					? prev.filter((id) => id !== option.id)
					: [...prev, option.id];

				onSelect(options.filter((o) => newSelection.includes(o.id))); // return selected list
				return newSelection;
			});
		} else {
			setSelected(option);
			onSelect(option);
			setIsOpen(false);
		}
	};

	// ✅ Select All toggle
	const handleSelectAll = () => {
		if (checkedItems.length === options.length) {
			setCheckedItems([]);
			onSelect([]);
		} else {
			const allIds = options.map((o) => o.id);
			setCheckedItems(allIds);
			onSelect(options);
		}
	};

	// helper function inside component
	// helper function inside component
	const getDropdownLabel = (): string => {
		if (withCheckbox) {
			if (checkedItems.length === 0) {
				return placeholderLabel;
			}
			if (checkedItems.length === 1) {
				const first = options.find((o) => o.id === checkedItems[0]);
				return first?.label || placeholderLabel;
			}
			const first = options.find((o) => o.id === checkedItems[0]);
			return `${first?.label || ''} +${checkedItems.length - 1} more`;
		}

		if (selected) {
			return selected.label;
		}

		return placeholderLabel;
	};

	// Close on outside click
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
				setIsOpen(false);
			}
		};

		if (isOpen) {
			document.addEventListener('mousedown', handleClickOutside);
		} else {
			document.removeEventListener('mousedown', handleClickOutside);
		}

		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, [isOpen]);

	return (
		<>
			<div ref={dropdownRef} className={classNames('position-relative', className)}>
				{/* Selected Field */}
				<Button
					isDisable={!hasPermission('onsite', ['edit', 'create'], true)}
					onClick={() => setIsOpen(!isOpen)}
					className={classNames(
						'align-items-center border d-flex justify-content-between text-start overflow-hidden bg-gray-100 w-100',
						{
							'border-danger': error,
						},
					)}>
					<span
						className={classNames('fw-normal', {
							'text-gray-900': withCheckbox
								? checkedItems.length > 0
								: Boolean(selected),
							'text-gray-500': withCheckbox ? checkedItems.length === 0 : !selected,
						})}>
						{getDropdownLabel()}
					</span>
					<Icon
						icon={isOpen ? 'KeyboardArrowUp' : 'KeyboardArrowDown'}
						size='2x'
						className='fs-3 text-gray-600'
					/>
				</Button>

				{/* Dropdown */}
				{isOpen && (
					<div className='position-absolute w-100 bg-white rounded-1 border mt-2 z-1 shadow overflow-hidden'>
						{/* Search */}
						{withSearch && (
							<div className='position-sticky px-3 pt-3'>
								<FormGroup className='mb-2'>
									<InputGroup>
										<InputGroupText id='addon1'>
											<Icon
												icon='Search'
												size='lg'
												className='text-body-tertiary fs-4'
											/>
										</InputGroupText>
										<Input
											type='search'
											placeholder='Search style'
											value={search}
											onChange={(e: any) => setSearch(e.target.value)}
										/>
									</InputGroup>
								</FormGroup>
							</div>
						)}

						{/* Options */}
						<div className='p-3 overflow-y-auto' style={{ height: 150 }}>
							{/* Select All Option (Only if withCheckbox) */}
							{withCheckbox && (
								<Button
									onClick={handleSelectAll}
									className='border-0 align-items-center cursor-pointer d-flex justify-content-between rounded-lg w-100 px-2 py-2 rounded-1 my-1'>
									<div className='d-flex align-items-center gap-2'>
										<input
											type='checkbox'
											checked={checkedItems.length === options.length}
											readOnly
										/>
										<span className='text-gray-900 fw-normal'>Select All</span>
									</div>
								</Button>
							)}
							{filteredOptions.map((opt) => (
								<Button
									key={opt.id}
									onClick={() => handleSelect(opt)}
									className={classNames(
										'border-0 align-items-center cursor-pointer d-flex justify-content-between rounded-lg w-100 px-2 py-2 rounded-1 my-1',
										selected?.id === opt.id ? 'bg-light' : '',
										classes.subDropdownItem,
									)}>
									<div className='d-flex align-items-center gap-2'>
										{withCheckbox && (
											<input
												type='checkbox'
												checked={checkedItems.includes(opt.id)}
												readOnly
											/>
										)}
										<span className='text-gray-900 fw-normal'>{opt.label}</span>
									</div>
									{opt.sections !== undefined && (
										<span className='bg-light-100 text-gray-900 fw-normal rounded-2 px-2'>
											{opt.sections} section{opt.sections !== 1 ? 's' : ''}
										</span>
									)}
								</Button>
							))}
						</div>

						{/* Create New Option */}
						{/* <Button
							onClick={onCreateNew}
							className='d-flex align-items-center w-100 text-center border-top rounded-0 text-gray-900 fw-normal gap-2 py-3'>
							<span
								className='p-2 bg-light rounded-1'
								style={{ background: '#EDF0FF' }}>
								<Icon icon='add' size='2x' color='primary' className='fs-20px' />
							</span>
							{createNewLabel}
						</Button> */}
					</div>
				)}
			</div>
			{error && <p className='small text-danger mt-2'>Required Field</p>}
		</>
	);
};
