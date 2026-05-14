import Avatar from '@components/Avatar';
import Button from '@components/bootstrap/Button';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import classNames from 'classnames';
import React, { FC } from 'react';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Tooltips from '@components/bootstrap/Tooltips';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import Icon from '@components/icon/Icon';
import SvgCustomSort from '@components/icon/svg-icons/CustomSort';
import { TPaginationConfig } from '@type/common/pagination-config-type';
import { PlanNameWithIconTag, PriceTag, PayAsYouGoTag } from './Components';
import BillingTypeComponent from './BillingTypeComponent';
import PlanInUseComponent from './PlanInUseComponent';

interface Subscriber {
	id: string;
	name: string;
	avatar: string;
	handle: string;
	status: 'active' | 'inactive';
	earnings: number;
	joinedDate: string;
	plan: {
		price: number | null;
		cycle: string | null; // e.g., 'month', 'year', 'week'
		name: string;
		status: 'active' | 'inactive';
		color: string;
		pricing_model: 'pay_as_you_go' | 'recurring_payment';
	}[]; // Assuming plan is an array of objects

	dp: string; // Assuming dp is the display picture URL
}

interface ISubscribersTableProps {
	subscribersData: Subscriber[];
	paginationConfig: TPaginationConfig;
	setPaginationConfig: (arg: TPaginationConfig) => void;
	isSpecificPlan?: boolean; // Flag to indicate if viewing specific plan's subscribers
}

const SubscribersTable: FC<ISubscribersTableProps> = ({
	subscribersData,
	paginationConfig,
	setPaginationConfig,
	isSpecificPlan = false,
}) => {
	// Format date as "24th Feb, 2025"
	const formatDate = (dateString: string): string => {
		if (!dateString) return 'N/A';

		try {
			const date = new Date(dateString);

			// Check if date is valid
			if (Number.isNaN(date.getTime())) return 'Invalid Date';

			const day = date.getDate();
			const month = date.toLocaleDateString('en-US', { month: 'short' });
			const year = date.getFullYear();

			// Add ordinal suffix to day
			const getOrdinal = (num: number): string => {
				const suffixes = ['th', 'st', 'nd', 'rd'];
				const value = num % 100;
				return suffixes[(value - 20) % 10] || suffixes[value] || suffixes[0];
			};

			return `${day}${getOrdinal(day)} ${month}, ${year}`;
		} catch (error) {
			return 'Invalid Date';
		}
	};
	const columns = [
		{
			tooltipText: '',
			key: 'name',
			label: 'Users',
			isSort: false,
			style: { width: '25%' },
			hideOnSpecificPlan: false,
		},
		{
			tooltipText: '',
			key: 'billing_type',
			label: 'Billing Type',
			isSort: false,
			style: { width: '20%' },
			hideOnSpecificPlan: true,
		},
		{
			tooltipText: 'Total earnings from this subscriber',
			key: 'earnings',
			label: 'Earnings',
			isSort: true,
			style: { width: '15%' },
			hideOnSpecificPlan: false,
		},
		{
			tooltipText: '',
			key: 'last_paid_date',
			label: 'Last Paid/Renewed',
			isSort: false,
			style: { width: '15%' },
			hideOnSpecificPlan: false,
		},
		{
			tooltipText: '',
			key: 'plan_name',
			label: 'Plan In Use',
			isSort: false,
			style: { width: '15%' },
			hideOnSpecificPlan: true,
		},
		{
			tooltipText: '',
			key: 'action',
			label: '',
			action: true,
			style: { width: '10%' },
			hideOnSpecificPlan: false,
		},
	];

	// Filter columns based on whether we're viewing a specific plan
	const filteredColumns = columns.filter((col) => !isSpecificPlan || !col.hideOnSpecificPlan);

	const handleSortRequest = (key: string) => {
		if (!key || key === 'action') return;

		let direction: 'asc' | 'desc' | null = 'asc';

		if (paginationConfig.sortBy === key) {
			if (paginationConfig.sortDir === 'asc') {
				direction = 'desc';
			} else {
				direction = null; // Reset sorting
			}
		}

		setPaginationConfig({
			...paginationConfig,
			sortBy: direction ? (key as any) : null,
			sortDir: direction,
			pageNo: 1, // Reset to first page when sorting
		});
	};

	// Function to render cell content based on column key
	const renderCellContent = (item: Subscriber, columnKey: string) => {
		switch (columnKey) {
			case 'name':
				return (
					<div className='align-items-center text- d-flex gap-2'>
						<Avatar
							src={getWebpUrlForImage(item.dp) ?? defaultImg('user')}
							size={32}
							placeholder={defaultImg('user')}
							onError={(e) => onImageError(e, 'user')}
						/>
						<div className='d-flex flex-column'>
							<div className='d-flex align-items-center'>
								<span className='text-gray-900 fw-medium me-1 text-overflow-clamp-1'>
									@{item.handle}
								</span>
								<Icon
									icon='CustomCheckCircle'
									className='flex-shrink-0'
									color='info'
									size='md'
								/>
							</div>
							<small className='text-gray-600 text-overflow-clamp-1'>
								{item.name}
							</small>
						</div>
					</div>
				);

			case 'billing_type':
				return (
					<div className='d-flex align-items-center gap-1 flex-wrap'>
						{item.plan
							.slice(0, 3)
							.map((plan) =>
								plan.pricing_model === 'pay_as_you_go' ? (
									<PayAsYouGoTag key={`${item.id}-billing-${plan.name}`} />
								) : (
									<PriceTag
										key={`${item.id}-billing-${plan.name}`}
										price={plan.price ?? 0}
										cycle={plan.cycle ?? 'month'}
									/>
								),
							)}
						{item.plan.length > 3 && (
							<BillingTypeComponent
								remainingPlans={item.plan.slice(3).map((plan) => ({
									price: plan.price ?? 0,
									cycle: plan.cycle ?? 'month',
									name: plan.name,
									pricing_model: plan.pricing_model,
								}))}
								remainingCount={item.plan.length - 3}
							/>
						)}
					</div>
				);

			case 'earnings':
				return <span className='text-gray-900'>${item.earnings.toFixed(2)}</span>;

			case 'last_paid_date':
				return <span className='text-gray-900'>{formatDate(item.joinedDate)}</span>;

			case 'plan_name':
				return (
					<div className='d-flex align-items-center gap-1 flex-wrap'>
						{item.plan.slice(0, 3).map((plan) => (
							<PlanNameWithIconTag
								key={`${item.id}-plan-${plan.name}`}
								name={plan.name}
								color={plan.color}
							/>
						))}
						{item.plan.length > 3 && (
							<PlanInUseComponent
								remainingPlans={item.plan.slice(3).map((plan) => ({
									name: plan.name,
									color: plan.color,
								}))}
								remainingCount={item.plan.length - 3}
							/>
						)}
					</div>
				);

			case 'action':
				return (
					<Dropdown>
						<DropdownToggle hasIcon={false}>
							<Button icon='MoreHoriz' color='dark' isLight rounded={1} />
						</DropdownToggle>
						<DropdownMenu isAlignmentEnd>
							<DropdownItem>
								<Button isLight onClick={() => {}}>
									View User activity
								</Button>
							</DropdownItem>
							<DropdownItem>
								<Button isLight onClick={() => {}}>
									Remove Subscriber
								</Button>
							</DropdownItem>
						</DropdownMenu>
					</Dropdown>
				);

			default:
				return null;
		}
	};

	const getSortDirection = (key: string): 'asc' | 'desc' | null => {
		return paginationConfig.sortBy === key ? paginationConfig.sortDir : null;
	};

	return (
		<div className='h-100'>
			{/* Table */}
			<div className='border border-radius-12'>
				<table className='table table-custom'>
					<thead>
						<tr>
							{filteredColumns.map((column) => (
								<th
									key={column.key}
									style={{
										...column.style,
										minWidth: '8px',
										backgroundColor: '#DAF2EE',
									}}
									aria-label={column.action ? 'action-col' : `${column.key}-col`}
									className={classNames('p-3 text-gray-800', {
										'cursor-pointer': column.isSort,
									})}
									scope='col'
									onClick={() => column.isSort && handleSortRequest(column.key)}>
									<div className='d-flex gap-1 align-items-center fw-semibold'>
										{column.tooltipText ? (
											<Tooltips
												title={column.tooltipText}
												placement='top'
												className='mb-3'>
												{column.label}
											</Tooltips>
										) : (
											column.label
										)}
										{column.isSort && (
											// eslint-disable-next-line react/jsx-no-useless-fragment
											<>
												{getSortDirection(column.key) ? (
													<SvgCustomSort
														sortDir={getSortDirection(column.key) ?? ''}
													/>
												) : (
													<SvgCustomSort />
												)}
											</>
										)}
									</div>
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{subscribersData.map((item) => (
							<tr key={item.id} className='cursor-pointer'>
								{filteredColumns.map((column) => (
									<td
										key={`${item.id}-${column.key}`}
										aria-label={
											column.action ? 'action-col' : `${column.key}-col`
										}>
										{renderCellContent(item, column.key)}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
};

export default SubscribersTable;
