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

interface IDeleteTopicModalProps {
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	onDelete: (parentCatId: string, topicId: string) => void;
	deleteTopic: { topicName: string; parentCatId: string; topicId: string };
	isSubmitLoading?: boolean;
}

const DeleteTopicModal: FC<IDeleteTopicModalProps> = ({
	isOpen,
	setIsOpen,
	onDelete,
	deleteTopic,
	isSubmitLoading,
}) => {
	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			titleId='delete-community-modal'
			isCentered
			isAnimation={false}>
			<ModalHeader setIsOpen={setIsOpen} className='align-items-start'>
				<ModalTitle tag='h4' className='fw-semibold' id='delete-community-modal'>
					Are you sure you want to delete this topic?
				</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<div className='row'>
					<div className='col-12 my-6'>
						<p className='fs-6 fw-medium'>
							Deleting this {deleteTopic.topicName} will stop ongoing and scheduled
							content creation associated with it. This action cannot be undone.
						</p>
					</div>
				</div>
			</ModalBody>
			<ModalFooter>
				<Button
					isLink
					color='primary'
					onClick={() => setIsOpen(false)}
					isDisable={isSubmitLoading}>
					Cancel
				</Button>
				<Button
					color='primary'
					onClick={() => onDelete(deleteTopic.parentCatId, deleteTopic.topicId)}
					isDisable={isSubmitLoading}>
					{isSubmitLoading && <Spinner color='light' isSmall inButton />}
					Delete
				</Button>
			</ModalFooter>
		</Modal>
	);
};

DeleteTopicModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
	onDelete: PropTypes.func.isRequired,
	deleteTopic: PropTypes.shape({
		topicName: PropTypes.string.isRequired,
		parentCatId: PropTypes.string.isRequired,
		topicId: PropTypes.string.isRequired,
	}).isRequired,
	isSubmitLoading: PropTypes.bool,
};
export default DeleteTopicModal;
