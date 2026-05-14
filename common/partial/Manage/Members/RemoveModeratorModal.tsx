import React, { FC, useState } from 'react';
import PropTypes from 'prop-types';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';
import { leaveCommunityAPI } from '@lib/api/community';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';

interface IRemoveModeratorModalProps {
	communityId: string;
	memberId: string;
	title: string;
	description: string;
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	onSuccess: () => void;
}

const RemoveModeratorModal: FC<IRemoveModeratorModalProps> = ({
	communityId,
	memberId,
	title,
	description,
	isOpen,
	setIsOpen,
	onSuccess,
}) => {
	const [isDeleting, setIsDeleting] = useState(false);

	const removeAsModeratorOrMember = () => {
		const payload = {
			community_id: communityId,
			leaving_user_id: memberId,
		};
		setIsDeleting(true);
		leaveCommunityAPI(payload)
			.then((res) => {
				if (res.code === 200) {
					onSuccess();
				}
			})
			.catch((error: any) => {
				showNotification('Error', 'Oops, Something went wrong!');
				console.error('LEAVE COMMUNITY MEMBER ERROR::', error);
			})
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
			titleId='remove-as-moderator-modal'
			isCentered
			isAnimation={false}>
			<ModalHeader setIsOpen={onClose}>
				<ModalTitle tag='h4' className='fw-semibold' id='remove-as-moderator-modal'>
					{title}?
				</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<div className='row'>
					<div className='col-12 my-6'>
						<h5 className='fs-6 fw-semibold'>{description}</h5>
					</div>
				</div>
			</ModalBody>
			<ModalFooter>
				<Button isLink color='primary' isDisable={isDeleting} onClick={onClose}>
					Cancel
				</Button>
				<Button color='primary' isDisable={isDeleting} onClick={removeAsModeratorOrMember}>
					{isDeleting && <Spinner isSmall inButton color='light' />}
					Remove
				</Button>
			</ModalFooter>
		</Modal>
	);
};

RemoveModeratorModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};

export default RemoveModeratorModal;
