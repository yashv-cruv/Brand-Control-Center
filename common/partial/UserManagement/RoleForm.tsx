import React, { FC } from 'react';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Textarea from '@components/bootstrap/forms/Textarea';
import { FormikProps } from 'formik';

interface RoleFormProps {
	formik: FormikProps<{
		name: string;
		description: string;
	}>;
	isViewOnly?: boolean;
}

const RoleForm: FC<RoleFormProps> = ({ formik, isViewOnly }) => {
	return (
		<>
			<div className='col-md-12 mb-3'>
				<FormGroup
					id='name'
					label='Role Name'
					currentCharLength={formik.values.name.length}
					charLength={50}
					isRequired>
					<Input
						type='text'
						name='name'
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.name}
						isValid={formik.isValid}
						isTouched={formik.touched.name}
						invalidFeedback={formik.errors.name}
						placeholder='Enter Title'
						disabled={isViewOnly}
					/>
				</FormGroup>
			</div>
			<div className='col-md-12 mb-3'>
				<FormGroup
					id='description'
					label='Description'
					currentCharLength={formik.values.description.length}
					charLength={160}
					isRequired>
					<Textarea
						name='description'
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.description}
						isValid={formik.isValid}
						isTouched={formik.touched.description}
						invalidFeedback={formik.errors.description}
						placeholder='Enter Description'
						disabled={isViewOnly}
					/>
				</FormGroup>
			</div>
		</>
	);
};

export default RoleForm;
