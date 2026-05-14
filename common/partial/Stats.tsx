import React from 'react';
import type { ComponentProps, ReactNode } from 'react';
import Icon from '@components/icon/Icon';
import { formatNumberCompact } from '@common/function/numberFormatter';

type StatsKeyType =
	| 'Members'
	| 'Posts'
	| 'Comments'
	| 'Reactions'
	| 'Shares'
	| 'Videos'
	| 'Communities'
	| 'Views'
	| 'Groups';

type StatsPropsType = {
	/**
	 * An object where each key is a statistic name and the value can be:
	 * - A number representing the statistic value.
	 * - An object with `value`, `label`, and an optional `icon`.
	 */
	stats: Partial<Record<StatsKeyType, { value: number; icon?: ReactNode } | number>>;
	/**
	 * If value should be displayed before the label.
	 */
	valueFirst?: boolean;
	/**
	 * Optional class name for the value part of the statistic.
	 */
	valueClassName?: string;
	/**
	 *
	 */
	pairClassName?: string;
	/**
	 * Optional class name for the label part of the statistic.
	 */
	labelClassName?: string;
	/**
	 * Optional separator to be used between the stats items. Can be an Icon component or any ReactNode.
	 */
	separator?: ReactNode | string;
	/**
	 * Optional show icon instead of label
	 */
	showIcon?: boolean;
} & ComponentProps<'div'>;

const Icons = (): Partial<Record<StatsKeyType, ReactNode>> => {
	return {
		Views: <Icon icon='PlayIcon' size='md' />,
	};
};

/**
 * Renders a list of statistics.
 * Each statistic can be a simple key-value pair or an object with a value, label, and an optional icon.
 * If an icon is provided, it will be rendered instead of the label.
 */
const Stats: React.FC<StatsPropsType> = ({
	stats,
	valueClassName,
	labelClassName,
	pairClassName,
	valueFirst = false, // Default to false if not provided
	// eslint-disable-next-line react/jsx-no-useless-fragment
	separator = <></>, // Default to non-breaking space if not provided
	showIcon = false,
	className,
	...restProps
}) => {
	const statEntries = Object.entries(stats);
	const icons = Icons();

	return (
		<div className={`d-flex ${className}`} {...restProps}>
			{statEntries.map(([key, value], index) => {
				const isObjectWithValue = typeof value === 'object' && value !== null;
				const val = isObjectWithValue ? value.value : value;
				const label = key;
				const icon = isObjectWithValue ? value.icon : icons[key as StatsKeyType];

				const valueElement = (
					<span className={`fw-bold text-dark ${valueClassName}`}>
						{formatNumberCompact(val)}
					</span>
				);

				const labelElement =
					showIcon && icon ? (
						// eslint-disable-next-line react/jsx-no-useless-fragment
						<>{icon}</>
					) : (
						<span className={`text-gray-600 ${labelClassName}`}>{label}</span>
					);

				return (
					<div key={key} className={`d-flex align-items-center gap-1 ${pairClassName}`}>
						{valueFirst ? (
							<>
								{valueElement}
								{labelElement}
							</>
						) : (
							<>
								{labelElement}
								{valueElement}
							</>
						)}
						{index < statEntries.length - 1 && separator}
					</div>
				);
			})}
		</div>
	);
};

export { Stats };
