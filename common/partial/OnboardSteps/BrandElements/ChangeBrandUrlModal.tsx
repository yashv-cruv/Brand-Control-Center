import React, { FC } from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Alert from '@components/bootstrap/Alert';
import Button from '@components/bootstrap/Button';

interface IChangeBrandUrlModal {
	brandURL: string;
	isOpen: boolean;
	setIsOpen: (val: boolean) => void;
	handleUrlChange: any;
}

const ChangeBrandUrlModal: FC<IChangeBrandUrlModal> = ({
	brandURL,
	isOpen,
	setIsOpen,
	handleUrlChange,
}) => {
	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			titleId='change-brand-url-modal'
			isCentered
			size='lg'
			isAnimation={false}>
			<div className='p-5'>
				<ModalHeader setIsOpen={setIsOpen}>
					<ModalTitle id='change-brand-url-modal' tag='h4' className='fw-semibold'>
						Change Brand URL
					</ModalTitle>
				</ModalHeader>
				<ModalBody>
					<div className='row'>
						<div className='col-12'>
							<p className='text-black fs-16px fw-medium'>
								Are you sure you want to change the brand URL? If you make this
								change, your brand assets will be deleted and you will need to re
								enter it.
							</p>
						</div>
						<div className='col-12'>
							<Alert
								color='light'
								isLight
								borderWidth={0}
								className='fw-medium small bg-l50-light'>
								Current Website URL :
								<Link
									className='text-primary text-decoration-none fw-semibold ms-2 wb-break-all'
									rel='noreferrer'
									target='_blank'
									href={brandURL}>
									{brandURL}
								</Link>
							</Alert>
						</div>
					</div>
				</ModalBody>
				<ModalFooter>
					<Button
						color='primary'
						isLink
						onClick={() => {
							handleUrlChange();
						}}>
						Change URL
					</Button>
					<Button color='primary' onClick={() => setIsOpen(false)}>
						Keep URL
					</Button>
				</ModalFooter>
			</div>
		</Modal>
	);
};

ChangeBrandUrlModal.propTypes = {
	brandURL: PropTypes.string.isRequired,
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
	handleUrlChange: PropTypes.func.isRequired,
};

export default ChangeBrandUrlModal;
