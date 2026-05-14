'use client';

import { defaultImg, onImageError } from '@common/function/onImageError';
import Avatar from '@components/Avatar';
import React, { ComponentProps } from 'react';

interface UserInfoProps extends ComponentProps<'div'> {
	name: string;
	username: string;
	bio: string;
	avatar: string;
}

export const UserInfo: React.FC<UserInfoProps> = ({
	avatar,
	bio,
	name,
	username,
	className,
	...restProps
}) => {
	return (
		<div className={`d-flex align-items-start ${className}`} {...restProps}>
			<Avatar
				src={avatar}
				size={88}
				placeholder={defaultImg('user')}
				onError={(e) => onImageError(e, 'user')}
				className='user-avatar'
			/>
			<div>
				<p className='font-size-16px fw-medium text-gray-600 m-0'>@{username}</p>
				<p className='font-size-16px fw-semibold text-gray-900 m-0 lh-lg'>{name}</p>
				<p className='fw-medium text-gray-600 m-0'>{bio}</p>
			</div>
		</div>
	);
};
