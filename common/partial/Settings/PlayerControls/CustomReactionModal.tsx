import React, { FC } from 'react';
import PropTypes from 'prop-types';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Textarea from '@components/bootstrap/forms/Textarea';
import { sendCustomReactionEmailAPI } from '@lib/api/onbordingstep';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';

interface IModalProps {
	isOpen: boolean;
	setIsOpen: (val: boolean) => void;
}

const CustomReactionModal: FC<IModalProps> = ({ isOpen, setIsOpen }) => {
	const formik = useFormik({
		initialValues: { description: '' },
		validationSchema: Yup.object({
			description: Yup.string()
				.test(
					'not-only-spaces',
					'Invalid description',
					(value: any) => value?.trim() !== '',
				)
				.optional(),
		}),
		onSubmit: (values, { setSubmitting }) => {
			sendCustomReactionEmailAPI(values.description)
				.then((response) => {
					if (response.code === 200) {
						showNotification(
							'Request Sent',
							'Your request has been sent successfully, our team will contact you shortly',
						);
						setIsOpen(false);
					}
				})
				.catch(() =>
					showNotification('Error', 'Something went wrong. Please try again later.'),
				)
				.finally(() => setSubmitting(false));
		},
	});

	return (
		<Modal
			setIsOpen={() => setIsOpen(false)}
			isOpen={isOpen}
			isCentered
			titleId='custom-reaction-modal'
			isAnimation={false}>
			<ModalHeader setIsOpen={() => setIsOpen(false)} className='align-items-start px-4 pt-4'>
				<ModalTitle
					tag='h3'
					className='fw-semibold text-black mb-2'
					id='custom-reaction-modal'>
					Let's talk!
				</ModalTitle>
			</ModalHeader>
			<ModalBody className='px-4'>
				<div className='row g-3'>
					<FormGroup
						className='col-12'
						id='description'
						label='Tell us more about your use case and needs'>
						<Textarea
							onChange={formik.handleChange}
							onBlur={formik.handleBlur}
							value={formik.values.description}
							isValid={formik.isValid}
							isTouched={formik.touched.description}
							invalidFeedback={formik.errors.description}
							placeholder='Enter description here'
						/>
					</FormGroup>
					<small className='text-gray-600 '>
						By submitting this form, you agree to receive promotional messages from
						Genuin about its products and services. You can unsubscribe at any time by
						clicking on the link at the bottom of our emails.
					</small>
				</div>
			</ModalBody>
			<ModalFooter>
				<Button
					isLink
					color='primary'
					isDisable={formik.isSubmitting}
					onClick={() => setIsOpen(false)}>
					Cancel
				</Button>
				<Button
					color='primary'
					isDisable={formik.isSubmitting || !formik.dirty}
					onClick={formik.handleSubmit}>
					{formik.isSubmitting && <Spinner inButton isSmall />}
					Submit
				</Button>
			</ModalFooter>
		</Modal>
	);
};

CustomReactionModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};

export default CustomReactionModal;
