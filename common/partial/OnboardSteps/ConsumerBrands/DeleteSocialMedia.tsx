import React, { FC } from 'react';
import PropTypes from 'prop-types';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';

interface IDeleteLoopProps {
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	onDelete: (id: string) => void;
}

const DeleteSocialMedia: FC<IDeleteLoopProps> = ({ isOpen, setIsOpen, onDelete }) => {
	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			titleId='delete-loop-modal'
			isCentered
			isAnimation={false}>
			<ModalHeader setIsOpen={setIsOpen} className='align-items-start'>
				<ModalTitle tag='h4' className='fw-semibold' id='delete-loop-modal'>
					Are you sure you want to delete this social media handle?
				</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<div className='row'>
					<div className='col-12 my-6'>
						<h5 className='fs-6 fw-medium'>
							This will stop us from fetching content from this account and may affect
							Social Import. This action cannot be undone.
						</h5>
					</div>
				</div>
			</ModalBody>
			<ModalFooter>
				<Button isLink color='primary' onClick={() => setIsOpen(false)}>
					Cancel
				</Button>
				<Button color='primary' onClick={onDelete}>
					Delete
				</Button>
			</ModalFooter>
		</Modal>
	);
};

DeleteSocialMedia.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};

export default DeleteSocialMedia;
