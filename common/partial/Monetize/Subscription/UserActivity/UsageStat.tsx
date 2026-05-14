'use client';

import React, { ComponentProps } from 'react';

interface UsageStatProps extends ComponentProps<'div'> {
	label: string;
	usedCount: number;
	totalCount: number;
	statSuffix: string;
}

// currentCount/totalCount

export const UsageStat: React.FC<UsageStatProps> = ({
	label,
	usedCount,
	totalCount,
	statSuffix,
	className,
	...restProps
}) => {
	return (
		<div
			className={`d-flex align-items-center justify-content-between gap-2 ${className}`}
			{...restProps}>
			<span className='small fw-medium text-gray-900'>{label}</span>
			<span className='small fw-medium text-gray-600 text-nowrap'>
				{usedCount}/{totalCount} {statSuffix}
			</span>
		</div>
	);
};
