import React, { FC } from 'react';
import PropTypes from 'prop-types';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';

interface IDeactivateProps {
	isOpen: boolean;
	setIsOpen(val: boolean): void;
}

const LimitModal: FC<IDeactivateProps> = ({ isOpen, setIsOpen }) => {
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
					Selection limit reached
				</ModalTitle>
			</ModalHeader>
			<ModalBody className='px-4'>
				<div className='row'>
					<div className='col-12 my-6'>
						<h5 className='fs-6 fw-medium text-black'>
							You can select up to 10 posts for your ad creative. To add more, please
							deselect an existing post.
						</h5>
					</div>
				</div>
			</ModalBody>
			<ModalFooter>
				<Button color='primary' onClick={() => setIsOpen(false)}>
					Ok
				</Button>
			</ModalFooter>
		</Modal>
	);
};

LimitModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};

export default LimitModal;
