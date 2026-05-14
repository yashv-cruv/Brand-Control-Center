import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import Alert from '@components/bootstrap/Alert';
import Label from '@components/bootstrap/forms/Label';
import Tooltips from '@components/bootstrap/Tooltips';
import CustomSelect from '@components/CustomSelect';
import Icon from '@components/icon/Icon';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Button from '@components/bootstrap/Button';
import { CustomGoogle } from '@components/icon/svg-icons';
import { initializeGoogleCodeApis } from '@common/partial/CloudStoragePickers/Google';
import {
	addBigQueryDetailsAPI,
	removedBigQueryDetailsAPI,
	updateBigQueryDetailsAPI,
} from '@lib/api/settings';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import { isReadOnlyField } from '@common/function/permissionUtils';
import { getDataSourceBigQueryAPI } from '@lib/api/v2/brand';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
// import BigQueryDisconnectModal from './BigQueryDisconnectModal';
import UploadJsonFileHandler from './UploadJsonFileHandler';
import { TBigQueryDetails } from './types';

const BigQueryForm = () => {
	const [isOpen, setIsOpen] = useState(false);
	const [clientInstance, setClientInstance] = useState(null);
	const [isLoading, setIsLoading] = useState(false);
	const [authCode, setAuthCode] = useState('');
	const [jsonData, setJsonData] = useState<object | null>(null);
	const [bigQueryDetails, setBigQueryDetails] = useState<TBigQueryDetails | null>(null);

	const {
		dataset,
		email,
		sync_frequency: syncFrequency,
		auth_type: authType,
		service_account_id: serviceAccountId,
	} = bigQueryDetails || {};

	const validationSchema = Yup.object().shape({
		dataSetName: Yup.string()
			.required('Required')
			.test('not-only-spaces', 'Invalid Dataset ID', (value: string) => value?.trim() !== '')
			.test('dot-validation', 'Incorrect format', (value: string) => {
				const regex = /^[^.\s]+(\.[^.\s]+)$/;
				return regex.test(value);
			})
			.test('allowed-characters', 'Incorrect format', (value: string) => {
				const allowedCharsRegex = /^[a-zA-Z0-9._-]+$/;
				return allowedCharsRegex.test(value);
			}),
		syncFrequency: Yup.string().required('Required'),
	});

	const formik = useFormik({
		initialValues: {
			dataSetName: dataset,
			syncFrequency: syncFrequency || 'daily',
			authType: authType || 1,
		},
		validationSchema,
		validateOnBlur: true,
		validateOnChange: true,
		enableReinitialize: true,
		onSubmit(values, { setSubmitting }) {
			updateBigQueryDetailsAPI({ sync_frequency: values.syncFrequency })
				.then(async (data) => {
					if (data?.code === 200) {
						showNotification('Success!', 'Settings has been updated successfully');
					}
				})
				.catch(() =>
					showNotification('Error', 'Failed to update settings. Please try again later.'),
				)
				.finally(() => setSubmitting(false));
		},
	});

	const addBigQueryDetails = async () => {
		try {
			setIsLoading(true);
			const payload = {
				auth_type: formik.values.authType,
				dataset: formik.values.dataSetName,
				sync_frequency: formik.values.syncFrequency,
				code: formik.values.authType === 1 ? authCode : '',
				redirect_uri: formik.values.authType === 1 ? window?.location?.origin : '',
				service_account_json: formik.values.authType === 2 ? jsonData : null,
			};
			const filteredPayload = Object.fromEntries(
				Object.entries(payload).filter(([, value]) => value),
			);
			const res = await addBigQueryDetailsAPI(filteredPayload);

			if (res?.code === 200) {
				showNotification(
					'Data set connected',
					`Data set for the email ${res?.data?.email} is connected successfully`,
				);
				setJsonData(null);
			} else {
				showNotification(
					'Data set could not be connected',
					'There was an error connecting your BigQuery account. Please make sure you have the required permissions.',
				);
			}
		} catch (error) {
			showNotification(
				'Data set could not be connected',
				'There was an error connecting your BigQuery account. Please make sure you have the required permissions.',
			);
		} finally {
			setAuthCode('');
			setIsLoading(false);
		}
	};

	useEffect(() => {
		if (authCode) {
			addBigQueryDetails();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [authCode]);

	useEffect(() => {
		initializeGoogleCodeApis(setClientInstance, setAuthCode);
		getDataSourceBigQueryAPI()
			.then((res) => {
				if (res.code === 200) setBigQueryDetails(res.data);
				formik.setFieldValue('dataSetName', res.data?.dataset || '');
				formik.setFieldValue('syncFrequency', res.data?.sync_frequency || 'daily');
				formik.setFieldValue('authType', res.data?.auth_type || 1);
			})
			.catch((err) => {
				console.log('Error in get data sources s3 storage v2 api::', err);
			});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const showUpdateBtn = formik.values.syncFrequency !== syncFrequency;

	return (
		<>
			{/* <BigQueryDisconnectModal
				isOpen={isOpen}
				setIsOpen={setIsOpen}
				callbackAPI={async () => {
					formik.setFieldValue('authType', formik.values.authType);
				}}
			/> */}

			<GenericModal
				isOpen={isOpen}
				config={modalConfigs.disconnectBigQueryAccount}
				onClose={() => setIsOpen(false)}
				onProceed={async () => {
					setIsLoading(true);
					try {
						const data = await removedBigQueryDetailsAPI();
						if (data.code === 200) {
							// await fetchBrandDetails();
							formik.setFieldValue('authType', formik.values.authType);

							showNotification(
								'Data set disconnected successfully',
								'Your BigQuery account has been successfully disconnected. You can reconnect at any time.',
							);
							setIsOpen(false);
						}
					} catch (err) {
						showNotification(
							'Data set could not be disconnected',
							'There was an error disconnecting your BigQuery account. Please try again or check your connection settings.',
						);
					} finally {
						setIsLoading(false);
					}
				}}
			/>

			<div className='row g-4 mt-1'>
				<div className='col-12'>
					<Alert
						borderWidth={1}
						isLight
						color='warning'
						className='bg-l10-warning p-2 border-radius-8'>
						<span className='d-flex align-items-start gap-2'>
							<Icon className='flex-shrink-0' icon='Info' color='warning' size='lg' />
							<small className='fw-medium text-gray-700'>
								{syncFrequency
									? `You can view all data under genuin_data in project_name.dataset_name, which is signed in with the email ID ${email}`
									: 'Please enter the Dataset ID in the format project_name.dataset_name. Also, ensure the user logging in has create, update, and list IAM permissions for both the table and dataset.'}
							</small>
						</span>
					</Alert>
				</div>

				<div className='col-sm-12 col-md-6'>
					<Label htmlFor='Account type'>Account type</Label>
					<CustomSelect
						options={[
							{ value: 1, label: 'User' },
							{ value: 2, label: 'Service' },
						]}
						placeholder='Select account type'
						value={formik.values.authType}
						showSelected
						onChange={(value) => {
							formik.setFieldValue('authType', value);
							if (value === 1) setJsonData(null);
						}}
						disabled={!!dataset || isReadOnlyField('data_sources')}
					/>
				</div>

				<div className='col-sm-12 col-md-6' />

				<div className='col-sm-12 col-md-6'>
					<FormGroup id='dataSetName'>
						<Label htmlFor='dataSetName'>
							Dataset ID
							<span className='text-danger'>
								{' '}
								*
								<Tooltips
									className='mb-2 ms-1'
									placement='top'
									title='Enter the correct Dataset ID for a valid match.'>
									<Icon icon='InfoOutline' className='ms-2 fs-5 text-gray-600' />
								</Tooltips>
							</span>
						</Label>
						{dataset ? (
							<div className='form-control bg-gray-200 user-select-none'>
								<span className='d-flex align-items-center justify-content-between'>
									<span className='flex-grow-1 fw-medium text-truncate'>
										{dataset}
									</span>
									<Icon
										icon='CheckCircle'
										color='primary'
										className='flex-shrink-0 fs-5'
									/>
								</span>
							</div>
						) : (
							<Input
								id='dataSetName'
								className='fw-medium'
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								value={formik.values.dataSetName}
								isValid={formik.isValid}
								isTouched={formik.touched.dataSetName as boolean}
								invalidFeedback={formik.errors.dataSetName as string}
								placeholder='Enter a matching Dataset ID'
								disabled={isReadOnlyField('data_sources')}
							/>
						)}
					</FormGroup>
				</div>
				<div className='col-sm-12 col-md-6'>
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
						value={formik.values.syncFrequency}
						showSelected
						onChange={(value) => formik.setFieldValue('syncFrequency', value)}
						onBlur={() => formik.setFieldTouched('syncFrequency', true)}
						invalidFeedback={
							formik.touched.syncFrequency ? formik.errors.syncFrequency : ''
						}
						disabled={isReadOnlyField('data_sources')}
					/>
				</div>

				{formik.values.authType === 2 && (
					<div className='col-sm-12 col-md-6'>
						<UploadJsonFileHandler
							serviceAccountId={serviceAccountId}
							jsonData={jsonData}
							onJsonUpload={setJsonData}
						/>
					</div>
				)}

				<div className='col-12 d-flex justify-content-end'>
					{formik.values.authType === 2 && !dataset && (
						<Button
							color='primary'
							onClick={addBigQueryDetails}
							isDisable={
								isLoading ||
								!formik.isValid ||
								!formik.values.syncFrequency ||
								!jsonData
							}>
							{isLoading && <Spinner isSmall inButton />}
							Connect
						</Button>
					)}

					{formik.values.authType === 1 &&
						formik.values.dataSetName &&
						formik.values.syncFrequency &&
						formik.isValid &&
						!dataset && (
							<Button
								color='dark'
								isLight
								onClick={() => {
									// @ts-ignore
									clientInstance?.requestCode();
								}}
								className='d-flex gap-2 align-items-center border-radius-20'
								isDisable={isLoading}>
								<CustomGoogle width={20} height={20} />
								Sign in with Google
							</Button>
						)}
					{dataset && (
						<Button
							color='primary'
							className='col-auto'
							onClick={() =>
								showUpdateBtn ? formik.handleSubmit() : setIsOpen(true)
							}>
							{formik.isSubmitting && <Spinner isSmall inButton />}
							{showUpdateBtn ? 'Update' : 'Disconnect'}
						</Button>
					)}
				</div>
			</div>
		</>
	);
};

export default BigQueryForm;
