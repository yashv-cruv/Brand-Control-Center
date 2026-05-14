import { useCallback } from 'react';
import Button from '@components/bootstrap/Button';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';

const PostActionModal = ({
	action,
	isModalOpen,
	setIsModalOpen,
	onSuccess,
}: {
	action: 'delete_link' | 'reset_changes';
	isModalOpen: boolean;
	setIsModalOpen: (arg: boolean) => void;
	onSuccess: () => void;
}) => {
	const getHeaderContent = useCallback(() => {
		switch (action) {
			case 'delete_link':
				return 'Delete link?';
			case 'reset_changes':
				return 'Reset Changes';
			default:
				return '';
		}
	}, [action]);

	const getBodyContent = useCallback(() => {
		switch (action) {
			case 'delete_link':
				return 'Are you sure you want to delete this link? This step cannot be undone.';
			case 'reset_changes':
				return 'Are you sure you want to reset all changes made? This step cannot be undone.';
			default:
				return '';
		}
	}, [action]);

	const getActionButtonText = useCallback(() => {
		switch (action) {
			case 'delete_link':
				return 'Confirm and Delete';
			case 'reset_changes':
				return 'Confirm and Reset';
			default:
				return '';
		}
	}, [action]);

	return (
		<Modal
			setIsOpen={() => setIsModalOpen(false)}
			isOpen={isModalOpen}
			titleId='auto-accept'
			isCentered
			isAnimation={false}>
			<div className='p-3'>
				<ModalHeader setIsOpen={() => setIsModalOpen(false)}>
					<ModalTitle id='auto-accept' className='fw-semibold'>
						{getHeaderContent()}
					</ModalTitle>
				</ModalHeader>
				<ModalBody className='overflow-hidden'>
					<p className='text-black'>{getBodyContent()}</p>
				</ModalBody>
				<ModalFooter>
					<Button color='primary' isLink onClick={() => setIsModalOpen(false)}>
						Cancel
					</Button>

					<Button color='primary' onClick={onSuccess}>
						{getActionButtonText()}
					</Button>
				</ModalFooter>
			</div>
		</Modal>
	);
};

export default PostActionModal;
