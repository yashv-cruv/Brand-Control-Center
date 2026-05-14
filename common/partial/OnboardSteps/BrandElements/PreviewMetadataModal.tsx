import React, { FC } from 'react';
import PropTypes from 'prop-types';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Card, { CardBody } from '@components/bootstrap/Card';

interface IPreviewMetadataModal {
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	brandURL?: string;
	metaImage?: string;
	title?: string;
	description?: string;
}

const PreviewMetadataModal: FC<IPreviewMetadataModal> = ({
	isOpen,
	setIsOpen,
	brandURL,
	metaImage,
	title,
	description,
}) => {
	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			titleId='preview-metadata-modal'
			isCentered
			isAnimation={false}>
			<ModalHeader setIsOpen={setIsOpen}>
				<ModalTitle id='preview-metadata-modal' tag='h4' className='fw-semibold'>
					Preview Metadata
				</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<Card shadow='none' className='bg-gray-100 rounded-1 mt-3 mb-0'>
					<div
						className='d-flex bg-info-subtle overflow-hidden text-center align-items-center justify-content-center rounded-top-1 w-100'
						style={{
							height: '152px',
						}}>
						{metaImage ? (
							<>
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src={metaImage}
									alt='post_img'
									className='w-100 h-100 object-fit-cover'
								/>
							</>
						) : (
							<h6>Preview Thumbnail</h6>
						)}
					</div>

					<CardBody>
						<div className='row'>
							<div className='col-12 mb-2 text-wrap'>
								<p className='text-gray-800 fw-medium m-0'>{brandURL}</p>
							</div>
							<div className='col-12 mb-2'>
								<p className='fs-5 fw-semibold text-wrap text-gray-900 m-0'>
									{title}
								</p>
							</div>
							<div className='col-12'>
								<p className='small text-wrap m-0 text-gray-700'>{description}</p>
							</div>
						</div>
					</CardBody>
				</Card>
			</ModalBody>
			<ModalFooter className='p-0'> </ModalFooter>
		</Modal>
	);
};

PreviewMetadataModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
	brandURL: PropTypes.string,
	metaImage: PropTypes.string,
	title: PropTypes.string,
	description: PropTypes.string,
};

export default PreviewMetadataModal;
