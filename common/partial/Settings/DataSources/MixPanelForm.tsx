import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useFormik } from 'formik';
import classNames from 'classnames';
import * as Yup from 'yup';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Label from '@components/bootstrap/forms/Label';
import Tooltips from '@components/bootstrap/Tooltips';
import CustomSelect from '@components/CustomSelect';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import Alert from '@components/bootstrap/Alert';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import { getDataSourceMixPanelAPI, patchDataSourceMixPanelAPI } from '@lib/api/v2/brand';
import { TMixPanelData } from './types';
import { EXTERNAL_LINKS } from '@common/data/externalLinks';

const validationSchema = Yup.object().shape({
	projectToken: Yup.string().when('type', {
		is: (val: string) => val === '1',
		then: (schema) =>
			schema
				.required('Required')
				.test(
					'not-only-spaces',
					'Invalid project token',
					(value: string) => value?.trim() !== '',
				),
		otherwise: (schema) => schema.notRequired(),
	}),
	username: Yup.string().when('type', {
		is: (val: string) => val === '2',
		then: (schema) =>
			schema
				.required('Required')
				.test(
					'not-only-spaces',
					'Invalid username',
					(value: string) => value?.trim() !== '',
				),
		otherwise: (schema) => schema.notRequired(),
	}),
	password: Yup.string().when('type', {
		is: (val: string) => val === '2',
		then: (schema) =>
			schema
				.required('Required')
				.test(
					'not-only-spaces',
					'Invalid password',
					(value: string) => value?.trim() !== '',
				),
		otherwise: (schema) => schema.notRequired(),
	}),
	projectID: Yup.string().when('type', {
		is: (val: string) => val === '2',
		then: (schema) =>
			schema
				.required('Required')
				.test(
					'not-only-spaces',
					'Invalid project ID',
					(value: any) => value?.trim() !== '',
				),
		otherwise: (schema) => schema.notRequired(),
	}),
	syncFrequency: Yup.string().required('Required'),
});

const MixPanelForm = () => {
	const [showPassword, setShowPassword] = useState(false);
	const [mixpanelDetails, setMixpanelDetails] = useState<TMixPanelData | null>(null);

	const formik = useFormik({
		initialValues: {
			type: '2',
			projectToken: mixpanelDetails?.project_token as string,
			username: mixpanelDetails?.user_name as string,
			password: mixpanelDetails?.password as string,
			projectID: mixpanelDetails?.project_id as string,
			syncFrequency: mixpanelDetails?.sync_frequency,
		},
		validationSchema,
		validateOnBlur: true,
		validateOnChange: true,
		onSubmit(values, { setSubmitting }) {
			const payload: { [key: string]: any } = { sync_frequency: values.syncFrequency };

			if (values.type === '1') {
				payload.auth_type = 1;
				payload.project_token = values.projectToken;
			} else if (values.type === '2') {
				payload.auth_type = 2;
				payload.user_name = values.username;
				payload.password = values.password;
				payload.project_id = values.projectID;
			}
			patchDataSourceMixPanelAPI(payload)
				.then(async (res) => {
					if (res.code === 200) {
						showNotification('Success!', 'Successfully connected!');
					} else {
						showNotification('Error', 'Oops, something went wrong!');
					}
				})
				.catch(() => showNotification('Error', 'Oops, something went wrong!'))
				.finally(() => setSubmitting(false));
		},
	});

	useEffect(() => {
		getDataSourceMixPanelAPI()
			.then((res) => {
				if (res.code === 200 && res.data[0]) {
					setMixpanelDetails(res.data[0]);
					formik.setValues({
						type: res.data[0].auth_type?.toString() ?? '2',
						projectToken: res.data[0].project_token ?? '',
						username: res.data[0].user_name ?? '',
						password: res.data[0].password ?? '',
						projectID: res.data[0].project_id ?? '',
						syncFrequency: res.data[0].sync_frequency ?? '',
					});
				}
			})
			.catch((err) => {
				console.log('Error in get data sources s3 storage v2 api::', err);
			});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div className='row g-4 mt-1'>
			<div className='col-12'>
				<Alert
					borderWidth={1}
					isLight
					color='warning'
					className='bg-l10-warning p-2 border-radius-8'>
					<span className='d-flex align-items-start align-items-lg-center gap-2'>
						<Icon className='flex-shrink-0' icon='Info' color='warning' size='lg' />
						<small className='fw-medium text-gray-700'>
							Note: Here’s the{' '}
							<Link
								href={EXTERNAL_LINKS.ANALYTICS_DOCS.MIXPANEL_SERVICE_ACCOUNTS}
								target='_blank'
								className='text-primary text-decoration-none'>
								document
							</Link>{' '}
							to set up the service account. Please ensure you have admin or owner
							access to Mixpanel.
						</small>
					</span>
				</Alert>
			</div>

			<div className='col-12'>
				<div className='row g-4'>
					{formik.values.type === '1' && (
						<div className='col-6'>
							<FormGroup id='projectToken' label='Project token' isRequired>
								<Input
									onChange={formik.handleChange}
									onBlur={formik.handleBlur}
									value={formik.values.projectToken}
									isValid={formik.isValid}
									isTouched={formik.touched.projectToken}
									invalidFeedback={formik.errors.projectToken}
									placeholder='Enter Project token'
									disabled={isReadOnlyField('data_sources')}
								/>
							</FormGroup>
						</div>
					)}

					{formik.values.type === '2' && (
						<>
							<div className='col-6'>
								<FormGroup id='username' label='Username' isRequired>
									<Input
										onChange={formik.handleChange}
										onBlur={formik.handleBlur}
										value={formik.values.username}
										isValid={formik.isValid}
										isTouched={formik.touched.username}
										invalidFeedback={formik.errors.username}
										placeholder='Enter Username'
										disabled={isReadOnlyField('data_sources')}
									/>
								</FormGroup>
							</div>

							<div className='col-6 position-relative'>
								<Icon
									icon='RemoveRedEye'
									className={classNames('eye-icon', {
										'text-primary': showPassword,
										'text-body-tertiary': !showPassword,
									})}
									size='2x'
									forceFamily='material'
									onClick={() => setShowPassword(!showPassword)}
								/>
								<FormGroup label='Secret' isRequired>
									<Input
										id='password'
										type={showPassword ? 'text' : 'password'}
										onChange={formik.handleChange}
										onBlur={formik.handleBlur}
										value={formik.values.password}
										isValid={formik.isValid}
										isTouched={formik.touched.password}
										invalidFeedback={formik.errors.password}
										placeholder='Enter Secret'
										className='padding-right-40'
										disabled={isReadOnlyField('data_sources')}
									/>
								</FormGroup>
							</div>

							<div className='col-6'>
								<FormGroup id='projectID'>
									<Label htmlFor='projectID'>
										Project ID
										<span className='text-danger'>
											{' '}
											*
											<Tooltips
												className='mb-2 ms-1'
												placement='top'
												title='Enter the id of the project where you want to store the data'>
												<Icon
													icon='InfoOutline'
													className='ms-2 fs-5 text-gray-600'
												/>
											</Tooltips>
										</span>
									</Label>
									<Input
										id='projectID'
										onChange={formik.handleChange}
										onBlur={formik.handleBlur}
										value={formik.values.projectID}
										isValid={formik.isValid}
										isTouched={formik.touched.projectID}
										invalidFeedback={formik.errors.projectID}
										placeholder='Enter Project ID'
										disabled={isReadOnlyField('data_sources')}
									/>
								</FormGroup>
							</div>
						</>
					)}

					<div className='col-6'>
						<Label htmlFor='Data Sync Frequency'>
							Data Sync Frequency
							<span className='text-danger'>
								{' '}
								*
								<Tooltips
									className='mb-2 ms-1'
									placement='top'
									title='Defines how often data will sync with your mix panel, ensuring up to date information'>
									<Icon icon='InfoOutline' className='ms-2 fs-5 text-gray-600' />
								</Tooltips>
							</span>
						</Label>
						<CustomSelect
							options={[
								{ value: 'daily', label: 'Daily' },
								{ value: 'weekly', label: 'Weekly' },
								{ value: 'monthly', label: 'Monthly' },
							]}
							placeholder='Select Frequency'
							value={formik.values.syncFrequency ?? ''}
							onChange={(value) => formik.setFieldValue('syncFrequency', value)}
							disabled={isReadOnlyField('data_sources')}
						/>
					</div>
				</div>
			</div>

			<div className='col-12 d-flex justify-content-end'>
				<Button
					type='submit'
					color='primary'
					className='col-auto'
					onClick={() => {
						formik.handleSubmit();
					}}
					isDisable={
						!(formik.isValid && formik.dirty) ||
						formik.isSubmitting ||
						!hasPermission('data_sources', ['create', 'edit'])
					}>
					{formik.isSubmitting && <Spinner color='light' isSmall inButton />}
					Connect and Save
				</Button>
			</div>
		</div>
	);
};

export default MixPanelForm;
