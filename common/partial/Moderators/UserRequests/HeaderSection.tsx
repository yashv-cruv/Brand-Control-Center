import React, { ReactNode, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { createUseStyles } from 'react-jss';
import { DateRangePicker } from 'react-date-range';
import Button from '@components/bootstrap/Button';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import SearchInput from '@components/forms/SearchInput';
import Icon from '@components/icon/Icon';
import { TDateRange, TFilterConfig, TUserPaginationConfig } from '../type';
import FilterPanel from '../FilterPanel';
import { debounce } from '../../../../helpers/helpers';

interface IHeaderSection {
	paginationConfig: TUserPaginationConfig;
	setPaginationConfig: (arg: TUserPaginationConfig) => void;
	approveRejectComponent?: ReactNode;
	filterConfig?: TFilterConfig;
	onFilterChange: () => void;
	isDisabled: boolean;
}

const useStyles = createUseStyles({
	dropdownToggleIconUp: {
		rotate: '90deg',
	},
	dropdownToggleIconDown: {
		rotate: '270deg',
	},
	dropdownItem: {
		'& .dropdown-item': {
			borderRadius: '6px',
		},
	},
});

const UserTypeDropdown = ({
	typeId,
	onSelect,
}: {
	typeId: number;
	onSelect: (type: number) => void;
}) => {
	const requestTypes = [
		{ id: 1, label: 'Creator' },
		{ id: 2, label: 'Community Member' },
		{ id: 3, label: 'Group Member' },
	];

	const [isOpen, setIsOpen] = useState(false);
	const { dropdownToggleIconDown, dropdownToggleIconUp, ...classes } = useStyles();
	const filterLabel = requestTypes.find((i) => i.id === typeId)?.label;

	return (
		<Dropdown isOpen={isOpen} setIsOpen={setIsOpen}>
			<DropdownToggle hasIcon={false}>
				<div role='button' className='d-flex align-items-center gap-1'>
					<span className='fw-semibold'>{filterLabel}</span>
					<Button
						className={isOpen ? dropdownToggleIconUp : dropdownToggleIconDown}
						icon='ArrowBackIos'
						color='dark'
						isLink
						onClick={() => setIsOpen(!isOpen)}
					/>
				</div>
			</DropdownToggle>
			<DropdownMenu className='overflow-auto' style={{ maxHeight: 300 }}>
				{requestTypes.map((type) => (
					<DropdownItem
						key={type.id}
						className={classes.dropdownItem}
						onClick={() => {
							if (type.id !== typeId) {
								onSelect(type.id);
								setIsOpen(false);
							}
						}}>
						<span className={type.id === typeId ? 'bg-l10-info text-primary' : ''}>
							{type.label}
						</span>
					</DropdownItem>
				))}
			</DropdownMenu>
		</Dropdown>
	);
};

const searchDebounce = debounce(({ val, paginationConfig, setPaginationConfig }) => {
	setPaginationConfig({ ...paginationConfig, pageNo: 1, queryString: val });
}, 400);

const HeaderSection = ({
	paginationConfig,
	setPaginationConfig,
	approveRejectComponent,
	filterConfig,
	onFilterChange,
	isDisabled,
}: IHeaderSection) => {
	const [searchInputVal, setSearchInputVal] = useState('');
	const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
	const [selectedDateRange, setSelectedDateRange] = useState<TDateRange>({
		startDate: undefined,
		endDate: undefined,
		key: 'selection',
	});

	const handleSelect = (ranges: any) => {
		setSelectedDateRange(ranges.selection);
	};

	const datePicker = (
		<div className='d-inline-block'>
			<DateRangePicker
				onChange={handleSelect}
				moveRangeOnFirstSelection={false}
				months={2}
				ranges={[selectedDateRange]}
				direction='horizontal'
				maxDate={new Date()}
			/>
			<div className='m-4 d-flex gap-2 justify-content-end'>
				<Button
					type='button'
					color='primary'
					onClick={() => {
						const startDate = selectedDateRange.startDate
							? selectedDateRange.startDate
							: undefined;
						const endDate = selectedDateRange.endDate
							? selectedDateRange.endDate
							: undefined;
						setPaginationConfig({
							...paginationConfig,
							startDate,
							endDate,
						});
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
							startDate: undefined,
							endDate: undefined,
							key: 'selection',
						});
					}}>
					Clear
				</Button>
			</div>
		</div>
	);

	useMemo(() => {
		setSearchInputVal(paginationConfig?.queryString || '');
	}, [paginationConfig?.queryString]);

	if (approveRejectComponent) {
		return approveRejectComponent;
	}

	return (
		<>
			{/* REQUEST TYPE DROPDOWN */}
			<UserTypeDropdown
				typeId={paginationConfig.requestType}
				onSelect={(requestType) => {
					onFilterChange();
					setPaginationConfig({
						...paginationConfig,
						pageNo: 1,
						queryString: '',
						requestType,
					});
				}}
			/>

			<div className='d-flex gap-3 align-items-center'>
				{/* SEARCH-BAR */}
				<SearchInput
					id='search-input'
					onChange={(val: string) => {
						searchDebounce({ val, paginationConfig, setPaginationConfig });
						setSearchInputVal(val);
					}}
					value={searchInputVal}
					placeholder='Search by keyword'
					isDisabled={isDisabled}
				/>

				{/* DATE PICKER */}
				<InputGroup className='text-start flex-nowrap'>
					<InputGroupText>
						<Icon icon='CalendarToday' className='text-gray-600' size='lg' />
					</InputGroupText>
					<Dropdown
						isOpen={isDatePickerOpen}
						setIsOpen={(e: boolean) => {
							if (isDisabled) return;
							setIsDatePickerOpen(e);
						}}>
						<DropdownToggle hasIcon={false}>
							<Button
								className={`text-black fw-medium text-start ${
									isDisabled ? 'bg-gray-200' : 'bg-gray-100'
								}`}
								isLight
								style={{
									boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.08) inset',
									borderRadius: '0px 12px 12px 0px',
									minWidth: '210px',
									pointerEvents: isDisabled ? 'none' : 'auto',
								}}
								data-tour='date-range'>
								{paginationConfig?.startDate ? (
									`${dayjs(paginationConfig.startDate).format(
										'D MMM, YYYY',
									)} - ${dayjs(paginationConfig.endDate).format('D MMM, YYYY')}`
								) : (
									<span className='text-gray-500'>Date Range</span>
								)}
							</Button>
						</DropdownToggle>
						<DropdownMenu
							className='position-absolute date-range-wrapper'
							onMouseLeave={() => {
								setSelectedDateRange(
									paginationConfig?.startDate
										? {
												startDate: paginationConfig?.startDate,
												endDate: paginationConfig?.endDate,
												key: 'selection',
										  }
										: {
												startDate: undefined,
												endDate: undefined,
												key: 'selection',
										  },
								);
								setIsDatePickerOpen(!isDatePickerOpen);
							}}>
							{datePicker}
						</DropdownMenu>
					</Dropdown>
				</InputGroup>

				{/* FILTER DROPDOWN */}
				{filterConfig && (
					<Button className='border-0 p-0'>
						<Dropdown className='filter-box'>
							<DropdownToggle hasIcon={false}>
								<Button
									color='primary'
									isLight
									isDisable={isDisabled}
									className='border-radius-9 padding-left-8 padding-right-8 px-3 d-flex'>
									<Icon icon='FilterAlt' size='lg' /> Filter
								</Button>
							</DropdownToggle>
							<DropdownMenu className='py-2' isAlignmentEnd>
								<FilterPanel
									filters={filterConfig}
									appliedFilters={paginationConfig?.filters ?? {}}
									setAppliedFilters={(filters) =>
										setPaginationConfig({
											...paginationConfig,
											pageNo: 1,
											filters: { ...filters },
										})
									}
								/>
							</DropdownMenu>
						</Dropdown>
					</Button>
				)}
			</div>
		</>
	);
};

export default HeaderSection;
