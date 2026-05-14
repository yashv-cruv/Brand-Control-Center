'use client';

import React from 'react';
import classNames from 'classnames';
import Card, { CardBody, type ICardProps } from '@components/bootstrap/Card';
import Avatar, { AvatarGroup } from '@components/Avatar';
import AddPostPlaceholder from '@assets/images/add-post-placeholder.png';
import { defaultImg, onImageError } from '@common/function/onImageError';
import { timeAgo } from '@common/function/formatDuration';
import Icon from '@components/icon/Icon';
import { Stats } from '../Stats';
import { Group } from './type';

export interface GroupCardProps extends Omit<ICardProps, 'children'> {
	group?: Group;
}

export const GroupCard: React.FC<GroupCardProps> = ({ group, className, ...props }) => {
	if (!group) return null;

	const members = group?.members?.slice(0, 3) || [];
	const membersCount = group.members.length;

	return (
		<Card
			className={classNames('border-radius-6 position-relative', className)}
			shadow='sm'
			borderSize={1}
			{...props}>
			<CardBody className='d-flex p-3'>
				<div className='d-flex flex-column flex-grow-1 gap-3 justify-content-between'>
					{/* Group Name and Creation Info */}
					<div className='d-flex flex-column gap-2'>
						<h5 className='m-0 fw-bold text-overflow-clamp-1 wb-break-all'>
							{group.name}
						</h5>
						<p className='text-gray-600 fs-12px m-0'>
							<span className='fw-bold'>You</span>{' '}
							<span className='fw-medium'>created ∙ {timeAgo(group?.createdAt)}</span>
						</p>
					</div>

					<div className='d-flex flex-column gap-2'>
						{/* Avatar and User Info */}
						<div
							className={classNames('d-flex align-items-center gap-2', {
								'margin-left-11': membersCount <= 2,
							})}>
							<AvatarGroup>
								{members.map((member, idx) => (
									<Avatar
										key={idx?.toString()}
										src={member?.profileImg || defaultImg('user')}
										onError={(e) => onImageError(e, 'user')}
									/>
								))}
							</AvatarGroup>
							<p className='fs-12px fw-semibold text-gray-600 m-0'>
								{membersCount > 1
									? `You +${Math.max(0, membersCount - 1)} others`
									: 'You'}
							</p>
						</div>

						{/* Group Description */}
						{group?.description && (
							<div>
								<p className='fs-12px text-overflow-clamp-2 wb-break-word fw-medium text-gray-600 m-0'>
									{group.description}
								</p>
							</div>
						)}

						{/* Stats Information */}
						<div className='d-flex gap-2'>
							<Stats
								stats={{
									Posts: group.stats.posts,
									Views: group.stats.views,
								}}
								separator='∙'
								valueFirst
								className='flex-row gap-2'
								labelClassName='fw-medium fs-12px'
								pairClassName='text-gray-600'
							/>
						</div>
					</div>
				</div>

				{/* Add Post Placeholder Image */}
				<div className='d-flex align-items-center justify-content-center'>
					<img src={AddPostPlaceholder} alt='Add post placeholder' className='h-100' />
				</div>
			</CardBody>
			{/* Floating Action Button (Camera Icon) */}
			<div
				className='position-absolute top-50 end-0'
				style={{ transform: 'translate(0, -50%)' }}>
				<div
					className='d-flex align-items-center justify-content-center p-2 bg-white w-48px h-48px'
					style={{
						borderTopLeftRadius: '50%',
						borderBottomLeftRadius: '50%',
						boxShadow: '0 3.6px 7.2px 0 rgba(0, 0, 0, 0.16)',
					}}>
					<div className='w-100 h-100 d-flex align-items-center justify-content-center bg-primary rounded-circle'>
						<Icon icon='CustomVideoCamera' className='text-white' size='3x' />
					</div>
				</div>
			</div>
		</Card>
	);
};
