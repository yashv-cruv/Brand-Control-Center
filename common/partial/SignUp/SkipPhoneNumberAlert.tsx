import Button from '@components/bootstrap/Button';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Spinner from '@components/bootstrap/Spinner';
import { FormikHandlers } from 'formik';
import { FC } from 'react';

interface ISkipPhoneNumberAlertProps {
	show: boolean;
	username: string;
	formik: FormikHandlers | any;
	isLoading: boolean;
	setIsOpen: (e: boolean) => void;
	isModalOpen?: boolean | undefined;
}

const SkipPhoneNumberAlert: FC<ISkipPhoneNumberAlertProps> = ({
	show,
	username,
	formik,
	isLoading,
	setIsOpen,
	isModalOpen,
}) => {
	return (
		<>
			<Modal
				isOpen={show && isModalOpen}
				setIsOpen={setIsOpen}
				size='sm'
				isCentered
				isAnimation={false}
				isStaticBackdrop
				titleId='skip_phone_number'>
				<ModalHeader className='justify-content-center'>
					<ModalTitle id='skip_phone_number'>Skip phone number?</ModalTitle>
				</ModalHeader>
				<ModalBody className='text-center'>
					<p>
						You won&apos;t be able to Login in to Genuin App with @{username} if you
						don&apos;t enter your phone number here.{' '}
					</p>
					<p>You can change this later in Brand Control Center on Desktop</p>
				</ModalBody>
				<ModalFooter className='justify-content-center gap-2'>
					<Button
						color='dark'
						type='button'
						onClick={() => setIsOpen(false)}
						isDisable={isLoading}>
						Cancel
					</Button>

					<Button
						isOutline
						color='dark'
						type='button'
						isDisable={isLoading}
						onClick={() => {
							// Call handleSubmit with a callback function
							formik.handleSubmit(() => {
								// After form submission is completed, set the field value
								formik.setFieldValue('brand_profile_phone_number', '');
							});
						}}>
						Skip
						{isLoading && <Spinner className='ms-2' isSmall />}
					</Button>
				</ModalFooter>
			</Modal>
			{!isModalOpen && show && (
				<div
					className='bg-white position-absolute py-4 rounded-1 text-center px-5 z-1 w-100 start-0 end-0'
					style={{ height: 'calc(100% - 13px)' }}>
					<p>
						You won&apos;t be able to Login in to Genuin App with @{username} if you
						don&apos;t enter your phone number here.{' '}
					</p>
					<p>You can change this later in Brand Control Center on Desktop</p>
					<Button
						color='dark'
						type='button'
						onClick={() => setIsOpen(false)}
						className='me-3'
						isDisable={isLoading}>
						Cancel
					</Button>

					<Button
						isOutline
						color='dark'
						type='button'
						isDisable={isLoading}
						onClick={() => {
							formik.setFieldValue('brand_profile_phone_number', '');
							formik.handleSubmit();
						}}>
						Skip
						{isLoading && <Spinner className='ms-2' isSmall />}
					</Button>
				</div>
			)}
		</>
	);
};

export default SkipPhoneNumberAlert;
