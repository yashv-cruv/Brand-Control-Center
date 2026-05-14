import React, { FC, useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';
import { useRouter } from 'next/router';
import Spinner from '@components/bootstrap/Spinner';
import Checks from '@components/bootstrap/forms/Checks';
import { sanitizeInput } from '@components/bootstrap/utils';
import { useCurateActivityTimeline } from '../../Context';
import { useCurateActivity } from '../../Context/Activity';

interface IRejectLoopModal {
	loopId: string;
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	onSubmit?: (reason: string) => void;
	selectedVideos: string[];
	isLoading?: boolean;
	onSuccess: () => void;
	onFailure?: () => void;
	trackingEventData?: { statusType: string };
}

const RejectLoopModalNew: FC<IRejectLoopModal> = ({
	isOpen,
	setIsOpen,
	loopId,
	onSubmit,
	selectedVideos,
	isLoading,
	onSuccess,
	onFailure,
	trackingEventData,
}) => {
	const router = useRouter();
	const { view } = router.query;
	const { reviewVideosGridView } = useCurateActivityTimeline();
	const { handleVideoReview, setSelectedReasons, selectedReasons } = useCurateActivity();
	// const [selectedReasons, setSelectedReasons] = useState<Set<string>>(new Set());
	const [otherReason, setOtherReason] = useState<string>('');

	// Reset state when modal closes
	useEffect(() => {
		if (!isOpen) {
			setOtherReason('');
			setSelectedReasons(new Set());
		}
	}, [isOpen, setSelectedReasons]);

	const reasons = [
		'The hook isn’t engaging.',
		'The video flow is confusing or uninteresting.',
		'The clip doesn’t provide value or benefit to the viewer.',
		'The clip doesn’t align with current cultural, social, or platform trends.',
		'Abrupt cut towards the end of the clip.',
		'Lacks proper context.',
		'Poor visual quality: Excessive flickering in the smart-cropped video.',
		'Inappropriate thumbnail.',
		'Background music doesn’t match the video context.',
		'Video length isn’t what I expected.',
		'Captions are incorrect/out of sync.',
		'Title doesn’t match the content.',
		'Other',
	];

	const handleCheckboxChange = (reason: string, checked: boolean) => {
		setSelectedReasons((prev) => {
			const updatedReasons = new Set(prev);
			if (checked) {
				updatedReasons.add(reason);
			} else {
				updatedReasons.delete(reason);
			}
			return updatedReasons;
		});
	};

	const handleSubmit = async () => {
		try {
			const finalReasons = new Set(selectedReasons);
			if (finalReasons.has('Other')) {
				finalReasons.delete('Other');

				if (otherReason.trim()) {
					finalReasons.add(otherReason);
				}
			}
			const reasonsArray = Array.from(finalReasons);

			if (onSubmit) {
				onSubmit(reasonsArray.join(' | '));
				// Reset state and close modal
				setSelectedReasons(new Set());
				setOtherReason('');
				setIsOpen(false);
			} else if (view === 'grid') {
				await reviewVideosGridView(
					{
						loops: [{ loop_id: loopId, videos: Array.from(selectedVideos) }],
						rejectReason: reasonsArray.join(' | '),
						status: 'reject',
					},
					(res) => {
						console.log('Review videos response:', res);
						if (res.success && onSuccess) {
							onSuccess();
						} else if (onFailure) {
							onFailure();
						}
					},
				);
				// Call onSuccess for cleanup (context will handle modal close)
				// if (onSuccess) onSuccess();
			} else {
				// Default case: use handleVideoReview for list view and other scenarios
				await handleVideoReview(
					{
						loopId,
						rejectReason: reasonsArray.join(' | '),
						status: 'reject',
						videos: selectedVideos,
					},
					{ status: trackingEventData?.statusType ?? '' },
					(res) => {
						if (res.success && onSuccess) {
							onSuccess();
						} else if (onFailure) {
							onFailure();
						}
					},
				);
				// Call onSuccess for cleanup (context will handle modal close)
				// if (onSuccess) onSuccess();
			}
		} catch (error) {
			console.log('Error rejecting videos:', error);
			if (onFailure) onFailure();
		}
	};

	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			isCentered
			titleId='reject-loop-modal'
			isAnimation={false}>
			<ModalHeader className='align-items-baseline pb-0' setIsOpen={setIsOpen}>
				<ModalTitle id='reject-loop-modal' className='fw-semibold fs-4'>
					Reject reasons
					<p className='text-gray-800 fs-13px fw-light mt-3 mb-0'>
						Your feedback helps us enhance our product. Please select the reason(s) you
						didn't like the video:
					</p>
				</ModalTitle>
			</ModalHeader>
			<ModalBody style={{ maxHeight: 516 }} className='overflow-scroll'>
				<div className='row g-3'>
					{reasons.map((reason, index) => (
						<div key={reason} className='col-12'>
							<div className='d-block bg-white border border-radius-8 ps-3 p-2'>
								<label className='w-100 fw-medium' htmlFor={`reason-${index}`}>
									<Checks
										type='checkbox'
										id={`reason-${index}`}
										label={reason}
										name='videoOptions'
										value={reason}
										onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
											handleCheckboxChange(reason, e.target.checked)
										}
										checked={selectedReasons.has(reason)}
										isInline
									/>
								</label>
								{reason === 'Other' && selectedReasons.has('Other') && (
									<input
										type='text'
										className='form-control mt-2'
										placeholder='Enter reason'
										value={otherReason}
										onChange={(e) => {
											const value = sanitizeInput(e.target.value);
											setOtherReason(value);
										}}
									/>
								)}
							</div>
						</div>
					))}
				</div>
			</ModalBody>
			<ModalFooter>
				<Button isLink color='info' onClick={() => setIsOpen(false)}>
					Cancel
				</Button>
				<Button
					color='primary'
					isDisable={isLoading || selectedReasons.size === 0}
					onClick={handleSubmit}>
					{isLoading && <Spinner isSmall inButton className='me-1' />}
					Submit
				</Button>
			</ModalFooter>
		</Modal>
	);
};

RejectLoopModalNew.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};

export default RejectLoopModalNew;
