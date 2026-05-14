import React, { useState } from 'react';
import * as Yup from 'yup';
import Button from '@components/bootstrap/Button';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Spinner from '@components/bootstrap/Spinner';
import { useOptionsStore } from '@providers/store';
import { postTermsAcceptAPI } from '@lib/api/v2/agreement';
import Input from '@components/bootstrap/forms/Input';
import { useFormik } from 'formik';
import FormGroup from '@components/bootstrap/forms/FormGroup';

interface IAgreementPreviewModal {
	isOpen: boolean;
	setIsOpen: (open: boolean) => void;
}

const AgreementPreviewModal = ({ isOpen, setIsOpen }: IAgreementPreviewModal) => {
	const { brand, updateBrandInfoGlobally } = useOptionsStore();
	const [isAccepting, setIsAccepting] = useState(false);

	const formik = useFormik({
		initialValues: { address: '' },
		validationSchema: Yup.object({
			address: Yup.string()
				.required('Required')
				.min(3, 'Address must be between 3 to 500 characters.')
				.max(500, 'Address must be between 3 to 500 characters.'),
		}),
		onSubmit: (values) => {
			const payload = {
				address: values.address,
			};
			setIsAccepting(true);
			postTermsAcceptAPI(payload)
				.then((res) => {
					if (res) {
						setIsOpen(false);
						updateBrandInfoGlobally({ termsDetail: res.data });
					}
				})
				.catch((err: any) => {
					console.log('Terms Accept Api Error::', err);
				})
				.finally(() => setIsAccepting(false));
		},
	});

	return (
		<Modal
			escKey={false}
			isClose={brand?.terms_detail !== null}
			isOpen={isOpen}
			setIsOpen={setIsOpen}
			id='agreement-preview-modal'
			isAnimation={false}
			isScrollable
			isCentered
			size='xl'>
			<ModalHeader className='border-bottom'>
				<ModalTitle id='agreement-preview-modal' className='fw-semibold'>
					Agreement Preview
				</ModalTitle>
			</ModalHeader>
			<ModalBody
				className='pb-0 user-select-none'
				style={{ minHeight: `calc(100vh - 230px)` }}>
				<iframe
					src={process.env.NEXT_PUBLIC_GEN_SERVICE_AGREEMENT_URL}
					title='service-agreement'
					className='w-100'
					style={{ minHeight: 'inherit' }}>
					Failed to load!
				</iframe>
			</ModalBody>
			<ModalFooter
				className='border-top d-flex flex-nowrap gap-2'
				style={{
					alignItems: !formik.isValid ? 'center' : 'end',
				}}>
				<FormGroup id='address' label='Address' isRequired className='w-100'>
					<Input
						name='address'
						onChange={formik.handleChange}
						value={formik.values.address}
						isValid={formik.isValid}
						isTouched={formik.touched.address}
						invalidFeedback={formik.errors.address}
						onBlur={formik.handleBlur}
						placeholder='Enter address'
					/>
				</FormGroup>
				<Button
					style={{
						width: 120,
					}}
					color='primary'
					isDisable={isAccepting || !formik.isValid || !formik.dirty}
					onClick={formik.handleSubmit}>
					{isAccepting && <Spinner isSmall inButton />}
					Accept
				</Button>
			</ModalFooter>
		</Modal>
	);
};

export default AgreementPreviewModal;
