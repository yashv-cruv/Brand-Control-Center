import React, { useState } from 'react';
import classNames from 'classnames';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import Icon from '@components/icon/Icon';
import RejectLoopModal from './RejectLoopModal';
import { useBuildCommunitiesStore } from './store';
import { RejectedVideoAlert } from './BuildCommunitiesAlert';

interface IVideoModalActionsSection {
	communityId: string;
	loopId: string;
	videoId: string;
	postId: string;
	videoStatus: string;
	communityHandle: string;
	kind?: 'ENGAGE_ENGINE' | 'DATA_LOGS';
	isMoveVideoEnable: boolean;
	reviewerEmail: string | null;
	rejectReason: string;
	onSuccess: () => void;
}

const VideoModalActionsSection = ({
	communityId,
	loopId,
	videoId,
	postId,
	videoStatus,
	communityHandle,
	kind,
	isMoveVideoEnable,
	reviewerEmail,
	rejectReason,
	onSuccess,
}: IVideoModalActionsSection) => {
	const { reviewVideos, toggleSelectedVideo, clearSelectionInState } = useBuildCommunitiesStore(
		(state) => ({
			reviewVideos: state.reviewVideos,
			toggleSelectedVideo: state.toggleSelectedVideo,
			clearSelectionInState: state.resetSelection,
		}),
	);

	const [isOpen, setIsOpen] = useState(false);
	const [isLoading, setIsLoading] = useState({ type: '', status: false });

	const handleApprove = async () => {
		setIsLoading({ type: 'approve', status: true });
		await reviewVideos(
			communityId,
			{
				loopId,
				status: 'approve',
				videos: [videoId ?? ''],
			},
			kind,
			communityHandle,
		);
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
			{videoStatus === 'approved' ? (
				<div className='d-flex align-items-center justify-content-between w-100'>
					<Button
						isLight
						icon='Edit'
						color='primary'
						tag='a'
						href={`../../manage/posts/${postId}`}>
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
			) : // eslint-disable-next-line no-nested-ternary
			videoStatus === 'rejected' ? (
				<RejectedVideoAlert rejectedBy={reviewerEmail} reason={rejectReason} />
			) : isLoading.status ? (
				<span className='d-flex justify-content-end align-items-center w-100'>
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
						onClick={() => setIsOpen(true)}
						isDisable={isMoveVideoEnable}>
						Reject
					</Button>
					<Button color='primary' onClick={handleApprove} isDisable={isMoveVideoEnable}>
						Approve
					</Button>
				</div>
			)}

			<RejectLoopModal
				communityId={communityId}
				loopId={loopId}
				kind={kind}
				isOpen={isOpen}
				setIsOpen={setIsOpen}
				onSubmit={async (reason: string) => {
					setIsLoading({ type: 'reject', status: true });
					clearSelectionInState();
					await toggleSelectedVideo(loopId, videoId);
					await reviewVideos(
						communityId,
						{
							loopId,
							status: 'reject',
							videos: [videoId ?? ''],
							rejectReason: reason,
						},
						kind,
						communityHandle,
					);
					setIsLoading({ type: 'reject', status: false });
					onSuccess();
				}}
			/>
		</>
	);
};

export default VideoModalActionsSection;
