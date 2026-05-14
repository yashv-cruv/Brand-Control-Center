import React, { FC } from 'react';
import PropTypes from 'prop-types';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';

interface IModalProps {
	isOpen: boolean;
	setIsOpen: (val: boolean) => void;
	onContinue: () => void;
}

const DeviceTypeSwitchModal: FC<IModalProps> = ({ isOpen, setIsOpen, onContinue }) => {
	return (
		<Modal
			setIsOpen={() => setIsOpen(false)}
			isOpen={isOpen}
			isCentered
			titleId='switch-device-type-modal'
			isAnimation={false}>
			<ModalHeader setIsOpen={() => setIsOpen(false)} className='align-items-start px-4 pt-4'>
				<ModalTitle className='fw-semibold text-black mb-2' id='switch-device-type-modal'>
					Switch Device Type?
				</ModalTitle>
			</ModalHeader>
			<ModalBody className='px-4'>
				<div className='row'>
					<div className='col-12 fw-medium fs-5'>
						Unsaved changes will be lost. Are you sure you want to continue?
					</div>
				</div>
			</ModalBody>
			<ModalFooter>
				<Button isLink color='primary' onClick={() => setIsOpen(false)}>
					Cancel
				</Button>
				<Button color='primary' onClick={onContinue}>
					Continue
				</Button>
			</ModalFooter>
		</Modal>
	);
};

DeviceTypeSwitchModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};

export default DeviceTypeSwitchModal;
