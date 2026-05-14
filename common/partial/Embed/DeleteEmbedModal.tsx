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

interface IDeleteLoopProps {
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	deleteItem: { name: string; id: string };
	isLoadingDeleted: boolean;
	onDelete: (id: string) => void;
}

const DeleteEmbedModal: FC<IDeleteLoopProps> = ({
	isOpen,
	deleteItem,
	setIsOpen,
	isLoadingDeleted,
	onDelete,
}) => {
	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			isCentered
			titleId='delete-loop-modal'
			isAnimation={false}>
			<ModalHeader setIsOpen={setIsOpen} className='align-items-start px-4 pt-4'>
				<ModalTitle
					tag='h4'
					className='fw-semibold mt-2 text-black fs-18px'
					id='delete-loop-modal'>
					Are you sure you want to delete this Embed?
				</ModalTitle>
			</ModalHeader>
			<ModalBody className='px-4'>
				<div className='row'>
					<div className='col-12 my-6'>
						<h5 className='fs-6 fw-medium text-black'>
							All the instances of this embed will stop working and may display
							errors. This action cannot be undone.
						</h5>
					</div>
				</div>
			</ModalBody>
			<ModalFooter>
				<Button
					isLink
					color='primary'
					onClick={() => setIsOpen(false)}
					isDisable={isLoadingDeleted}>
					Cancel
				</Button>
				<Button
					color='primary'
					onClick={() => onDelete(deleteItem.id)}
					isDisable={isLoadingDeleted}>
					{isLoadingDeleted && <Spinner color='light' isSmall inButton />}
					Delete
				</Button>
			</ModalFooter>
		</Modal>
	);
};

DeleteEmbedModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
	deleteItem: PropTypes.shape({
		name: PropTypes.string.isRequired,
		id: PropTypes.string.isRequired,
	}).isRequired,
	isLoadingDeleted: PropTypes.bool.isRequired,
	onDelete: PropTypes.func.isRequired,
};

export default DeleteEmbedModal;
