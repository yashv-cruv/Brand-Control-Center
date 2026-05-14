import React from 'react';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';

interface VideoActionButtonsProps {
	status: string;
	selectedVideosCount: number;
	reviewLoading: boolean;
	onApprove?: () => void;
	onPostNow?: () => void;
	onMove?: () => void;
	onSchedule?: () => void;
	onCancelSchedule?: () => void;
	onReject?: () => void;
	onRestore?: () => void;
	showMoveButton?: boolean;
	showScheduleButton?: boolean;
}

export const VideoActionButtons: React.FC<VideoActionButtonsProps> = ({
	status,
	selectedVideosCount,
	reviewLoading,
	onApprove,
	onPostNow,
	onMove,
	onSchedule,
	onCancelSchedule,
	onReject,
	onRestore,
	showMoveButton = true,
	showScheduleButton = true,
}) => {
	if (status === 'pending') {
		return (
			<div className='d-flex gap-2 mt-4'>
				<Button
					type='button'
					color='info'
					isDisable={selectedVideosCount === 0 || reviewLoading}
					onClick={onApprove}>
					{reviewLoading && <Spinner isSmall className='me-2' />}
					Approve
				</Button>
				{showMoveButton && (
					<Button
						type='button'
						color='info'
						isLight
						isDisable={selectedVideosCount === 0}
						onClick={onMove}>
						Move
					</Button>
				)}
				{showScheduleButton && (
					<Button
						type='button'
						color='info'
						isLight
						isDisable={selectedVideosCount === 0}
						onClick={onSchedule}>
						Schedule
					</Button>
				)}
				<Button
					type='button'
					color='danger'
					isLink
					isDisable={selectedVideosCount === 0}
					onClick={onReject}>
					Reject
				</Button>
			</div>
		);
	}

	if (status === 'scheduled') {
		return (
			<div className='d-flex mt-4 justify-content-between'>
				<div className='d-flex gap-2'>
					<Button
						type='button'
						color='info'
						onClick={onPostNow}
						isDisable={selectedVideosCount === 0}>
						Post Now
					</Button>
					<Button
						type='button'
						color='danger'
						isLink
						isOutline
						onClick={onCancelSchedule}
						isDisable={selectedVideosCount === 0}>
						Cancel Scheduled Post
					</Button>
				</div>
			</div>
		);
	}

	if (status === 'rejected') {
		return (
			<div className='d-flex gap-2 mt-3'>
				<Button
					type='button'
					color='info'
					isDisable={selectedVideosCount === 0 || reviewLoading}
					onClick={onRestore}>
					{reviewLoading && <Spinner isSmall className='me-2' />}
					Restore
				</Button>
			</div>
		);
	}

	return null;
};
