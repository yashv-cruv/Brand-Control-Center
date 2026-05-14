import React, { FC } from 'react';
import PropTypes from 'prop-types';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';

interface ISaveAndUpdateModalProps {
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	saveItem: { id: string };
	isLoading: boolean;
	onSubmit: (id: string) => void;
}

const SaveAndUpdateModal: FC<ISaveAndUpdateModalProps> = ({
	isOpen,
	saveItem,
	setIsOpen,
	isLoading,
	onSubmit,
}) => {
	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			titleId='delete-loop-modal'
			isCentered
			isAnimation={false}>
			<ModalHeader setIsOpen={setIsOpen} className='align-items-start'>
				<ModalTitle tag='h4' className='fw-semibold' id='delete-loop-modal'>
					Save and update changes?
				</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<div className='row'>
					<div className='col-12 my-6'>
						<h5 className='fs-6 fw-medium'>
							Your changes will be saved and applied to all the live instances of this
							embed. Do you want to continue?
						</h5>
					</div>
				</div>
			</ModalBody>
			<ModalFooter>
				<Button
					isLink
					color='primary'
					onClick={() => setIsOpen(false)}
					isDisable={isLoading}>
					Cancel
				</Button>
				<Button color='primary' onClick={() => onSubmit(saveItem.id)} isDisable={isLoading}>
					{isLoading && <Spinner color='light' isSmall inButton />}
					Confirm
				</Button>
			</ModalFooter>
		</Modal>
	);
};

SaveAndUpdateModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
	saveItem: PropTypes.shape({
		id: PropTypes.string.isRequired,
	}).isRequired,
	isLoading: PropTypes.bool.isRequired,
	onSubmit: PropTypes.func.isRequired,
};

export default SaveAndUpdateModal;
