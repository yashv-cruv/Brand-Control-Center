import React, { FC, useState } from 'react';
import PropTypes from 'prop-types';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import { pinUnpinVideoAPI } from '@lib/api/loop';

interface IPostPinLimitReachedProps {
	loopId: string;
	postId: string;
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	onSuccess: () => void;
}

const PostPinLimitReachedModal: FC<IPostPinLimitReachedProps> = ({
	loopId,
	postId,
	isOpen,
	setIsOpen,
	onSuccess,
}) => {
	const [isSubmitting, setIsSubmitting] = useState(false);

	const onSumbit = () => {
		const payload = {
			chat_id: loopId,
			conversation_id: postId,
			pin: true,
			is_pin_limit_error_bypass: true,
		};
		setIsSubmitting(true);
		pinUnpinVideoAPI(payload)
			.then((data: any) => {
				if (data.code === 200) {
					onSuccess();
				}
			})
			.finally(() => setIsSubmitting(false));
	};
	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			titleId='post-pin-limit-reached-modal'
			isCentered
			isAnimation={false}>
			<ModalHeader setIsOpen={setIsOpen}>
				<ModalTitle tag='h4' className='fw-semibold' id='post-pin-limit-reached-modal'>
					Pin limit reached
				</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<div className='row'>
					<div className='col-12 mb-4'>
						<h5 className='fs-6 fw-semibold'>
							You can only pin up to 2 posts to your Group. Pinning this post will
							replace your oldest pinned post.
						</h5>
					</div>
				</div>
			</ModalBody>
			<ModalFooter>
				<Button
					isLink
					color='primary'
					onClick={() => setIsOpen(false)}
					isDisable={isSubmitting}>
					Cancel
				</Button>
				<Button color='primary' onClick={onSumbit} isDisable={isSubmitting}>
					{isSubmitting && <Spinner color='light' isSmall inButton />}
					Pin
				</Button>
			</ModalFooter>
		</Modal>
	);
};

PostPinLimitReachedModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};

export default PostPinLimitReachedModal;
