import React, { useState, useEffect } from 'react';
import { DateRangePicker } from 'react-date-range';
import dayjs from 'dayjs';
import Dropdown, { DropdownToggle, DropdownMenu } from '@components/bootstrap/Dropdown';
import Button from '@components/bootstrap/Button';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';

// Todo: Change type Date to object
export type DateRange = {
	startDate: Date | undefined;
	endDate: Date | undefined;
	key: string;
};

interface CustomDatePickerProps {
	initialStartDate?: Date;
	initialEndDate?: Date;
	onDateRangeChange: (startDate: Date | undefined, endDate: Date | undefined) => void;
	placeholder?: string;
	clearable?: boolean;
	buttonStyle?: React.CSSProperties;
	maxDate?: Date;
}

const CustomDatePicker: React.FC<CustomDatePickerProps> = ({
	initialStartDate,
	initialEndDate,
	onDateRangeChange,
	placeholder = 'Date Range',
	clearable = true,
	buttonStyle,
	maxDate = new Date(),
}) => {
	const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
	const [selectedDateRange, setSelectedDateRange] = useState<DateRange>({
		startDate: initialStartDate,
		endDate: initialEndDate,
		key: 'selection',
	});

	useEffect(() => {
		// Update component state if props change
		setSelectedDateRange({
			startDate: initialStartDate,
			endDate: initialEndDate,
			key: 'selection',
		});
	}, [initialStartDate, initialEndDate]);

	const handleSelect = (ranges: any) => {
		setSelectedDateRange(ranges.selection);
	};

	const handleSave = () => {
		const { startDate, endDate } = selectedDateRange;
		onDateRangeChange(startDate, endDate);
		setIsDatePickerOpen(false);
	};

	const handleClear = () => {
		setSelectedDateRange({
			startDate: undefined,
			endDate: undefined,
			key: 'selection',
		});
		onDateRangeChange(undefined, undefined);
	};

	const getButtonText = () => {
		if (selectedDateRange.startDate && selectedDateRange.endDate) {
			return (
				<span className='text-black'>
					{dayjs(selectedDateRange.startDate).format('D MMM, YYYY')} -{' '}
					{dayjs(selectedDateRange.endDate).format('D MMM, YYYY')}
				</span>
			);
		}
		return <span className='text-gray-500'>{placeholder}</span>;
	};

	const defaultButtonStyle = {
		boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.08) inset',
		borderRadius: '0px 12px 12px 0px',
		minWidth: '200px',
	};

	return (
		<InputGroup className='text-start'>
			<InputGroupText>
				<Icon icon='CalendarToday' className='text-gray-600' size='lg' />
			</InputGroupText>
			<Dropdown isOpen={isDatePickerOpen} setIsOpen={setIsDatePickerOpen}>
				<DropdownToggle hasIcon={false}>
					<Button
						className='bg-gray-100 fw-normal text-start fw-medium text-gray-500'
						isLight
						style={{ ...defaultButtonStyle, ...buttonStyle }}
						data-tour='date-range'>
						{getButtonText()}
					</Button>
				</DropdownToggle>
				<DropdownMenu
					className='position-absolute date-range-wrapper'
					isCloseAfterLeave={false}>
					<div className='d-inline-block'>
						<DateRangePicker
							onChange={handleSelect}
							moveRangeOnFirstSelection={false}
							months={2}
							ranges={[selectedDateRange]}
							direction='horizontal'
							maxDate={maxDate}
						/>
						<div className='m-4 d-flex gap-2 justify-content-end'>
							<Button type='button' color='primary' onClick={handleSave}>
								Save
							</Button>
							{clearable && (
								<Button type='button' color='primary' isLink onClick={handleClear}>
									Clear
								</Button>
							)}
						</div>
					</div>
				</DropdownMenu>
			</Dropdown>
		</InputGroup>
	);
};

export default CustomDatePicker;
