import React from 'react';
import dayjs from 'dayjs';
import classNames from 'classnames';
import Icon from '@components/icon/Icon';
import Avatar from '@components/Avatar';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { defaultImg, onImageError } from '@common/function/onImageError';
import { getSourceIconAndText } from '@common/partial/DataLogs/getSource';
import { type TaskLog } from '.';
import { HeaderWrapper } from './AccordionHeaderWrapper';

type Props = {
	section: TaskLog;
	status: string;
	isOpen: boolean;
	onToggle: () => void;
	onRetry: () => void;
};

export const SocialImportHeader = ({ section, status, isOpen, onToggle, onRetry }: Props) => {
	const leftContent = (
		<div className='d-flex text-start gap-3'>
			<Avatar
				src={getWebpUrlForImage(section.source_brand.logo) || defaultImg('community')}
				size={40}
				placeholder={defaultImg('community')}
				onError={(e) => onImageError(e, 'user')}
				className='z-1'
			/>
			<div className='text-start'>
				<h6 className='fw-semibold'>
					{section.source_brand.name}{' '}
					<span className='small text-gray-600 fw-light'>
						{dayjs(section.created_at).format('MMM DD, YYYY, hh:mm A')}
					</span>
				</h6>
				<p className='text-gray-600 fw-light mb-0'>
					{section.source_brand?.nickname ? `@${section.source_brand.nickname}` : ''}
				</p>
			</div>
		</div>
	);

	return (
		<HeaderWrapper
			item={section}
			leftContent={leftContent}
			status={status}
			videosCount={section.total_count}
			isFailed={section.status === 'failed'}
			isViewed={section.is_viewed}
			isOpen={isOpen}
			onToggle={onToggle}
			onRetry={onRetry}
			socialAccountsCount={section.social_count}
			label='Social Import'
		/>
	);
};

export const UploadHeader = ({ section, status, isOpen, onToggle, onRetry }: Props) => {
	const leftContent = (
		<div className='d-flex text-start align-items-start gap-3'>
			<div className='position-relative flex-shrink-0'>
				<img
					src={getWebpUrlForImage(section.thumbnail) || defaultImg('communityBanner')}
					alt='community-banner'
					onError={(e) => onImageError(e, 'communityBanner')}
					style={{
						width: '52px',
						height: '70px',
						objectFit: 'cover',
						borderRadius: '4px',
					}}
				/>
				{section.source && (
					<div
						className={classNames(
							'position-absolute bottom-0 end-0 text-gray-500 m-1',
						)}>
						<Icon icon={getSourceIconAndText(section.source).icon} size='2x' />
					</div>
				)}
			</div>
			<div className='text-start'>
				<h6 className='fw-semibold'>
					<span className='small text-gray-600 fw-light'>
						{dayjs(section.created_at).format('MMM DD, YYYY, hh:mm A')}
					</span>
				</h6>
				<p className='text-gray-900 fw-light mb-0' style={{ wordBreak: 'break-all' }}>
					{section.name}
				</p>
			</div>
		</div>
	);

	return (
		<HeaderWrapper
			item={section}
			leftContent={leftContent}
			status={status}
			videosCount={section.total_count}
			isFailed={section.status === 'failed'}
			isViewed={section.is_viewed}
			isOpen={isOpen}
			onToggle={onToggle}
			onRetry={onRetry}
			label='Direct Import'
		/>
	);
};

export const ClipItHeader = ({ section, status, isOpen, onToggle, onRetry }: Props) => {
	const leftContent = (
		<div className='d-flex text-start align-items-center gap-3'>
			<div className='position-relative'>
				<img
					src={getWebpUrlForImage(section.thumbnail) || defaultImg('communityBanner')}
					alt='community-banner'
					onError={(e) => onImageError(e, 'communityBanner')}
					style={{
						width: '105px',
						height: '70px',
						objectFit: 'cover',
						borderRadius: '8px',
					}}
				/>
				{section.source && (
					<Icon
						icon={getSourceIconAndText(section.source).icon}
						size='2x'
						className='position-absolute bottom-0 end-0 text-gray-500 me-1 mb-1'
					/>
				)}
			</div>
			<div className='text-start'>
				<h6 className='fw-semibold'>
					<span className='small text-gray-600 fw-light'>
						{dayjs(section.created_at).format('MMM DD, YYYY, hh:mm A')}
					</span>
				</h6>
				<p className='text-primary fw-light mb-0'>{section.url} </p>
			</div>
		</div>
	);

	return (
		<HeaderWrapper
			item={section}
			leftContent={leftContent}
			status={status}
			videosCount={section.total_count}
			isFailed={section.status === 'failed'}
			isViewed={section.is_viewed}
			isOpen={isOpen}
			onToggle={onToggle}
			onRetry={onRetry}
			label='Clip it'
		/>
	);
};
