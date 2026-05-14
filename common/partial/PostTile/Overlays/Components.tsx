'use client';

import React from 'react';
import Checks from '@components/bootstrap/forms/Checks';
import { ICheckbox, IViewButton } from './types';
import { formatDuration } from '@common/function/formatDuration';
import Icon from '@components/icon/Icon';
import Tooltips from '@components/bootstrap/Tooltips';
import classNames from 'classnames';
import Button from '@components/bootstrap/Button';

const Checkbox = ({ showCheckbox = true, disabled, ...props }: ICheckbox) => {
	if (!showCheckbox) return null;

	return (
		<Checks
			type='checkbox'
			className={`w-16px h-16px m-0 min-h-auto ${
				disabled ? 'cursor-default' : 'cursor-pointer'
			}`}
			disabled={disabled}
			{...props}
		/>
	);
};

const DurationTag = ({ duration }: { duration: number }) => {
	if (duration === 0) return null;

	return (
		<div className='bg-gray-800 rounded-1 px-2'>
			<span className='fs-10px fw-medium text-white'>{formatDuration(duration ?? 0)}</span>
		</div>
	);
};

const FailedTag = ({ tooltip, size = 'md' }: { tooltip: string; size?: 'sm' | 'md' }) => {
	const sizeVariants = {
		sm: 'w-16px h-16px',
		md: 'w-20px h-20px',
	};

	if (!tooltip) {
		return <Icon icon='InfoOutline' color='danger' className={sizeVariants[size]} />;
	}

	return (
		<Tooltips title={tooltip} className='mb-3'>
			<Icon icon='InfoOutline' color='danger' className={sizeVariants[size]} />
		</Tooltips>
	);
};

const RestoredTag = ({ size = 'md' }: { size?: 'sm' | 'md' }) => {
	return (
		<Tooltips title='Restored Video' className='mb-3'>
			<span
				className={classNames(
					'bg-cerise-200 text-cerise-900 rounded justify-content-center d-flex align-items-center',
					{
						'w-16px h-16px': size === 'sm',
						'w-20px h-20px': size === 'md',
					},
				)}>
				<Icon
					icon='Autorenew'
					className={classNames({
						'w-12px h-12px': size === 'sm',
						'w-16px h-16px': size === 'md',
					})}
				/>
			</span>
		</Tooltips>
	);
};

const ViewButton = ({ className, ...props }: IViewButton) => {
	return (
		<Button
			className={classNames('fs-12px', className)}
			color='primary'
			isLight
			icon='RemoveRedEye'
			rounded={1}
			{...props}>
			View
		</Button>
	);
};

export { Checkbox, DurationTag, FailedTag, RestoredTag, ViewButton };
