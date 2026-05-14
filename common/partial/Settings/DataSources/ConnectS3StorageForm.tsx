import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Label from '@components/bootstrap/forms/Label';
import Tooltips from '@components/bootstrap/Tooltips';
import CustomSelect from '@components/CustomSelect';
import showNotification from '@components/extras/showNotification';
import Icon from '@components/icon/Icon';
import { getTabQueryParam } from '@common/function/handleQueryParam';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import Alert from '@components/bootstrap/Alert';
import classNames from 'classnames';
import { AWSRegion } from '@common/data/awsRegions';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import { getDataSourceS3storageAPI, patchDataSourceS3storageAPI } from '@lib/api/v2/brand';
import { useConnectS3StorageStyles } from './styles';
import { TStorageData } from './types';

const ConnectS3StorageForm = () => {
	const { track } = useRudderEvents();
	const classes = useConnectS3StorageStyles();

	const [showPassword, setShowPassword] = useState(false);
	const [failedToConnect, setFailedToConnect] = useState(false);
	const [s3StorageDetails, setS3StorageDetails] = useState<TStorageData[]>([]);
	const [activeTab, setActiveTab] = useState<'push_data' | 'clip_it' | 'uploads'>(
		getTabQueryParam({
			key: 'tab',
			defaultValue: 'push_data',
			isUppercase: false,
		}) as 'push_data' | 'clip_it' | 'uploads',
	);
	const [initialValues, setInitialValues] = useState({
		bucketName: '',
		BucketID: '',
		AccessKeyID: '',
		SecretToken: '',
		DataSyncFrequency: '',
		DataFileFormat: '',
		Region: '',
		Path: '',
	});

	const validationSchema = Yup.object({
		bucketName: Yup.string()
			.required('Required')
			.test(
				'not-only-spaces',
				'Invalid Bucket Name',
				(value) => typeof value === 'string' && value.trim() !== '',
			),
		BucketID: Yup.string()
			.required('Required')
			.matches(/^[a-zA-Z0-9-]+$/, 'Invalid Bucket ID')
			.min(3, 'Bucket ID must be between 3 and 63 characters long')
			.max(63, 'Bucket ID must be between 3 and 63 characters long')
			.test(
				'not-only-spaces',
				'Invalid Bucket ID',
				(value) => typeof value === 'string' && value.trim() !== '',
			),
		AccessKeyID: Yup.string()
			.required('Required')
			.matches(/^[A-Z0-9]{20}$/, 'Invalid Access Key')
			.test(
				'not-only-spaces',
				'Invalid Access Key',
				(value) => typeof value === 'string' && value.trim() !== '',
			),
		SecretToken: Yup.string()
			.required('Required')
			.test(
				'not-only-spaces',
				'Invalid Secret Token',
				(value) => typeof value === 'string' && value.trim() !== '',
			),
		...(activeTab === 'push_data'
			? {
					DataSyncFrequency: Yup.string()
						.required('Required')
						.test(
							'not-only-spaces',
							'Invalid value',
							(value) => typeof value === 'string' && value.trim() !== '',
						),
					DataFileFormat: Yup.string()
						.required('Required')
						.test(
							'not-only-spaces',
							'Invalid value',
							(value) => typeof value === 'string' && value.trim() !== '',
						),
			  }
			: {
					Region: Yup.string()
						.required('Required')
						.test(
							'not-only-spaces',
							'Invalid value',
							(value) => typeof value === 'string' && value.trim() !== '',
						),
					Path: Yup.string()
						.nullable()
						.test(
							'not-only-spaces',
							'Invalid Path',
							(value) => value === undefined || value === null || value.trim() !== '',
						),
			  }),
	});

	const formik = useFormik({
		initialValues,
		validationSchema,
		validateOnChange: true,
		validateOnMount: true,
		validateOnBlur: true,
		enableReinitialize: true,
		onSubmit: (values, { setSubmitting }) => {
			const payload = {
				// eslint-disable-next-line no-nested-ternary
				type: activeTab === 'push_data' ? 1 : activeTab === 'clip_it' ? 2 : 3,
				bucket_name: values.bucketName,
				bucket_id: values.BucketID,
				access_key_id: values.AccessKeyID,
				secret_access_key: values.SecretToken,
				...(activeTab === 'push_data'
					? {
							sync_frequency: values.DataSyncFrequency,
							file_format: values.DataFileFormat,
					  }
					: {
							region: values.Region,
							path: values.Path.trim(),
					  }),
			};
			patchDataSourceS3storageAPI(payload)
				.then(async (res: any) => {
					if (res?.code === 200) {
						showNotification('Success', 'Connected to S3 Storage successfully');
						setFailedToConnect(false);
						let methodType;
						switch (payload?.type) {
							case 1:
								methodType = 'Push data';
								break;
							case 2:
								methodType = 'Clip it';
								break;
							default:
								methodType = 'Uploads';
						}
						track('S3StorageConnected', {
							method: methodType,
							bucket_name: payload?.bucket_name,
							bucket_id: payload?.bucket_id,
							access_key_id: payload?.access_key_id,
							secret_token: payload?.secret_access_key,
							...(payload?.type === 1
								? {
										data_sync_frequency: values.DataSyncFrequency,
										data_file_format: values.DataFileFormat,
								  }
								: {
										region: values.Region,
										path: values.Path.trim(),
								  }),
						});
					}
				})
				.catch((error) => {
					setFailedToConnect(true);
					console.error('UPDATE S3 CONNECT ERROR::', error);
				})
				.finally(() => setSubmitting(false));
		},
	});

	useEffect(() => {
		const typeMap = {
			push_data: 1,
			clip_it: 2,
			uploads: 3,
		};
		const type = typeMap[activeTab];
		const filteredData = (s3StorageDetails ?? []).find((item) => item.type === type);

		if (filteredData) {
			setInitialValues({
				bucketName: filteredData.bucket_name || '',
				BucketID: filteredData.bucket_id || '',
				AccessKeyID: filteredData.access_key_id || '',
				SecretToken: filteredData.secret_access_key || '',
				DataSyncFrequency: filteredData.sync_frequency || '',
				DataFileFormat: filteredData.file_format || '',
				Region: filteredData.region || '',
				Path: filteredData.path || '',
			});
		} else {
			setInitialValues({
				bucketName: '',
				BucketID: '',
				AccessKeyID: '',
				SecretToken: '',
				DataSyncFrequency: '',
				DataFileFormat: '',
				Region: '',
				Path: '',
			});
		}

		formik.resetForm();
		setShowPassword(false);
		setFailedToConnect(false);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [activeTab, s3StorageDetails]);

	useEffect(() => {
		getDataSourceS3storageAPI()
			.then((res) => {
				if (res.code === 200) setS3StorageDetails(res.data);
			})
			.catch((err) => {
				console.log('Error in get data sources s3 storage v2 api::', err);
			});
	}, []);

	return (
		<div className='d-flex flex-column gap-4'>
			<div>
				<ul className='nav border-bottom'>
					<li className='nav-item'>
						<button
							type='button'
							className={`nav-link fw-medium ${classes.customTabLink} ${
								activeTab === 'push_data'
									? 'text-primary border-0 border-2 border-bottom fw-semibold border-primary'
									: 'border-0 text-gray-600'
							}`}
							onClick={() => setActiveTab('push_data')}>
							Push data
						</button>
					</li>
					<li className='nav-item'>
						<button
							type='button'
							className={`nav-link fw-medium ${classes.customTabLink} ${
								activeTab === 'clip_it'
									? 'text-primary border-0 border-2 border-bottom fw-semibold border-primary'
									: 'border-0 text-gray-600'
							}`}
							onClick={() => setActiveTab('clip_it')}>
							Clip it
						</button>
					</li>
					<li className='nav-item'>
						<button
							type='button'
							className={`nav-link fw-medium ${classes.customTabLink} ${
								activeTab === 'uploads'
									? 'text-primary border-0 border-2 border-bottom fw-semibold border-primary'
									: 'border-0 text-gray-600'
							}`}
							onClick={() => setActiveTab('uploads')}>
							Uploads
						</button>
					</li>
				</ul>
			</div>
			{failedToConnect && (
				<Alert className='text-black p-2 rounded-1' color='danger' isLight>
					<div className='row w-100 m-0'>
						<div className='col-auto d-flex align-items-center'>
							<Icon icon='Info' size='lg' color='danger' />
						</div>
						<div className='col p-0 d-flex align-items-center w-100 justify-content-between'>
							<small className='m-0'>
								Connection to your S3 storage failed. Please check your details and
								try again.
							</small>
							<Icon
								icon='Close'
								size='lg'
								className='text-gray-600 cursor-pointer'
								onClick={() => {
									setFailedToConnect(false);
								}}
							/>
						</div>
					</div>
				</Alert>
			)}
			<div className='d-flex w-100 gap-4'>
				<FormGroup id='bucketName' label='Bucket Name' isRequired className='w-50'>
					<Input
						type='text'
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.bucketName}
						isValid={formik.isValid}
						isTouched={formik.touched.bucketName}
						invalidFeedback={formik.errors.bucketName}
						placeholder='Enter Bucket Name'
						disabled={isReadOnlyField('data_sources')}
					/>
				</FormGroup>
				<FormGroup id='BucketID' isRequired className='w-50'>
					<Label htmlFor='BucketID'>
						Bucket ID
						<span className='text-danger'>
							{' '}
							*
							<Tooltips
								className='ms-3'
								placement='right'
								title='Bucket ID unique identification for your S3 bucket that allows us to access it.'>
								<Icon icon='InfoOutline' className='ms-2 fs-5 text-gray-600' />
							</Tooltips>
						</span>
					</Label>
					<Input
						id='BucketID'
						type='text'
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.BucketID}
						isValid={formik.isValid}
						isTouched={formik.touched.BucketID}
						invalidFeedback={formik.errors.BucketID}
						placeholder='Enter Bucket ID'
						disabled={isReadOnlyField('data_sources')}
					/>
				</FormGroup>
			</div>
			<div className='d-flex w-100 gap-4'>
				<FormGroup id='AccessKeyID' isRequired className='w-50'>
					<Label htmlFor='AccessKeyID'>
						Access Key ID
						<span className='text-danger'>
							{' '}
							*
							<Tooltips
								className='ms-3'
								placement='right'
								title='Access Key ID allows us to have secure access to your bucket for programmatic tasks.'>
								<Icon icon='InfoOutline' className='ms-2 fs-5 text-gray-600' />
							</Tooltips>
						</span>
					</Label>
					<Input
						id='AccessKeyID'
						type='text'
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values.AccessKeyID}
						isValid={formik.isValid}
						isTouched={formik.touched.AccessKeyID}
						invalidFeedback={formik.errors.AccessKeyID}
						placeholder='Enter Access Key'
						disabled={isReadOnlyField('data_sources')}
					/>
				</FormGroup>

				<div className='position-relative w-50'>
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
					<FormGroup id='SecretToken' isRequired>
						<Label htmlFor='SecretToken'>
							Secret Token
							<span className='text-danger'>
								{' '}
								*
								<Tooltips
									className='ms-3'
									placement='right'
									title='Secret Token is used with your Access Key to securely sign requests to your S3 bucket.'>
									<Icon icon='InfoOutline' className='ms-2 fs-5 text-gray-600' />
								</Tooltips>
							</span>
						</Label>
						<Input
							id='SecretToken'
							type={showPassword ? 'text' : 'password'}
							onChange={formik.handleChange}
							onBlur={formik.handleBlur}
							value={formik.values.SecretToken}
							isValid={formik.isValid}
							isTouched={formik.touched.SecretToken}
							invalidFeedback={formik.errors.SecretToken}
							placeholder='Enter Secret Token'
							className='padding-right-40'
							disabled={isReadOnlyField('data_sources')}
						/>
					</FormGroup>
				</div>
			</div>
			{activeTab === 'push_data' ? (
				<div className='d-flex w-100 gap-4'>
					<div className='w-50'>
						<Label htmlFor='Data Sync Frequency'>
							Data Sync Frequency
							<span className='text-danger'>
								{' '}
								*
								<Tooltips
									className='ms-3'
									placement='right'
									title='Defines how often data will sync with your S3 bucket, ensuring up-to-date information'>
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
							placeholder='Select Data Sync Frequency'
							value={formik.values.DataSyncFrequency}
							onChange={(value) => formik.setFieldValue('DataSyncFrequency', value)}
							disabled={isReadOnlyField('data_sources')}
						/>
					</div>

					<div className='w-50'>
						<Label htmlFor='Data Sync Frequency'>
							Data File Format
							<span className='text-danger'> *</span>
						</Label>
						<CustomSelect
							options={[
								{ value: 'csv', label: 'CSV (Comma-Separated Values)' },
								{
									value: 'parquet',
									label: 'Parquet (Columnar storage format, often used for big data)',
								},
							]}
							placeholder='Select File Format'
							value={formik.values.DataFileFormat}
							onChange={(value) => formik.setFieldValue('DataFileFormat', value)}
							disabled={isReadOnlyField('data_sources')}
						/>
					</div>
				</div>
			) : (
				<div className='d-flex w-100 gap-4'>
					<div className='w-50'>
						<Label htmlFor='Region'>
							Region
							<span className='text-danger'> *</span>
						</Label>
						<CustomSelect
							options={AWSRegion.map((region) => ({
								value: region.region,
								label: region.region_name,
							}))}
							placeholder='Select Region'
							value={formik.values.Region}
							onChange={(value) => formik.setFieldValue('Region', value)}
							disabled={isReadOnlyField('data_sources')}
						/>
					</div>
					<FormGroup id='Path' className='w-50'>
						<Label htmlFor='Path'>
							Path
							<Tooltips
								className='ms-3'
								placement='right'
								title='Path defines the specific location within your S3 bucket that allows us to access the correct files.'>
								<Icon icon='InfoOutline' className='ms-2 fs-5 text-gray-600' />
							</Tooltips>
						</Label>
						<Input
							id='Path'
							type='text'
							onChange={formik.handleChange}
							onBlur={formik.handleBlur}
							value={formik.values.Path}
							isValid={formik.isValid}
							isTouched={formik.touched.Path}
							invalidFeedback={formik.errors.Path}
							placeholder='Enter Path'
							disabled={isReadOnlyField('data_sources')}
						/>
					</FormGroup>
				</div>
			)}

			{/* Footer */}
			<div className='d-flex align-items-center justify-content-end gap-3'>
				<Button
					type='submit'
					color='primary'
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

export default ConnectS3StorageForm;
