import React, { useState } from 'react';
import * as Yup from 'yup';
import Button from '@components/bootstrap/Button';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import { useFormik } from 'formik';
import { createVariablesAPI } from '@lib/api/placement';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import Icon from '@components/icon/Icon';
import { variableRegex } from '@lib/regex';

interface IAddVariableModalProps {
	isOpen: boolean;
	setIsOpen: (arg: boolean) => void;
	onResponse: () => void;
}

const AddVariableModal = ({ isOpen, setIsOpen, onResponse }: IAddVariableModalProps) => {
	const [isLoading, setIsLoading] = useState(false);
	const validationSchema = Yup.object({
		variableName: Yup.string()
			.matches(
				variableRegex,
				'Must start with a letter, can contain letters, numbers, or underscores',
			)
			.min(3, 'Variable must be between 3 to 25 characters.')
			.max(25, 'Variable must be between 3 to 25 characters.')
			.required('Required'),
	});
	const formik = useFormik({
		initialValues: {
			variableName: '',
		},
		validationSchema,
		validateOnChange: true,
		validateOnMount: true,
		validateOnBlur: true,
		enableReinitialize: true,
		onSubmit: (values: any) => {
			const payload = {
				variable: values.variableName,
			};
			setIsLoading(true);
			createVariablesAPI(payload)
				.then((res) => {
					if (res.code === 200) {
						showNotification(
							<>
								<Icon icon='Check' color='success' size='lg' className='me-2' />{' '}
								{res.message}
							</>,
							'',
						);
					}
					formik.resetForm();
					onResponse();
				})
				.catch((error) => console.log('ERROR', error))
				.finally(() => {
					setIsLoading(false);
					setIsOpen(false);
				});
		},
	});

	return (
		<Modal
			isOpen={isOpen}
			setIsOpen={setIsOpen}
			titleId='create-variable'
			isCentered
			isAnimation={false}>
			<ModalHeader setIsOpen={setIsOpen}>
				<ModalTitle id='create-variable' className='fw-semibold'>
					Create Variable
				</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<FormGroup
					id='variableName'
					label='Variable Name'
					currentCharLength={formik.values.variableName?.length || 0}
					charLength={25}
					isRequired>
					<Input
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.variableName}
						isValid={formik.isValid}
						// @ts-ignore
						isTouched={formik.touched.variableName}
						// @ts-ignore
						invalidFeedback={formik.errors.variableName}
						validFeedback='Looks good!'
						autoFocus
					/>
				</FormGroup>
			</ModalBody>
			<ModalFooter>
				<Button isLink color='primary' onClick={() => setIsOpen(false)}>
					Cancel
				</Button>
				<Button
					color='primary'
					onClick={formik.handleSubmit}
					isDisable={!formik.isValid || isLoading}>
					{isLoading && <Spinner isSmall className='me-2' />}
					Submit
				</Button>
			</ModalFooter>
		</Modal>
	);
};

export default AddVariableModal;
