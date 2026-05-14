import React from 'react';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';

interface ConfirmationModalProps {
	isOpen: boolean;
	onProceed: () => void;
	onCancel: () => void;
	title?: string;
	message?: string;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
	isOpen,
	onProceed,
	onCancel,
	title = 'Confirm Redirection?',
	message = 'Are you sure you want to proceed? Unsaved changes will be lost.',
}) => {
	return (
		<Modal
			isOpen={isOpen}
			setIsOpen={onCancel}
			isCentered
			titleId='redirect-confirmation-modal'
			isAnimation={false}>
			<ModalHeader setIsOpen={onCancel} className='align-items-start px-4 pt-4'>
				<ModalTitle
					tag='h4'
					className='fw-semibold mt-2 text-black fs-18px'
					id='redirect-confirmation-modal'>
					{title}
				</ModalTitle>
			</ModalHeader>
			<ModalBody className='px-4'>{message}</ModalBody>
			<ModalFooter>
				<Button isLink color='primary' onClick={onCancel}>
					Cancel
				</Button>
				<Button color='primary' onClick={onProceed}>
					Proceed
				</Button>
			</ModalFooter>
		</Modal>
	);
};

export default ConfirmationModal;
