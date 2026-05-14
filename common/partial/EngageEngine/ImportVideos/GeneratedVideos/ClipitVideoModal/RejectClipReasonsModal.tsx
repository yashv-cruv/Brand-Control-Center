import React, { useState } from 'react';
import Button from '@components/bootstrap/Button';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Spinner from '@components/bootstrap/Spinner';
import Checks from '@components/bootstrap/forms/Checks';
import { sanitizeInput } from '@components/bootstrap/utils';

interface IRejectClipReasonsModalProps {
	isOpen: boolean;
	setIsOpen: (arg: boolean) => void;
	onSubmit: (reason: string) => void;
}

const RejectClipReasonsModal = ({ isOpen, setIsOpen, onSubmit }: IRejectClipReasonsModalProps) => {
	const [selectedReasons, setSelectedReasons] = useState<Set<string>>(new Set());
	const [otherReason, setOtherReason] = useState<string>('');

	const isSubmitting = false;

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
	const handleSubmit = () => {
		const finalReasons = new Set(selectedReasons);
		if (finalReasons.has('Other')) {
			finalReasons.delete('Other');

			if (otherReason.trim()) {
				finalReasons.add(otherReason);
			}
		}
		const reasonsArray = Array.from(finalReasons);

		onSubmit(reasonsArray.join(' | '));
		// Clear the selections and close the modal
		setSelectedReasons(new Set());
		setOtherReason('');
		setIsOpen(false);
	};

	const handleClose = () => {
		setIsOpen(false);
		setSelectedReasons(new Set());
	};

	return (
		<Modal
			isOpen={isOpen}
			setIsOpen={handleClose}
			titleId='reject-reasons'
			isStaticBackdrop={isSubmitting}
			isCentered
			isScrollable
			isAnimation={false}>
			<ModalHeader
				setIsOpen={() => {
					if (!isSubmitting) {
						handleClose();
					}
				}}>
				<ModalTitle id='reject-reasons' className='fw-semibold'>
					Reject reasons
				</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<div className='row'>
					<div className='col-12'>
						<p className='text-gray-800'>
							Your feedback helps us enhance our product. Please select the reason(s)
							you didn't like the video:
						</p>
					</div>
				</div>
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
				<Button
					color='primary'
					isDisable={isSubmitting || selectedReasons.size === 0}
					onClick={handleSubmit}>
					{isSubmitting && <Spinner isSmall inButton />}
					Submit
				</Button>
			</ModalFooter>
		</Modal>
	);
};

export default RejectClipReasonsModal;
