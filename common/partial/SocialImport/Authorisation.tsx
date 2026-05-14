import React, { FC, useEffect } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import classNames from 'classnames';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Checks from '@components/bootstrap/forms/Checks';
import CustomSelect from '@components/CustomSelect';
import { TAuthorisationFormValues } from './type';

/* ---------------------------------------------------------------------- */
/* Default Query Parameter Values                                         */
/* ---------------------------------------------------------------------- */
export const initialAuthorisationValues = {
	is_authorisation_available: false,
	authorization: {
		type: 'basic',
		username: '',
		password: '',
		token: '',
	},
};

/* ---------------------------------------------------------------------- */
/* Validation Schema                                                      */
/* ---------------------------------------------------------------------- */
const authorisationValidationSchema = Yup.object({
	is_authorisation_available: Yup.boolean(),
	authorization: Yup.object().when('is_authorisation_available', {
		is: true,
		then: (schema) =>
			schema.shape({
				type: Yup.string().required(),
				username: Yup.string().when('type', {
					is: 'basic',
					then: (s) => s.required('Username is required'),
					otherwise: (s) => s.notRequired(),
				}),
				password: Yup.string().when('type', {
					is: 'basic',
					then: (s) => s.required('Password is required'),
					otherwise: (s) => s.notRequired(),
				}),
				token: Yup.string().when('type', {
					is: 'bearer',
					then: (s) => s.required('Token is required'),
					otherwise: (s) => s.notRequired(),
				}),
			}),
		otherwise: (schema) => schema.notRequired(),
	}),
});

interface Props {
	onChange?: (values: TAuthorisationFormValues) => void;
	onError?: (hasError: boolean) => void;
	initialSetValues?: TAuthorisationFormValues;
	isDisable?: boolean;
	urlIsExist?: boolean;
}

const Authorisation: FC<Props> = ({
	onChange,
	onError,
	initialSetValues,
	isDisable,
	urlIsExist,
}) => {
	/* ---------------------------------------------------------------------- */
	/* Formik Initialization                                                  */
	/* ---------------------------------------------------------------------- */
	const formik = useFormik<TAuthorisationFormValues>({
		initialValues: initialSetValues || initialAuthorisationValues,
		enableReinitialize: true,
		validationSchema: authorisationValidationSchema,
		onSubmit: (values) => {
			const payload = {
				is_authorisation_available: values.is_authorisation_available,
				authorization: {
					type: values.authorization.type,
					...(values.authorization.type === 'basic' && {
						username: values.authorization.username,
						password: values.authorization.password,
					}),
					...(values.authorization.type === 'bearer' && {
						token: values.authorization.token,
					}),
				},
			};
			onChange?.(payload);
		},
	});

	/* ---------------------------------------------------------------------- */
	/* Propagate validation errors to parent                                  */
	/* ---------------------------------------------------------------------- */
	useEffect(() => {
		const hasError = Object.keys(formik.errors).length > 0;
		onError?.(hasError);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [formik.errors]);

	/* ---------------------------------------------------------------------- */
	/* if URL is not exist while auto false toggle                            */
	/* ---------------------------------------------------------------------- */
	useEffect(() => {
		if (!urlIsExist && formik.values.is_authorisation_available) {
			formik.setFieldValue('is_authorisation_available', false);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [urlIsExist]);

	/* ---------------------------------------------------------------------- */
	/* Trigger Initial Submit                                                 */
	/* ---------------------------------------------------------------------- */
	useEffect(() => {
		formik.submitForm();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div className='border border-gray-300 border-radius-12 position-relative'>
			{/* ----------------- Authorisation + Toggle ---------------- */}
			<div
				className={classNames(
					'd-flex align-items-center justify-content-between bg-gray-100 p-3 py-2 ',
					{
						'rounded-top-2': formik.values.is_authorisation_available,
						'rounded-2': !formik.values.is_authorisation_available,
					},
				)}>
				<p className='fs-14px fw-semibold mb-0'>Authorization</p>

				{/* Toggle switch to enable / disable query parameters */}
				<Checks
					id='isAuthorisationAvailable'
					name='is_authorisation_available'
					type='switch'
					checked={formik.values.is_authorisation_available}
					className='w-40px h-24px cursor-pointer'
					onChange={async (e: React.ChangeEvent<HTMLInputElement>) => {
						await formik.setFieldValue('is_authorisation_available', e.target.checked);
						formik.handleSubmit();
					}}
					disabled={isDisable}
				/>
			</div>

			{/* ----------------- Authorisation (Visible only when enabled)  ---------------- */}
			{formik.values.is_authorisation_available && (
				<>
					{/* ---------------------------- Authorisation ---------------------------- */}
					<div className='p-3 row'>
						<div
							className={classNames('col-4', {
								'col-4': formik.values?.authorization?.type === 'basic',
								'col-6': formik.values?.authorization?.type === 'bearer',
							})}>
							{/* Static key field for Authorisation */}
							<FormGroup id='pageKey' label='Auth type' isRequired>
								<CustomSelect
									options={[
										{ label: 'Basic Auth', value: 'basic' },
										{ label: 'Bearer Token', value: 'bearer' },
									]}
									placeholder='Select type'
									value={formik?.values?.authorization?.type}
									onChange={(value) => {
										formik.setFieldValue('authorization.type', value || '');
									}}
									onBlur={formik.handleSubmit}
									showSelected
									inputStyle={{ minWidth: '100px' }}
									defaultValue='basic'
								/>
							</FormGroup>
						</div>

						{formik.values?.authorization?.type === 'basic' && (
							<>
								<div className='col-4'>
									{/* username */}
									<FormGroup id='username' label='Username' isRequired>
										<Input
											id='username'
											name='authorization.username'
											value={formik?.values?.authorization?.username || ''}
											onChange={formik.handleChange}
											onBlur={formik.handleSubmit}
											type='text'
											placeholder='Enter Username'
											isValid={
												formik.touched.authorization &&
												!formik.errors?.authorization?.username
											}
											invalidFeedback={
												formik.errors?.authorization?.username as string
											}
										/>
									</FormGroup>
								</div>

								<div className='col-4'>
									{/* password */}
									<FormGroup id='password' label='Password' isRequired>
										<Input
											id='password'
											name='authorization.password'
											value={formik?.values?.authorization?.password || ''}
											onChange={formik.handleChange}
											onBlur={formik.handleSubmit}
											type='text'
											placeholder='Enter Password'
											isValid={
												formik.touched.authorization &&
												!formik.errors?.authorization?.password
											}
											invalidFeedback={
												formik.errors?.authorization?.password as string
											}
										/>
									</FormGroup>
								</div>
							</>
						)}

						{formik.values?.authorization?.type === 'bearer' && (
							<div className='col-6'>
								<FormGroup id='token' label='Token' isRequired>
									<Input
										id='token'
										name='authorization.token'
										value={formik?.values?.authorization?.token || ''}
										onChange={formik.handleChange}
										onBlur={formik.handleSubmit}
										type='text'
										placeholder='token'
										isValid={
											formik.touched.authorization &&
											!formik.errors?.authorization?.token
										}
										invalidFeedback={
											formik.errors?.authorization?.token as string
										}
									/>
								</FormGroup>
							</div>
						)}
					</div>
				</>
			)}
		</div>
	);
};

export default Authorisation;
