import PropTypes from 'prop-types';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';

interface IProps {
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	onSwitch(): void;
}

const GroupPrivacySwitchModal = ({ isOpen, setIsOpen, onSwitch }: IProps) => {
	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			titleId='group-privacy-switch-modal'
			isCentered
			isAnimation={false}>
			<ModalHeader setIsOpen={setIsOpen}>
				<ModalTitle tag='h4' className='fw-semibold' id='group-privacy-switch-modal'>
					Are you sure you want to continue?
				</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<div className='row'>
					<div className='col-12 my-6'>
						<h5 className='fs-6 fw-semibold'>
							Changing to Group Members Only will remove all videos from any existing
							embeds.
						</h5>
					</div>
				</div>
			</ModalBody>
			<ModalFooter>
				<Button isLink color='primary' onClick={() => setIsOpen(false)}>
					Cancel
				</Button>
				<Button
					color='primary'
					onClick={() => {
						onSwitch();
						setIsOpen(false);
					}}>
					Continue
				</Button>
			</ModalFooter>
		</Modal>
	);
};

GroupPrivacySwitchModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};

export default GroupPrivacySwitchModal;
