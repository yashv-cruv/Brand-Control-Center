import Icon from '@components/icon/Icon';
import DiamondIcon from '@components/icon/Diamond';
import { ComponentProps } from 'react';

type PriceTagProps = {
	price?: number;
	cycle?: string;
} & ComponentProps<'div'>;

type PayAsYouGoTagProps = ComponentProps<'span'>;

type TimesInfoTagProps = ComponentProps<'span'>;

type EarningsTagProps = { earnings: number } & ComponentProps<'span'>;

type PlandIconProps = { color: string } & ComponentProps<'div'>;

type GroupPillProps = ComponentProps<'span'>;

type PlanNameWithIconTagProps = {
	name: string;
	color: string;
} & ComponentProps<'div'>;

type CountPillProps = ComponentProps<'span'>;

export const formatCycle = (cycle: string) => {
	switch (cycle?.toLowerCase()) {
		case 'monthly':
			return 'mo';
		case 'yearly':
			return 'yr';
		case 'weekly':
			return 'wk';
		default:
			return cycle;
	}
};

export const PriceTag = ({ price, cycle, className, ...restProps }: PriceTagProps) => {
	return (
		<div
			className={`d-flex align-items-center bg-rico-200 text-rico-900 gap-1 padding-top-2 padding-bottom-2 padding-left-4 padding-right-4 border-radius-8 text-nowrap ${className}`}
			{...restProps}>
			<Icon icon='MonetizationOn' />
			<span className='fs-10px fw-medium'>
				${price}/{formatCycle(cycle || 'mo')}
			</span>
		</div>
	);
};

export const PayAsYouGoTag = ({ className, ...restProps }: PayAsYouGoTagProps) => {
	return (
		<span
			className={`bg-blue-200 text-blue-800 fs-10px fw-medium padding-top-2 padding-bottom-2 padding-left-4 padding-right-4 border-radius-8 text-nowrap ${className}`}
			{...restProps}>
			Pay as you go
		</span>
	);
};

export const TimesInfoTag = ({ children, className, ...restProps }: TimesInfoTagProps) => {
	return (
		<span
			className={`bg-blue-200 text-blue-800 fs-10px fw-medium padding-top-2 padding-bottom-2 padding-left-4 padding-right-4 border-radius-8  ${className}`}
			{...restProps}>
			{children}
		</span>
	);
};

export const EarningsTag = ({ earnings, className, ...restProps }: EarningsTagProps) => {
	return (
		<span
			className={`fs-10px fw-medium padding-top-2 padding-bottom-2 padding-left-4 padding-right-4 bg-rico-200 text-rico-900 border-radius-8 ${className}`}
			{...restProps}>
			Earnings: ${earnings}
		</span>
	);
};

export const PlanIcon = ({ color, className, ...restProps }: PlandIconProps) => {
	return (
		<div
			className={`w-32px h-32px d-flex align-items-center justify-content-center border-radius-8 flex-shrink-0 ${className}`}
			style={{ backgroundColor: color ? `${color}1A` : 'rgba(0,0,0,0.05)' }}
			{...restProps}>
			<DiamondIcon color={color} />
		</div>
	);
};

export const GroupPill = ({ children, className, ...restProps }: GroupPillProps) => {
	return (
		<span
			className={`bg-light-100 text-gray-700 padding-top-4 padding-bottom-4 padding-left-12 padding-right-12 border-radius-8 text-nowrap ${className}`}
			{...restProps}>
			{children}
		</span>
	);
};

export const PlanNameWithIconTag = ({
	name,
	color,
	className,
	style,
	...restProps
}: PlanNameWithIconTagProps) => {
	return (
		<div
			className={`d-flex align-items-center gap-1 padding-top-2 padding-bottom-2 padding-left-4 padding-right-4 border-radius-8 text-nowrap ${className}`}
			style={{
				backgroundColor: color ? `${color}1A` : 'rgba(0,0,0,0.05)',
				...style,
			}}
			{...restProps}>
			<div>
				<DiamondIcon width={12} height={12} color={color} />
			</div>
			<span className='fs-10px fw-medium'>{name}</span>
		</div>
	);
};

export const CountPill = ({ children, className, ...restProps }: CountPillProps) => {
	return (
		<span
			className={`fs-10px bg-neutral-100 text-neutral-600 padding-top-2 padding-bottom-2 padding-left-4 padding-right-4 border-radius-4 text-nowrap ${className}`}
			{...restProps}>
			{children}
		</span>
	);
};
