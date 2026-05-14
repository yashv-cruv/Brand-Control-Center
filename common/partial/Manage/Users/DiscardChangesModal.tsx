import React, { FC } from 'react';
import Modal, {
	ModalBody,
	ModalHeader,
	ModalTitle,
	ModalFooter,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';

interface IModeration {
	setIsOpen: (open: boolean) => void;
	isOpen: boolean;
	setSideModalState: (open: boolean) => void;
}

const DiscardChangesModal: FC<IModeration> = ({ setIsOpen, isOpen, setSideModalState }) => {
	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			titleId='auto-accept'
			isCentered
			isAnimation={false}>
			<div className='p-3'>
				<ModalHeader setIsOpen={setIsOpen}>
					<ModalTitle id='auto-accept' className='fw-semibold'>
						Discard changes?
					</ModalTitle>
				</ModalHeader>
				<ModalBody className='overflow-hidden'>
					<p className='text-black'>
						Are you sure you want to discard all changes? Selected members and selected
						communities will not be added.
					</p>
				</ModalBody>
				<ModalFooter>
					<Button color='primary' isLink onClick={() => setIsOpen(false)}>
						Cancel
					</Button>
					<Button
						color='primary'
						onClick={() => {
							setIsOpen(false);
							setSideModalState(false);
						}}>
						Discard
					</Button>
				</ModalFooter>
			</div>
		</Modal>
	);
};

export default DiscardChangesModal;
