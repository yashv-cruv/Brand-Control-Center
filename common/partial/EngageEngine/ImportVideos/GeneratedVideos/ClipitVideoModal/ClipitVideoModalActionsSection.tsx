import React, { useState } from 'react';
import classNames from 'classnames';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import Icon from '@components/icon/Icon';
import { RejectedVideoAlert } from '@common/partial/OnboardSteps/BuildCommunities/BuildCommunitiesAlert';
import { useGeneratedVideoStore } from '../store';

interface IVideoModalActionsSection {
	clipitId: string;
	loopId: string;
	videoId: string;
	postId: string;
	videoStatus: string;
	isMoveVideoEnable: boolean;
	reviewerEmail: string | null;
	rejectReason: string;
	onSuccess: () => void;
	onVideoReject: (open: boolean, data: any) => void;
}

const ClipitVideoModalActionsSection = ({
	clipitId,
	loopId,
	videoId,
	postId,
	videoStatus,
	isMoveVideoEnable,
	reviewerEmail,
	rejectReason,
	onSuccess,
	onVideoReject,
}: IVideoModalActionsSection) => {
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const { reviewVideos, toggleSelectedVideo, clearSelectionInState } = useGeneratedVideoStore(
		(state) => ({
			reviewVideos: state.reviewVideos,
			toggleSelectedVideo: state.toggleSelectedVideo,
			clearSelectionInState: state.resetSelection,
		}),
	);

	const [isLoading, setIsLoading] = useState({ type: '', status: false });

	const handleApprove = async () => {
		setIsLoading({ type: 'approve', status: true });
		await reviewVideos(clipitId, {
			loops: [{ loop_id: loopId, videos: [videoId ?? ''] }],
			status: 'approve',
		});
		setIsLoading({ type: 'approve', status: false });
		onSuccess();
	};

	const processedEmail =
		reviewerEmail && reviewerEmail.includes('@')
			? (() => {
					const [username, domainPart] = reviewerEmail.split('@');
					return username.length > 18
						? `${username.slice(0, 18)}...@${domainPart}`
						: reviewerEmail;
			  })()
			: reviewerEmail;

	return (
		<>
			{/* eslint-disable-next-line no-nested-ternary */}
			{videoStatus === 'rejected' ? (
				<RejectedVideoAlert rejectedBy={reviewerEmail} reason={rejectReason} />
			) : // eslint-disable-next-line no-nested-ternary
			videoStatus === 'approved' ? (
				<div className='d-flex align-items-center justify-content-between w-100'>
					<Button
						isLight
						icon='Edit'
						color='primary'
						tag='a'
						href={`../manage/posts/${postId}`}>
						Edit Post
					</Button>
					<span className='d-flex flex-column align-items-end'>
						<span className='ms-2 cursor-default text-primary'>
							<Icon icon='CheckCircle' className='me-1 w-20px h-20px' />
							Approved and posted!
						</span>
						{processedEmail && (
							<span className='fw-medium text-gray-600 small'>
								by {processedEmail}
							</span>
						)}
					</span>
				</div>
			) : isLoading.status ? (
				<span className='d-flex align-items-center justify-content-end w-100'>
					<Spinner color={isLoading.type === 'reject' ? 'danger' : 'info'} isSmall />
					<span
						className={classNames('ms-2 cursor-default', {
							'text-danger': isLoading.type === 'reject',
							'text-primary': isLoading.type === 'approve',
						})}>
						{isLoading.type === 'approve' ? 'Approving...' : 'Rejecting...'}
					</span>
				</span>
			) : (
				<div className='d-flex justify-content-end gap-3 w-100'>
					<Button
						isLink
						color='danger'
						onClick={() => onVideoReject(true, { loopId, videoId })}
						isDisable={isMoveVideoEnable}>
						Reject
					</Button>
					<Button color='primary' onClick={handleApprove} isDisable={isMoveVideoEnable}>
						Approve
					</Button>
				</div>
			)}
		</>
	);
};

export default ClipitVideoModalActionsSection;
