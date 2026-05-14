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

interface IDeleteCommunityProps {
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	onDelete: (id: string[]) => void;
	deleteCategory: { name: string; id: string };
	isSubmitLoading?: boolean;
	noOfCategories?: number;
}

const DeleteCategoryModal: FC<IDeleteCommunityProps> = ({
	isOpen,
	setIsOpen,
	onDelete,
	deleteCategory,
	isSubmitLoading,
	noOfCategories = 0,
}) => {
	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			titleId='delete-community-modal'
			isCentered
			isAnimation={false}>
			<ModalHeader setIsOpen={setIsOpen} className='align-items-start p-4'>
				{noOfCategories > 3 && (
					<ModalTitle tag='h4' className='fw-semibold' id='delete-community-modal'>
						Are you sure you want to delete this category?
					</ModalTitle>
				)}
				{noOfCategories <= 3 && (
					<ModalTitle tag='h4' className='fw-semibold' id='delete-community-modal'>
						Cannot delete this category {deleteCategory.name}
					</ModalTitle>
				)}
			</ModalHeader>
			<ModalBody className='px-4'>
				<div className='row'>
					<div className='col-12 my-6'>
						{noOfCategories > 3 && (
							<p className='fs-6 fw-medium'>
								Deleting this {deleteCategory.name} will stop ongoing and scheduled
								content creation associated with it. This action cannot be undone.
							</p>
						)}
						{noOfCategories <= 3 && (
							<p className='fs-6 fw-medium'>
								You need to have a minimum of 3 categories for creating content.
								Please add a new category before removing this one.
							</p>
						)}
					</div>
				</div>
			</ModalBody>
			<>
				{noOfCategories > 3 && (
					<ModalFooter className='px-4'>
						<Button
							isLink
							color='primary'
							onClick={() => setIsOpen(false)}
							isDisable={isSubmitLoading}>
							Cancel
						</Button>
						<Button
							color='primary'
							onClick={() => onDelete([deleteCategory.id])}
							isDisable={isSubmitLoading}>
							{isSubmitLoading && <Spinner color='light' isSmall inButton />}
							Delete
						</Button>
					</ModalFooter>
				)}
				{noOfCategories <= 3 && (
					<ModalFooter className='px-4'>
						<Button color='primary' onClick={() => setIsOpen(false)}>
							Ok
						</Button>
					</ModalFooter>
				)}
			</>
		</Modal>
	);
};
DeleteCategoryModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
	onDelete: PropTypes.func.isRequired,
	deleteCategory: PropTypes.shape({
		name: PropTypes.string.isRequired,
		id: PropTypes.string.isRequired,
	}).isRequired,
	isSubmitLoading: PropTypes.bool,
};

export default DeleteCategoryModal;
