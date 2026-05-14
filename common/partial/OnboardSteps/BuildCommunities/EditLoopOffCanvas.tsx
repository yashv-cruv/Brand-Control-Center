import React, { useState } from 'react';
import { FormikProps, useFormik } from 'formik';
import * as Yup from 'yup';
import Button from '@components/bootstrap/Button';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Textarea from '@components/bootstrap/forms/Textarea';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import { isReadOnlyField } from '@common/function/permissionUtils';
import { updateLoopDetailsAPI } from './api';
import { useBuildCommunitiesStore } from './store';

type TFormValues = {
	name: string;
	description: string;
};

type TLoopDetails = {
	id: string;
	name: string;
	description: string;
};

interface IEditLoopProps {
	details: TLoopDetails;
	isDrawerOpen: boolean;
	setIsDrawerOpen: (isOpen: boolean) => void;
}

const EditLoopOffCanvas = ({ details, isDrawerOpen, setIsDrawerOpen }: IEditLoopProps) => {
	const { updateLoopDetails } = useBuildCommunitiesStore((state) => ({
		updateLoopDetails: state.updateLoopDetails,
	}));

	const [isSubmitting, setIsSubmitting] = useState(false);

	const validationSchema = Yup.object({
		name: Yup.string()
			.required('Required')
			.max(40, 'Name is too long')
			.test('not-only-spaces', 'Invalid loop name', (value: string) => value?.trim() !== ''),
		description: Yup.string()
			.required('Required')
			.max(300, 'Description is too long')
			.test(
				'not-only-spaces',
				'Invalid loop description',
				(value: string) => value?.trim() !== '',
			),
	});

	const formik: FormikProps<TFormValues> = useFormik({
		initialValues: {
			name: details.name,
			description: details.description,
		},
		validationSchema,
		validateOnChange: true,
		validateOnMount: true,
		validateOnBlur: false,
		enableReinitialize: true,
		onSubmit: ({ name, description }: { name: string; description: string }) => {
			setIsSubmitting(true);
			updateLoopDetailsAPI({ id: details.id, name, description })
				.then((data) => {
					if (data?.detail === 'success') {
						updateLoopDetails({ id: details.id, name, description });
						showNotification('Success', 'Group details successfully updated');
					}
				})
				.finally(() => {
					setIsDrawerOpen(false);
					setIsSubmitting(false);
				});
		},
	});

	const onClose = () => {
		formik.handleReset();
		setIsDrawerOpen(false);
	};

	return (
		<OffCanvas
			setOpen={setIsDrawerOpen}
			isOpen={isDrawerOpen}
			titleId='edit-loop-canvas'
			placement='end'>
			<OffCanvasHeader
				setOpen={(e: boolean) => {
					setIsDrawerOpen(e);
					onClose();
				}}>
				<OffCanvasTitle id='edit-loop-canvas' className='fw-semibold text-gray-900'>
					Edit Group
				</OffCanvasTitle>
			</OffCanvasHeader>
			<OffCanvasBody>
				<div className='row'>
					<div className='col-12'>
						<p className='fw-medium text-gray-900'>Group Details</p>
					</div>
				</div>

				<div className='row'>
					<div className='col-12 mb-3'>
						<FormGroup
							className='small'
							id='name'
							label='Group Name'
							currentCharLength={formik.values.name.length}
							charLength={40}
							isRequired>
							<Input
								onChange={formik.handleChange}
								value={formik.values.name}
								isValid={formik.isValid}
								isTouched={formik.touched.name}
								invalidFeedback={formik.errors.name}
								validFeedback='Looks good!'
								placeholder='Enter loop name'
								disabled={isReadOnlyField('activity')}
							/>
						</FormGroup>
					</div>

					<div className='col-12'>
						<FormGroup
							id='description'
							label='Description'
							className='small'
							currentCharLength={formik.values.description.length}
							charLength={300}
							isRequired>
							<Textarea
								onChange={formik.handleChange}
								value={formik.values.description}
								isValid={formik.isValid}
								isTouched={formik.touched.description}
								invalidFeedback={formik.errors.description}
								validFeedback='Looks good!'
								placeholder='Enter description'
								disabled={isReadOnlyField('activity')}
							/>
						</FormGroup>
					</div>
				</div>
			</OffCanvasBody>

			<div className='row m-0'>
				<div className='col-auto p-3 d-flex gap-3'>
					<Button
						color='primary'
						type='button'
						onClick={formik.handleSubmit}
						isDisable={!formik.dirty || isSubmitting}>
						{isSubmitting && <Spinner color='light' isSmall inButton />}
						Save
					</Button>

					<Button color='primary' isLink onClick={onClose} isDisable={isSubmitting}>
						Cancel
					</Button>
				</div>
			</div>
		</OffCanvas>
	);
};

export default EditLoopOffCanvas;
