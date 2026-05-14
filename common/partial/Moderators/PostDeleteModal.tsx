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
import { reportedContentsActionAPI } from '@lib/api/moderation';
import showNotification from '@components/extras/showNotification';
import Icon from '@components/icon/Icon';

interface IPostDeleteProps {
	postId?: string[];
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	onSuccess: (anotherConfirmation?: boolean) => void;
	onSuccessComment?: () => void;
	// eslint-disable-next-line react/no-unused-prop-types
	selectedRow?: string[];
	// eslint-disable-next-line react/no-unused-prop-types
	title?: string;
	// eslint-disable-next-line react/no-unused-prop-types
	bodyText?: string;
	type?: 'post' | 'comment' | 'generic';
}

const PostDeleteModal: FC<IPostDeleteProps> = ({
	postId,
	isOpen,
	setIsOpen,
	onSuccess,
	onSuccessComment,
	type = 'post',
}) => {
	const [isDeleting, setIsDeleting] = useState(false);

	const handleDeletePost = () => {
		const payload: any = {
			ids: postId,
			action: 'delete',
		};

		setIsDeleting(true);
		reportedContentsActionAPI(payload)
			.then(() => {
				const isMultiple = payload?.ids?.length > 1;

				const titles = {
					post: isMultiple ? 'Posts deleted' : 'Post deleted',
					comment: isMultiple ? 'Comments removed' : 'Comment removed',
					generic: 'Deleted!',
				};

				const messages = {
					post: isMultiple
						? 'This posts has been deleted successfully.'
						: 'This post has been deleted successfully.',
					comment: isMultiple
						? 'Comments has been removed from the post.'
						: 'Comment has been removed from the post.',
					generic: isMultiple
						? 'Selected items have been deleted.'
						: 'Selected item have been deleted.',
				};

				showNotification(
					<>
						<Icon icon='Check' color='success' size='lg' className='me-2' />{' '}
						{titles[type] || titles.generic}
					</>,
					messages[type] || messages.generic,
				);

				if (onSuccessComment) onSuccessComment();
				onSuccess();
			})
			.catch((error) => {
				console.log('ERROR IN DELETE POST::', error);
			})
			.finally(() => {
				setIsDeleting(false);
				setIsOpen(false);
			});
	};

	const onClose = () => {
		setIsOpen(false);
		setIsDeleting(false);
	};

	const isMultiple = postId && postId?.length > 1;

	const titles = {
		post: `Are you sure you want to delete this ${isMultiple ? 'posts' : 'post'}?`,
		comment: `Are you sure you want to delete this ${isMultiple ? 'comments' : 'comment'}?`,
		generic: 'Are you sure you want to delete the selected items?',
	};

	const content = {
		post: `Once you remove this ${
			isMultiple ? 'posts' : 'post'
		}, it will disappear from the platform. This action cannot be undone.`,
		comment: `Once you remove this ${
			isMultiple ? 'comments' : 'comment'
		}, it will be deleted from the post. This action cannot be undone.`,
		generic:
			'Once you remove this, it will disappear from the platform. This action cannot be undone.',
	};

	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			titleId='post-delete-modal-moderation'
			isCentered
			isAnimation={false}>
			<ModalHeader setIsOpen={onClose} className='align-items-start'>
				<ModalTitle tag='h4' className='fw-semibold p-3' id='post-delete-modal'>
					{titles[type] || titles.generic}
				</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<h5 className='fs-6 fw-semibold p-3 pt-0'>{content[type] || content.generic}</h5>
			</ModalBody>
			<ModalFooter>
				<Button isLink color='primary' onClick={onClose} isDisable={isDeleting}>
					Cancel
				</Button>
				<Button color='primary' onClick={() => handleDeletePost()} isDisable={isDeleting}>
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
