'use client';

import classNames from 'classnames';
import Icon from '@components/icon/Icon';
import { IStatusTag } from '../types';

const StatusTag = ({ status, className, style, size = 'md', ...props }: IStatusTag) => {
	if (status === 'pending' || status === 'failed') return null;

	const statusDetails = {
		rejected: {
			icon: 'Close',
			iconColor: 'danger',
			label: 'Rejected',
			backgroundClass: 'bg-danger-subtle',
		},
		approved: {
			icon: 'CustomCheckCircle',
			iconColor: 'success',
			label: 'Approved',
			backgroundClass: 'bg-success-subtle',
		},
		scheduled: {
			icon: 'Restore',
			iconColor: 'primary',
			label: 'Scheduled',
			backgroundClass: 'bg-blue-200',
		},
	};

	const { icon, iconColor, label, backgroundClass } = statusDetails[status];

	return (
		<div
			className={classNames(
				'd-flex flex-fill align-items-center justify-content-center text-center',
				backgroundClass,
				{ 'h-24px': size === 'md' },
			)}
			style={{ padding: '4px 8px', ...style }}
			{...props}>
			<Icon
				icon={icon}
				color={iconColor as 'danger' | 'success'}
				className='flex-shrink-0 me-1 w-16px h-16px'
			/>
			<p className='fs-10px fw-medium text-gray-900 m-0'>{label}</p>
		</div>
	);
};

export { StatusTag };
