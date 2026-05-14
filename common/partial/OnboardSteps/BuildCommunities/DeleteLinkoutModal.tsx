import Button from '@components/bootstrap/Button';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import React from 'react';

const DeleteLinkoutModal = ({
	isOpen,
	setIsOpen,
	onConfirm,
}: {
	isOpen: boolean;
	setIsOpen: (arg: boolean) => void;
	onConfirm: () => void;
}) => {
	return (
		<Modal
			setIsOpen={() => setIsOpen(false)}
			isOpen={isOpen}
			titleId='delete-link-modal'
			isCentered
			isAnimation={false}>
			<div className='p-3'>
				<ModalHeader setIsOpen={() => setIsOpen(false)}>
					<ModalTitle id='delete-link-modal' className='fw-semibold'>
						Delete link? 123
					</ModalTitle>
				</ModalHeader>
				<ModalBody className='overflow-hidden'>
					<p className='text-black'>
						Are you sure you want to delete this link? This step cannot be undone.
					</p>
				</ModalBody>
				<ModalFooter>
					<Button color='primary' isLink onClick={() => setIsOpen(false)}>
						Cancel
					</Button>
					<Button color='primary' onClick={onConfirm}>
						Confirm and Delete
					</Button>
				</ModalFooter>
			</div>
		</Modal>
	);
};

export default DeleteLinkoutModal;
