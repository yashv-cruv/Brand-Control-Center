'use client';

import React from 'react';
import classNames from 'classnames';
import Card, { CardBody, type ICardProps } from '@components/bootstrap/Card';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Avatar from '@components/Avatar';
import { Stats } from '../Stats';
import { Brand, Community } from './type';

export interface CommunityCardProps extends Omit<ICardProps, 'children'> {
	community?: Community;
	brand?: Brand;
}

export const CommunityCard: React.FC<CommunityCardProps> = ({
	community,
	brand,
	className,
	...props
}) => {
	if (!community) return null;

	return (
		<Card className={classNames('border-radius-6', className)} shadow='sm' {...props}>
			<CardBody className='p-0'>
				<div className='position-relative'>
					{/* Banner Image */}
					<div
						className='border-radius-6 overflow-hidden bg-gray-100'
						style={{ height: '83px' }}>
						{/* eslint-disable-next-line @next/next/no-img-element */}
						{community.banner && (
							<img
								src={getWebpUrlForImage(community.banner)}
								alt='community banner'
								aria-label='community banner'
								className='w-100'
							/>
						)}
					</div>

					{/* Profile Section */}
					<div className='position-absolute top-50 p-3'>
						<div>
							{/* Avatar */}
							<Avatar
								className='border border-2 border-white'
								src={getWebpUrlForImage(community.dp) || defaultImg('community')}
								onError={(e) => onImageError(e, 'community')}
								size={88}
							/>
						</div>

						<div className='d-flex flex-column gap-2'>
							{/* Community Name and Brand */}
							<div className='d-flex flex-grow-1 align-items-center gap-2 justify-content-between'>
								<h5 className='m-0 fw-bold text-overflow-clamp-1 wb-break-all'>
									{community.name}
								</h5>

								{brand && (
									<div className='d-flex align-items-center p-1 rounded gap-1 bg-light-100'>
										<Avatar
											src={getWebpUrlForImage(brand.dp) || defaultImg('user')}
											onError={(e) => onImageError(e, 'user')}
											size={20}
										/>
										<span className='text-overflow-clamp-1 fs-12px'>
											{brand.name}
										</span>
									</div>
								)}
							</div>

							{/* Community Description */}
							<p className='text-overflow-clamp-2 fw-semibold wb-break-word m-0'>
								{community.description}
							</p>

							{/* Stats Component */}
							<Stats
								stats={{
									Members: community.stats.members,
									Groups: community.stats.groups,
									Posts: community.stats.posts,
								}}
								valueFirst
								className='flex-row gap-2'
								labelClassName='fw-medium fs-12px'
							/>
						</div>
					</div>
				</div>
			</CardBody>
		</Card>
	);
};
