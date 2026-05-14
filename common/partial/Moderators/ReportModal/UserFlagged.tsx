import React from 'react';
import dayjs from 'dayjs';
import Avatar from '@components/Avatar';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import { generateShareUrl } from '@common/function/generateShareUrl';
import Link from 'next/link';
import { COLORS } from '@styles/colors';

interface IUser {
	created_at: string;
	name: string;
	nickname: string;
	is_avatar?: string;
	profile_image?: string;
	feedback: any[];
}

interface UserFlaggedProps {
	users: IUser[];
}

const UserFlagged: React.FC<UserFlaggedProps> = ({ users }) => {
	return (
		<div
			className='overflow-scroll'
			style={{
				maxHeight: '220px',
			}}>
			{users.map((item) => (
				<div
					className='px-0 padding-top-16 padding-bottom-16'
					style={{
						borderTop: `1px solid ${COLORS.gray300}`,
					}}>
					<p className='text-gray-600 mb-1 fs-10px'>
						{dayjs(item.created_at).format('MMM D YYYY, hh:mm A') ?? '-'}
					</p>
					<Link
						className='d-flex align-items-center text-decoration-none'
						href={generateShareUrl('profile', item.nickname)}
						target='_blank'>
						<Avatar
							className='flex-shrink-0'
							// @ts-ignore
							src={validateAvatar(item?.is_avatar, item?.profile_image)}
							color='light'
							size={40}
							border={1}
						/>
						<div className='ms-2'>
							<p className='fw-medium text-gray-900 mb-0 fs-12px'>{item.name}</p>
							<p className='fw-normal text-gray-600 mb-0 fs-10px'>@{item.nickname}</p>
						</div>
					</Link>
					{item?.feedback?.map(({ text }) => (
						<p className='text-gray-800 fw-medium mb-0 fs-10px'>{`“${text}”`}</p>
					))}
				</div>
			))}
		</div>
	);
};

export default UserFlagged;
