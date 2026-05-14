import React, { FC } from 'react';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';

export type ConflictType = 'placements' | 'embeds' | 'both';

const CONFLICT_CONTENT: Record<ConflictType, { title: string; message: React.ReactNode }> = {
	both: {
		title: 'Placements/Embeds Already Assigned',
		message: (
			<>
				<p>
					Some of the selected placements and embeds are already assigned to another
					preset. A placement/embed can only belong to{' '}
					<span className='fw-medium'>one preset at a time.</span>
				</p>
				<p>
					If you continue, they will be removed from their current preset and assigned to
					this one.
				</p>
			</>
		),
	},
	placements: {
		title: 'Placements Already Assigned',
		message: (
			<>
				<p>
					Some of the selected placements are already assigned to another preset. A
					placement can only belong to{' '}
					<span className='fw-medium'>one preset at a time.</span>
				</p>
				<p>
					If you continue, they will be removed from their current preset and assigned to
					this one.
				</p>
			</>
		),
	},
	embeds: {
		title: 'Embeds Already Assigned',
		message: (
			<>
				<p>
					Some of the selected embeds are already assigned to another preset. An embed can
					only belong to <span className='fw-medium'>one preset at a time.</span>
				</p>
				<p>
					If you continue, they will be removed from their current preset and assigned to
					this one.
				</p>
			</>
		),
	},
};

interface IAdPlacementConflictModal {
	isOpen: boolean;
	conflictType: ConflictType;
	onClose: () => void;
	onConfirm: () => void;
}

const AdPlacementConflictModal: FC<IAdPlacementConflictModal> = ({
	isOpen,
	conflictType,
	onClose,
	onConfirm,
}) => {
	const { title, message } = CONFLICT_CONTENT[conflictType];

	return (
		<Modal
			setIsOpen={onClose}
			isOpen={isOpen}
			isCentered
			titleId='ad-placement-conflict-modal'
			isAnimation={false}
			isClose={false}
			escKey={false}>
			<ModalHeader setIsOpen={onClose} className='align-items-start px-4 pt-4'>
				<ModalTitle
					tag='h4'
					className='fw-semibold mt-2 text-black fs-18px'
					id='ad-placement-conflict-modal'>
					{title}
				</ModalTitle>
			</ModalHeader>
			<ModalBody className='px-4'>{message}</ModalBody>
			<ModalFooter>
				<Button isLink color='primary' onClick={onClose}>
					Cancel
				</Button>
				<Button color='primary' onClick={onConfirm}>
					Confirm & Apply
				</Button>
			</ModalFooter>
		</Modal>
	);
};

export default AdPlacementConflictModal;
