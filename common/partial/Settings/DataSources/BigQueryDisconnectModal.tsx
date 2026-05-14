import React, { useState } from 'react';
import Button from '@components/bootstrap/Button';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Spinner from '@components/bootstrap/Spinner';
import { removedBigQueryDetailsAPI } from '@lib/api/settings';
import showNotification from '@components/extras/showNotification';

interface IBigQueryDisconnectModal {
	isOpen: boolean;
	setIsOpen: (arg: boolean) => void;
	callbackAPI: () => void;
}

const BigQueryDisconnectModal = ({ isOpen, setIsOpen, callbackAPI }: IBigQueryDisconnectModal) => {
	const [isSubmitting, setIsSubmitting] = useState(false);

	const handleDisconnect = async () => {
		setIsSubmitting(true);
		removedBigQueryDetailsAPI()
			.then(async (data) => {
				if (data.code === 200) {
					await callbackAPI();
					showNotification(
						'Data set disconnected successfully',
						'Your BigQuery account has been successfully disconnected. You can reconnect at any time.',
					);
				}
			})
			.catch(() => {
				showNotification(
					'Data set could not be disconnected',
					'There was an error disconnecting your BigQuery account. Please try again or check your connection settings.',
				);
			})
			.finally(() => {
				setIsSubmitting(false);
				setIsOpen(false);
			});
	};

	return (
		<Modal
			isOpen={isOpen}
			setIsOpen={() => setIsOpen(false)}
			titleId='diconnect-bigquery'
			isStaticBackdrop={isSubmitting}
			isCentered
			isAnimation={false}>
			<ModalHeader
				className='align-items-start'
				setIsOpen={() => (isSubmitting ? null : setIsOpen(false))}>
				<ModalTitle id='connect-storage' className='fw-semibold'>
					Are you sure you want to disconnect from your BigQuery account?
				</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<div className='row'>
					<div className='col-12'>
						<p className='text-black'>
							Disconnecting will remove access to your BigQuery account, which may
							impact data analysis and queries. This action cannot be undone.
						</p>
					</div>
				</div>
			</ModalBody>
			<ModalFooter>
				<Button
					color='primary'
					isLink
					isDisable={isSubmitting}
					onClick={() => setIsOpen(false)}>
					Cancel
				</Button>
				<Button color='primary' isDisable={isSubmitting} onClick={handleDisconnect}>
					{isSubmitting && <Spinner isSmall inButton />}
					Disconnect
				</Button>
			</ModalFooter>
		</Modal>
	);
};

export default BigQueryDisconnectModal;
