import PropTypes from 'prop-types';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';

interface IGroupPinLimitReached {
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	pinGoup: () => void;
	isLoading: boolean;
}

const GroupPinLimitReached = ({ isOpen, setIsOpen, pinGoup, isLoading }: IGroupPinLimitReached) => {
	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			titleId='group-pin-limit-exceeds-modal'
			isAnimation={false}>
			<ModalHeader setIsOpen={setIsOpen} className='align-items-start px-4 pt-4'>
				<ModalTitle
					tag='h4'
					className='fw-semibold mt-2 text-black fs-18px'
					id='group-pin-limit-exceeds-modal'>
					Pin limit reached
				</ModalTitle>
			</ModalHeader>
			<ModalBody className='px-4'>
				<div className='row'>
					<div className='col-12 my-6'>
						<h5 className='fs-6 fw-medium text-black'>
							You can only pin up to 2 groups on your community. Pinning this group
							will replace your oldest pinned group.
						</h5>
					</div>
				</div>
			</ModalBody>
			<ModalFooter>
				<Button
					isLink
					color='primary'
					isDisable={isLoading}
					onClick={() => setIsOpen(false)}>
					Cancel
				</Button>
				<Button color='primary' isDisable={isLoading} onClick={pinGoup}>
					{isLoading && <Spinner color='light' isSmall inButton />}
					Pin
				</Button>
			</ModalFooter>
		</Modal>
	);
};

GroupPinLimitReached.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};

export default GroupPinLimitReached;
