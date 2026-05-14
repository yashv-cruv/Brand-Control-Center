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
import { deleteVideoAPI } from '@lib/api/loop';
import { useRudderEvents } from '@providers/useRudderAnalytics';

interface IPostDeleteProps {
	groupId: string;
	postId: string;
	postName?: string;
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	onSuccess: (anotherConfirmation?: boolean) => void;
}

const PostDeleteModal: FC<IPostDeleteProps> = ({
	groupId,
	postId,
	postName,
	isOpen,
	setIsOpen,
	onSuccess,
}) => {
	const { track } = useRudderEvents();
	const [isDeleting, setIsDeleting] = useState(false);

	const handleDeletePost = () => {
		const payload = {
			chat_id: groupId,
			conversation_id: postId,
		};
		setIsDeleting(true);
		deleteVideoAPI(payload)
			.then((data) => {
				if (data.code === 200) {
					track('PostDeleted', {
						post_name: postName,
						post_id: postId,
					});
					onSuccess();
				}
			})
			.catch(() => null)
			.finally(() => setIsDeleting(false));
	};

	const onClose = () => {
		setIsOpen(false);
		setIsDeleting(false);
	};

	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			titleId='post-delete-modal'
			isCentered
			isAnimation={false}>
			<ModalHeader setIsOpen={onClose} className='align-items-start'>
				<ModalTitle tag='h4' className='fw-semibold' id='post-delete-modal'>
					Are you sure you want to delete this post?
				</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<div className='row'>
					<div className='col-12'>
						<h5 className='fs-6 fw-semibold'>
							This action will permanently remove the post and cannot be undone.
						</h5>
					</div>
				</div>
			</ModalBody>
			<ModalFooter>
				<Button isLink color='primary' onClick={onClose} isDisable={isDeleting}>
					Cancel
				</Button>
				<Button color='primary' onClick={handleDeletePost} isDisable={isDeleting}>
					{isDeleting && <Spinner color='light' isSmall inButton />}
					Delete
				</Button>
			</ModalFooter>
		</Modal>
	);
};

PostDeleteModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};

export default PostDeleteModal;
