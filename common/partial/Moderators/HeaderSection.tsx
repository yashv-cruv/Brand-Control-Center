import React, { useState } from 'react';
import dayjs from 'dayjs';
import { DateRangePicker } from 'react-date-range';
import { INITIAL_END_DATE, INITIAL_START_DATE } from '@common/partial/Moderators/data';
import FilterPost from '@common/partial/Moderators/Filter';
import Button from '@components/bootstrap/Button';
import Dropdown, { DropdownMenu, DropdownToggle } from '@components/bootstrap/Dropdown';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import SearchInput from '@components/forms/SearchInput';
import Icon from '@components/icon/Icon';
import { PaginationConfigM, TDateRangeM, TFilterTabM } from './type';

interface IHeaderSection {
	isLoading?: boolean;
	leftHeader?: boolean;
	searchInputVal: string;
	onChangeSearch: (keyword: string) => void;
	selectedDateRange: TDateRangeM;
	setSelectedDateRange: (arg: TDateRangeM) => void;
	paginationConfig: PaginationConfigM;
	setPaginationConfig: (arg: PaginationConfigM) => void;
	filterTabs: TFilterTabM[];
	onClearDate?: () => void;
}

const HeaderSection = ({
	isLoading,
	leftHeader,
	searchInputVal,
	onChangeSearch,
	selectedDateRange,
	setSelectedDateRange,
	paginationConfig,
	setPaginationConfig,
	filterTabs,
	onClearDate,
}: IHeaderSection) => {
	const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

	const [selectedFilters, setSelectedFilters] = useState<string[]>([]);

	const handleSelect = (ranges: any) => {
		setSelectedDateRange(ranges.selection);
	};

	const handleSelectedFiltersChange = (filters: string[]) => {
		setSelectedFilters(filters);
		// @ts-ignore
		setPaginationConfig((prevConfig: PaginationConfigM) => ({
			...prevConfig,
			filter: filters,
		}));
	};

	const datePicker = (
		<div className='d-inline-block'>
			<DateRangePicker
				onChange={handleSelect}
				moveRangeOnFirstSelection={false}
				months={2}
				// @ts-ignore
				ranges={[selectedDateRange]}
				direction='horizontal'
				maxDate={new Date()}
			/>
			<div className='m-4 d-flex gap-2 justify-content-end'>
				<Button
					type='button'
					color='primary'
					onClick={() => {
						// @ts-ignore
						setPaginationConfig((prevConfig: PaginationConfigM) => ({
							...prevConfig,
							from_date: selectedDateRange.startDate,
							to_date: selectedDateRange.endDate,
						}));
						setIsDatePickerOpen(false);
					}}>
					Save
				</Button>
				<Button
					type='button'
					color='primary'
					isLink
					onClick={() => {
						setSelectedDateRange({
							startDate: null,
							endDate: null,
							key: 'selection',
						});
						if (onClearDate) onClearDate();
					}}>
					Clear
				</Button>
			</div>
		</div>
	);

	return (
		<>
			{leftHeader && <div className='col-auto'>{isLoading && <div>&nbsp;</div>}</div>}
			<div className='col-auto'>
				<div className='row'>
					<div className='col-auto'>
						<SearchInput
							id='search-input'
							onChange={onChangeSearch}
							value={searchInputVal}
							placeholder='Search by keyword'
						/>
					</div>
					<div className='col-auto'>
						<InputGroup className='text-start'>
							<InputGroupText>
								<Icon icon='CalendarToday' className='text-gray-600' size='lg' />
							</InputGroupText>
							<Dropdown isOpen={isDatePickerOpen} setIsOpen={setIsDatePickerOpen}>
								<DropdownToggle hasIcon={false}>
									<Button
										className='bg-gray-100 fw-normal text-start fw-medium text-gray-500'
										isLight
										style={{
											boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.08) inset',
											borderRadius: '0px 12px 12px 0px',
											minWidth: '200px',
										}}
										data-tour='date-range'>
										{selectedDateRange.startDate &&
										selectedDateRange.endDate ? (
											<span className='text-black'>
												{dayjs(selectedDateRange.startDate).format(
													'D MMM, YYYY',
												)}{' '}
												-{' '}
												{dayjs(selectedDateRange.endDate).format(
													'D MMM, YYYY',
												)}
											</span>
										) : (
											<span className='text-gray-500'>Date Range</span>
										)}
									</Button>
								</DropdownToggle>
								<DropdownMenu
									className='position-absolute date-range-wrapper'
									onMouseLeave={() => {
										setSelectedDateRange({
											startDate: paginationConfig.from_date
												? new Date(paginationConfig.from_date)
												: INITIAL_START_DATE,
											endDate: paginationConfig.to_date
												? new Date(paginationConfig.to_date)
												: INITIAL_END_DATE,
											key: 'selection',
										});
										setIsDatePickerOpen(!isDatePickerOpen);
									}}>
									{datePicker}
								</DropdownMenu>
							</Dropdown>
						</InputGroup>
					</div>
					<div className='col-auto'>
						<Button className='border-0 p-0'>
							<Dropdown className='filter-box'>
								<DropdownToggle hasIcon={false}>
									<Button
										color='primary'
										isLight
										className='border-radius-9 padding-left-8 padding-right-8 px-3 d-flex'>
										<Icon icon='FilterAlt' size='lg' /> Filter
									</Button>
								</DropdownToggle>
								<DropdownMenu className='py-2' isAlignmentEnd>
									<FilterPost
										tabs={filterTabs}
										selectedFilters={selectedFilters}
										onSelectedFiltersChange={handleSelectedFiltersChange}
									/>
								</DropdownMenu>
							</Dropdown>
						</Button>
					</div>
				</div>
			</div>
		</>
	);
};

export default HeaderSection;
