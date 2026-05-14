import React, { FC, useState } from 'react';
import PropTypes from 'prop-types';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import { handleVerifiedSenderRequest } from '@lib/api/whiteLabelEmail';
import showNotification from '@components/extras/showNotification';
import { upsertNotificationProvidersAPI } from '@lib/api/outboundCommunications';

interface IRemoveSenderModalProps {
	id: number;
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	onDeleteSuccess(): void;
	activeTab: any;
	selectProvider: any;
	type?: 'delete' | 'switch';
}

const RemoveSenderModal: FC<IRemoveSenderModalProps> = ({
	id,
	isOpen,
	setIsOpen,
	onDeleteSuccess,
	activeTab,
	selectProvider,
	type = 'delete',
}) => {
	const [isDeleting, setIsDeleting] = useState(false);

	const deleteGenuinSender = () => {
		const query = { id };
		setIsDeleting(true);

		handleVerifiedSenderRequest('delete', {}, query)
			.then((res) => {
				if (res.code === 200) {
					onDeleteSuccess();
					setIsOpen(false);
				}
			})
			.catch((error: any) => {
				showNotification('Error occured while deleting the sender!', error);
			})
			.finally(() => setIsDeleting(false));
	};

	const onClose = () => {
		setIsOpen(false);
		setIsDeleting(false);
	};

	const deleteSender = () => {
		setIsDeleting(true);
		upsertNotificationProvidersAPI({
			[activeTab]: null,
		})
			.then((res) => {
				if (res.code === 200) {
					onDeleteSuccess();
					setIsOpen(false);
				}
			})
			.catch((error: any) => {
				showNotification('Error occured while deleting the sender!', error);
			})
			.finally(() => setIsDeleting(false));
	};

	const deleteMessage =
		activeTab === 'email' && selectProvider === 'Genuin' ? (
			<p className='mb-0'>
				If you delete this sender, all your future emails will be sent from our default
				address: <strong>updates@begenuin.com</strong> until you create a new one.
			</p>
		) : (
			`Are you sure you want to delete this sender? This will
     permanently remove the sender's information.`
		);

	const switchMessage =
		'Once you save a new provider, any existing data related to the current provider will be lost. Are you sure you want to continue?';

	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			titleId='remove-as-moderator-modal'
			isCentered
			isAnimation={false}>
			<ModalHeader setIsOpen={onClose}>
				<ModalTitle tag='h4' className='fw-semibold' id='remove-as-moderator-modal'>
					{type === 'delete' ? 'Delete sender?' : 'Switch service provider?'}
				</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<div className='row'>
					<div className='col-12 my-6'>
						<h5 className='fs-6 fw-semibold'>
							{type === 'delete' ? deleteMessage : switchMessage}
						</h5>
					</div>
				</div>
			</ModalBody>
			<ModalFooter>
				<Button isLink color='primary' isDisable={isDeleting} onClick={onClose}>
					Cancel
				</Button>
				<Button
					color='primary'
					isDisable={isDeleting}
					onClick={selectProvider === 'Genuin' ? deleteGenuinSender : deleteSender}>
					{isDeleting && <Spinner isSmall inButton color='light' />}
					{type === 'delete' ? 'Delete' : 'Continue'}
				</Button>
			</ModalFooter>
		</Modal>
	);
};

RemoveSenderModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
	id: PropTypes.number.isRequired,
	onDeleteSuccess: PropTypes.func.isRequired,
};

export default RemoveSenderModal;
