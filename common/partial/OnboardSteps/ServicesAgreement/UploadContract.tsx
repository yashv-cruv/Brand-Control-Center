import React, { FC, useState } from 'react';
import { FileUploader } from 'react-drag-drop-files';
import * as Yup from 'yup';
import PropTypes from 'prop-types';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import Input from '@components/bootstrap/forms/Input';
import { useFormik } from 'formik';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Label from '@components/bootstrap/forms/Label';
import Tooltips from '@components/bootstrap/Tooltips';
import dayjs from 'dayjs';
import { signedUrlAPI } from '@lib/api/onbordingstep';
import { useOptionsStore } from '@providers/store';
import { formatToFullISOWithOffset } from '@common/function/dateFormat';
import { postOfflineAgreementAPI } from '@lib/api/v2/agreement';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';

interface IDeactivateProps {
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	onResponse(): void;
	onOfflinePDF(link: string): void;
}

const UploadContractModal: FC<IDeactivateProps> = ({
	isOpen,
	setIsOpen,
	onResponse,
	onOfflinePDF,
}) => {
	const { brand } = useOptionsStore();
	const [fileError, setFileError] = useState('');
	const [uploadedFile, setUploadedFile] = useState<File | null>(null);
	const [uploadFileName, setUploadFileName] = useState('');
	const [isLoading, setIsLoading] = useState(false);

	const formatFileSize = (bytes: number): string => {
		if (bytes < 1024 * 1024) {
			return `${(bytes / 1024).toFixed(2)} KB`;
		}
		return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
	};
	const handleChange = async (file: File) => {
		setUploadedFile(file);
		setFileError('');

		const fileName = file?.name;
		const fileExtension = fileName.split('.').pop();
		const fileBaseName = fileName.replace(`.${fileExtension}`, '');
		const timeStampName = `${fileBaseName}_${brand?.brand_id}_${Date.now()}.${fileExtension}`;
		setUploadFileName(timeStampName);

		try {
			await signedUrlAPI(
				`uploads/brands/offline_aggrement/${timeStampName}`,
				file,
				timeStampName,
			);
		} catch (err) {
			console.log('err', err);
		}

		return {
			timeStampName,
			file,
		};
	};

	const formik = useFormik({
		initialValues: { name: '', signedBy: '', timestamp: '' },
		validationSchema: Yup.object({
			name: Yup.string()
				.required('Required')
				.min(3, 'Name must be between 3 to 50 characters.')
				.max(50, 'Name must be between 3 to 50 characters.'),
			signedBy: Yup.string().required('Required').email('Invalid email address'),
			timestamp: Yup.string()
				.required('Required')
				.test('is-not-in-future', 'Date cannot be in the future', (value) => {
					return value ? dayjs(value).isBefore(dayjs()) : false;
				}),
		}),
		validateOnChange: true,
		validateOnMount: false,
		validateOnBlur: true,
		onSubmit: (values) => {
			const payload = {
				pdf_link: uploadFileName,
				signer_name: values.name,
				signer_email: values.signedBy,
				signed_at: values.timestamp,
			};
			setIsLoading(true);
			postOfflineAgreementAPI(payload)
				.then((res: any) => {
					if (res.code === 200) {
						formik.resetForm();
						setUploadedFile(null);
						setIsOpen(false);
						onResponse();
						onOfflinePDF(res?.data?.pdf_link);
						showNotification(
							<>
								<Icon icon='Check' color='success' size='lg' className='me-2' />{' '}
								Pricing of video minute watch time has been updated.
							</>,
							'',
						);
					}
				})
				.catch((err) => {
					console.log('err', err);
				})
				.finally(() => setIsLoading(false));
		},
	});

	return (
		<Modal
			size='lg'
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			isCentered
			titleId='delete-loop-modal'
			isAnimation={false}>
			<ModalHeader setIsOpen={setIsOpen} className='align-items-start px-4 pt-4'>
				<ModalTitle
					tag='h4'
					className='fw-semibold mt-2 text-black fs-18px'
					id='delete-loop-modal'>
					Upload Contract
				</ModalTitle>
			</ModalHeader>
			<ModalBody className='px-4'>
				{!uploadedFile && (
					<>
						<div className='react-file-uploader-dashed doc-sign w-100'>
							<FileUploader
								multiple={false}
								handleChange={handleChange}
								name='file'
								types={['pdf']}
								maxSize={50}
								onTypeError={(err: string) => {
									setFileError(err || 'Invalid file type');
								}}
								onSizeError={() =>
									setFileError('File size should not exceed 50 MB')
								}>
								Drag and drop file{' '}
								<span className='ms-4 text-gray-600 fw-normal'>or</span>
								<span className='ms-4 fw-semibold text-primary'>
									<Icon icon='Description' color='primary' size='lg' />
									Choose file
								</span>
							</FileUploader>
							{fileError && <div className='text-danger mt-2'>{fileError}</div>}
						</div>
						<p className='text-gray-600 small mt-2'>
							Supported file : .pdf file | 50 MB max
						</p>
					</>
				)}
				{uploadedFile && (
					<div className='mb-3'>
						<h6 className='fw-medium mb-2'>Uploaded File</h6>
						<div className='d-flex align-items-center justify-content-between p-3 rounded bg-gray-100'>
							<div className='d-flex align-items-center'>
								<Icon
									icon='Description'
									color='primary'
									size='lg'
									className='me-2'
								/>
								<div>
									<p className='text-gray-900 mb-0 fw-medium'>
										{uploadedFile.name}
									</p>
									<p className='text-gray-600 mb-0'>
										{formatFileSize(uploadedFile.size)}
									</p>
								</div>
							</div>
							<Button
								onClick={() => setUploadedFile(null)}
								className='text-gray-600 fs-6'>
								<Icon icon='Delete' size='2x' className='fs-3 me-2' />
								Remove
							</Button>
						</div>
					</div>
				)}
				<div className='row'>
					<div className='col-6 mb-3'>
						<FormGroup id='name'>
							<Label htmlFor='name'>
								Signed By (Name)
								<span className='text-danger'>
									{' '}
									*
									<Tooltips
										className='mb-3'
										placement='top'
										title='Name of the person who signed the contract.'>
										<Icon icon='Info' className='ms-2 fs-5 text-gray-600' />
									</Tooltips>
								</span>
							</Label>
							<Input
								id='name'
								type='text'
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								value={formik.values.name}
								isValid={formik.isValid}
								isTouched={formik.touched.name}
								invalidFeedback={formik.errors.name}
								placeholder='Enter Name'
							/>
						</FormGroup>
					</div>
					<div className='col-6 mb-3'>
						<FormGroup id='signedBy'>
							<Label htmlFor='brand url'>
								Signed By (Email)
								<span className='text-danger'>
									{' '}
									*
									<Tooltips
										className='mb-3'
										placement='top'
										title='Email of the person who signed the contract.'>
										<Icon icon='Info' className='ms-2 fs-5 text-gray-600' />
									</Tooltips>
								</span>
							</Label>
							<Input
								id='signedBy'
								type='text'
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								value={formik.values.signedBy}
								isValid={formik.isValid}
								isTouched={formik.touched.signedBy}
								invalidFeedback={formik.errors.signedBy}
								placeholder='Enter Email'
							/>
						</FormGroup>
					</div>
					<div className='col-12 mb-3'>
						<Label htmlFor='timestamp '>
							Timestamp
							<span className='text-danger'>
								{' '}
								*
								<Tooltips
									className='mb-3'
									placement='top'
									title='Date and time the contract was signed.'>
									<Icon icon='Info' className='ms-2 fs-5 text-gray-600' />
								</Tooltips>
							</span>
						</Label>
						<FormGroup id='timestamp'>
							<Input
								type='datetime-local'
								name='timestamp'
								value={dayjs(formik.values.timestamp).format('YYYY-MM-DDTHH:mm')}
								max={dayjs().format('YYYY-MM-DDTHH:mm') as unknown as number}
								onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
									const fullISO = formatToFullISOWithOffset(e.target.value);
									formik.setFieldValue('timestamp', fullISO);
								}}
								onFocus={(e: React.FocusEvent<HTMLInputElement>) => {
									e.target.showPicker && e.target.showPicker();
								}}
							/>
						</FormGroup>
					</div>
				</div>
			</ModalBody>
			<ModalFooter>
				<Button
					isLink
					color='primary'
					onClick={() => {
						setIsOpen(false);
						setUploadedFile(null);
						formik.resetForm();
					}}>
					Cancel
				</Button>
				<Button
					color='primary'
					isDisable={!uploadedFile || !formik.isValid}
					onClick={formik.handleSubmit}>
					{isLoading && <Spinner isSmall inButton className='me-2' />}
					Upload
				</Button>
			</ModalFooter>
		</Modal>
	);
};

UploadContractModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};

export default UploadContractModal;
