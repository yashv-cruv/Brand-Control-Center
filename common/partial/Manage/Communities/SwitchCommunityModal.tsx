import React, { FC } from 'react';
import PropTypes from 'prop-types';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';

interface ISwitchCommunityProps {
	type: 1 | 2;
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	onSwitch(type: 1 | 2): void;
}

const SwitchCommunityModal: FC<ISwitchCommunityProps> = ({ type, isOpen, setIsOpen, onSwitch }) => {
	const communityType = type === 1 ? 'Public' : 'Private';

	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			titleId='switch-community-modal'
			isCentered
			isAnimation={false}>
			<ModalHeader setIsOpen={setIsOpen}>
				<ModalTitle tag='h4' className='fw-semibold' id='switch-community-modal'>
					{communityType === 'Private'
						? 'Are you sure you want to continue?'
						: `Switch community to ${communityType}?`}
				</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<div className='row'>
					<div className='col-12 my-6'>
						<h5 className='fs-6 fw-semibold'>
							{communityType === 'Private'
								? `Making this community ${communityType.toLowerCase()} will remove all videos from any existing embeds.`
								: 'All users who request to join the community will automatically be added.'}
						</h5>
					</div>
				</div>
			</ModalBody>
			<ModalFooter>
				<Button
					isLink
					color='primary'
					onClick={() => {
						setIsOpen(false);
						onSwitch(type === 1 ? 2 : 1);
					}}>
					Cancel
				</Button>
				<Button
					color='primary'
					onClick={() => {
						setIsOpen(false);
						onSwitch(type);
					}}>
					Switch to {communityType}
				</Button>
			</ModalFooter>
		</Modal>
	);
};

SwitchCommunityModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};

export default SwitchCommunityModal;
