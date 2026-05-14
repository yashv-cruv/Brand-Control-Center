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

interface IDeactivateProps {
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	items: { id: string; isDeactivate: boolean };
	isLoadingDeleted: boolean;
	onSubmit: (id: string, status: boolean) => void;
}

const DeactivateModal: FC<IDeactivateProps> = ({
	isOpen,
	items,
	setIsOpen,
	isLoadingDeleted,
	onSubmit,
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
					{items?.isDeactivate ? 'Reactivate ad?' : 'Deactivate ad?'}
				</ModalTitle>
			</ModalHeader>
			<ModalBody className='px-4'>
				<div className='row'>
					<div className='col-12 my-6'>
						<h5 className='fs-6 fw-medium text-black'>
							{items?.isDeactivate
								? `Are you sure you want to reactivate this ad? It will be displayed in all embeds again, and the analytics tracking will resume.`
								: `Are you sure you want to deactivate this ad? You will still have access
							to its analytics, but it will stop showing in all locations and may
							display an error. You can reactivate it later if needed`}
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
					onClick={() => {
						onSubmit(items?.id, items?.isDeactivate);
					}}
					isDisable={isLoadingDeleted}>
					{isLoadingDeleted && <Spinner color='light' isSmall inButton />}
					{items?.isDeactivate ? 'Reactivate' : 'Deactivate'}
				</Button>
			</ModalFooter>
		</Modal>
	);
};

DeactivateModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
	items: PropTypes.shape({
		id: PropTypes.string.isRequired,
		isDeactivate: PropTypes.bool.isRequired,
	}).isRequired,
	isLoadingDeleted: PropTypes.bool.isRequired,
	onSubmit: PropTypes.func.isRequired,
};

export default DeactivateModal;
