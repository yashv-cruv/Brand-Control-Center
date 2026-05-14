import React from 'react';
import classNames from 'classnames';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';
import DropdownSocialComponent from '@common/partial/DataLogs/DropdownSocialComponent';
import { useCurateActivityTimeline } from '../../Context';
import { useRudderEvents } from '@providers/useRudderAnalytics';

type AccordionRightHeaderProps = {
	item: any;
	status: string;
	label: string;
	isFailed: boolean;
	isViewed: boolean;
	videosCount: number;
	isOpen: boolean;
	socialAccountsCount?: number;
	onToggle: () => void;
	onRetry: () => void;
};

const AccordionRightHeader = ({
	item,
	status,
	label,
	isFailed,
	isViewed,
	videosCount,
	isOpen,
	socialAccountsCount,
	onToggle,
	onRetry,
}: AccordionRightHeaderProps) => {
	const { track } = useRudderEvents();
	const { retryLoading } = useCurateActivityTimeline();

	const renderStatusLabel = () => {
		// This status is task status
		if (item?.status === 'failed' && item?.failed_handles > 0) {
			return (
				<DropdownSocialComponent
					source='activity'
					brandId={item.source_brand.brand_id}
					taskLogData={{
						metrics: {
							total_submitted: item?.failed_handles || 0,
						},
						socials: item.socials,
					}}
				/>
			);
		}

		if (status === 'processing') {
			return (
				<>
					<span
						className='text-primary fw-medium px-2 small me-2'
						style={{ verticalAlign: 'middle' }}>
						<Icon icon='Circle' size='sm' className='me-2' />
						Processing
					</span>
					{label === 'Social Import' && (
						<span className='bg-gray-100 border-radius-8 text-gray-600 fw-medium px-2 small me-2'>
							{socialAccountsCount} handles
						</span>
					)}
				</>
			);
		}

		return (
			<>
				{label === 'Social Import' && !isFailed && (
					<span
						className={classNames(
							'border-radius-8 text-gray-600 fw-medium px-2 small me-2',
							!isViewed && 'bg-gray-100 text-gray-600',
						)}>
						{videosCount} {videosCount > 1 ? 'Videos' : 'Video'}{' '}
						{status === 'approved' && 'Approved'}
						{status === 'rejected' && 'Rejected'}
						{status === 'pending' && 'Imported'}
					</span>
				)}
				{label === 'Clip it' && !isFailed && (
					<span
						className={classNames(
							'border-radius-8 text-gray-600 fw-medium px-2 small me-2',
							!isViewed && 'bg-gray-100 text-gray-600',
						)}>
						{videosCount} {videosCount > 1 ? 'Clips' : 'Clip'}{' '}
					</span>
				)}
				{label === 'Direct Import' && !isFailed && (
					<span
						className={classNames(
							'border-radius-8 text-gray-600 fw-medium px-2 small me-2',
							!isViewed && 'bg-gray-100 text-gray-600',
						)}>
						{videosCount} {videosCount > 1 ? 'Videos' : 'Video'}{' '}
						{status === 'approved' && 'Approved'}
						{status === 'rejected' && 'Rejected'}
						{status === 'pending' && 'Imported'}
					</span>
				)}
			</>
		);
	};

	const trackingRetryEvent = (item: Record<string, any>) => {
		const trackingConfig: Record<string, Record<string, any>> = {
			'Social Import': {
				source_type: 'social_import',
				selected_handles:
					item.socials
						?.filter((social: any) => social.status === 'failed')
						.map((social: any) => social.handle) || [],
				video_source: 'social',
			},
			'Direct Import': {
				source_type: 'upload',
				...(item.video_source === 'url'
					? { video_url: item?.name || '' }
					: { video_files: item?.name || '' }),
				video_source: item?.source || '',
			},
			'Clip it': {
				source_type: 'clipit',
				...(item.task_name === 'clipit_url'
					? { video_url: item?.name || '' }
					: { video_files: item?.name || '' }),
				video_source: item?.source || '',
			},
		};

		const config = trackingConfig[label];
		if (config) {
			track('RetryTaskClicked', {
				task_id: item.task_id,
				...config,
			});
		}
	};

	return (
		<div className='d-flex align-items-center flex-shrink-0'>
			{renderStatusLabel()}
			<span className='bg-gray-100 border-radius-8 text-gray-600 fw-medium px-2 small me-2'>
				{label}
			</span>
			{status !== 'processing' && !isFailed && (
				<span>
					<Icon
						icon={isOpen ? 'KeyboardArrowUp' : 'KeyboardArrowDown'}
						className={classNames(
							'text-gray-600',
							videosCount === 0 && 'opacity-50 pointer-events-none',
						)}
						size='2x'
					/>
				</span>
			)}
			{isFailed && (
				<div className='align-items-center d-flex gap-2'>
					<span
						className='text-flamingo-900 fs-12px fw-medium'
						onClick={(e) => {
							if (retryLoading[item?.task_id]) return;
							e.stopPropagation();
							onRetry();
							trackingRetryEvent(item);
						}}>
						{retryLoading[item?.task_id] ? (
							<Spinner isSmall className='me-1' />
						) : (
							<Icon icon='refresh' size='lg' className='me-1' />
						)}
						Retry
					</span>
					<Icon
						icon='close'
						className='text-gray-600'
						size='lg'
						onClick={(e) => {
							e.stopPropagation();
							onToggle();
						}}
					/>
				</div>
			)}
		</div>
	);
};

export default AccordionRightHeader;
