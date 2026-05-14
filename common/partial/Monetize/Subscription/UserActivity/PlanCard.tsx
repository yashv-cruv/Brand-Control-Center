'use client';

import { ComponentProps } from 'react';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import { EarningsTag, PlanIcon, PriceTag, TimesInfoTag } from '../Components';

interface PlanCardProps extends ComponentProps<'div'> {
	name: string;
	joiningDate: string;
	color: string;
	plan?: {
		price: number;
		cycle: string;
		pricing_model: 'pay_as_you_go' | 'recurring_payment';
	};
	renewedCount: number;
	earnings: number;
	open: boolean;
	setOpen: (open: boolean) => void;
}

export const PlanCard = ({
	name,
	color,
	joiningDate,
	// variant,
	className,
	children,
	plan,
	renewedCount,
	earnings = 0,
	open,
	setOpen,
}: PlanCardProps) => {
	return (
		// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
		<div
			className='border border-radius-10 overflow-hidden'
			role='button'
			onClick={() => setOpen(!open)}>
			<div
				className={`d-flex flex-column gap-3 p-2 ${className} ${
					open ? 'border-bottom' : ''
				}`}>
				<div className='d-flex align-items-center gap-3'>
					{/* Icon */}
					<PlanIcon color={color} />
					<div className='w-100 d-flex align-items-center justify-content-between'>
						{/* Name & Joining Date */}
						<div className='d-flex flex-column align-items-start'>
							<p className='fw-medium m-0 text-gray-900'>{name}</p>
							<span className='fs-10px text-gray-600'>
								Joining Date: {joiningDate}
							</span>
						</div>
						{/* Price Tag & Arrow Icon */}
						<div className='d-flex align-items-center gap-2'>
							<PriceTag price={plan?.price} cycle={plan?.cycle} />
							<Icon
								icon={open ? 'KeyboardArrowUp' : 'KeyboardArrowDown'}
								className='text-gray-600 cursor-pointer'
								size='lg'
							/>
						</div>
					</div>
				</div>
				<div className='d-flex flex-fill align-items-center gap-3'>
					<TimesInfoTag>
						{plan?.pricing_model === 'recurring_payment'
							? 'Times renewed'
							: 'Times used'}
						: {renewedCount}
					</TimesInfoTag>
					<EarningsTag earnings={earnings} />
				</div>
			</div>
			{open && children}
		</div>
	);
};

export const NavButton = () => {
	return (
		<div className='w-100 d-flex align-items-center justify-content-between bg-gray-100'>
			<Button size='sm' isLink className='ps-1'>
				<Icon icon='KeyboardArrowLeft' />
				Prev
			</Button>
			<Button size='sm' isLink className='pe-1'>
				Next
				<Icon icon='KeyboardArrowRight' />
			</Button>
		</div>
	);
};
