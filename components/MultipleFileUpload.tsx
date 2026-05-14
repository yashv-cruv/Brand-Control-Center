// eslint-disable-next-line eslint-comments/disable-enable-pair
/* eslint-disable no-nested-ternary */
import { FC, useState, useEffect, useCallback } from 'react';
import { FileUploader } from 'react-drag-drop-files';
import Button from '@components/bootstrap/Button';
import { CardLabel } from '@components/bootstrap/Card';
import Icon from '@components/icon/Icon';
import { downloadSampleCSV, signedUrlAPI } from '@lib/api/onbordingstep';
import Progress from '@components/bootstrap/Progress';
import Tooltips from '@components/bootstrap/Tooltips';
import { createUseStyles } from 'react-jss';
import Alert from '@components/bootstrap/Alert';
import { COLORS } from '@styles/colors';

interface IFilesUploadProps {
	types: string[];
	allowedMimeTypes?: string[]; // Added mime types validation
	onFileAdd: (files: TFileObject[]) => void;
	onRemoveFile?: (remove: boolean) => void;
	uploadedFiles: TFileObject[];
	maxFileSize: number;
	uploadPath: string;
	showSampleFile: boolean;
	isInModal?: boolean;
	isDisabled?: boolean;
}

type TFileObject = {
	timeStampName: string;
	file: {
		lastModified: number;
		lastModifiedDate: Date;
		name: string;
		size: number;
		type: string;
		webkitRelativePath: string;
	};
};

type TFileStatus = {
	name: string;
	status: 'success' | 'error' | 'warning' | 'uploading' | 'canceled';
	percentage: number;
};

const bytesToKbMb = (bytes: number) => {
	const kb = bytes / 1024;
	const mb = kb / 1024;
	return mb >= 1 ? `${mb.toFixed(2)} MB` : `${kb.toFixed(2)} KB`;
};

const useStyles = createUseStyles({
	titleStyle: {
		'&:hover': {
			color: '#4D69FA',
			textDecoration: 'underline',
		},
	},
});

const MultipleFilesUpload: FC<IFilesUploadProps> = ({
	types = ['JPEG', 'JPG', 'PNG', 'GIF', 'csv'],
	allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'text/csv'],
	onFileAdd,
	onRemoveFile,
	uploadedFiles,
	maxFileSize,
	uploadPath,
	showSampleFile,
	isInModal = false,
	isDisabled,
}) => {
	const styles = useStyles();
	const [fileError, setFileError] = useState('');
	const [isUploaderDisabled, setIsUploaderDisabled] = useState(false);
	const [fileStatuses, setFileStatuses] = useState<TFileStatus[]>([]);
	const [cancelTokenSources, setCancelTokenSources] = useState<{ [key: string]: any }>({});

	useEffect(() => {
		const totalSize = uploadedFiles.reduce((sum, item) => {
			if (item.file) {
				return sum + item.file.size;
			}
			return sum;
		}, 0);
		setIsUploaderDisabled(
			uploadedFiles.length >= 10 || totalSize >= maxFileSize * 10 * 1024 * 1024,
		);
	}, [uploadedFiles, maxFileSize]);

	const updateFileStatus = useCallback(
		(fileName: string, status: TFileStatus['status'], percentage: number = 0) => {
			setFileStatuses((prevStatuses) =>
				prevStatuses.map((fileStatus) =>
					fileStatus.name === fileName
						? { ...fileStatus, status, percentage }
						: fileStatus,
				),
			);
		},
		[],
	);

	const handleFileUpload = (item: TFileObject) => {
		signedUrlAPI(
			`${uploadPath}${item.timeStampName}`,
			item.file,
			item.timeStampName,
			setCancelTokenSources,
			updateFileStatus,
		).catch(() => {
			updateFileStatus(item.timeStampName, 'error');
		});
	};

	// Function to validate file mime type and check for null byte attacks
	const validateMimeType = (file: File): Promise<boolean> => {
		return new Promise((resolve, reject) => {
			// Check for null bytes in filename (security protection)
			if (file.name.includes('\0') || file.name.includes('%00')) {
				setFileError('Security error: Null byte detected in filename');
				reject(new Error('Null byte detected in filename'));
				return;
			}

			// Check for suspicious patterns like double extensions (e.g. file.php.mp4)
			const filename = file.name;
			const nameParts = filename.split('.');
			if (nameParts.length > 2) {
				const suspiciousExts = [
					'php',
					'exe',
					'js',
					'html',
					'htm',
					'asp',
					'jsp',
					'sh',
					'bat',
				];
				for (let i = 0; i < nameParts.length - 1; i += 1) {
					if (suspiciousExts.includes(nameParts[i].toLowerCase())) {
						setFileError('Security error: Suspicious file extension detected');
						reject(new Error('Suspicious file extension detected'));
						return;
					}
				}
			}

			// Basic MIME type validation
			if (!allowedMimeTypes.includes(file.type)) {
				reject(new Error('Invalid MIME type'));
				return;
			}

			// For more secure validation, check file signatures/magic numbers
			const reader = new FileReader();
			reader.onload = (e) => {
				const arr = new Uint8Array(e.target?.result as ArrayBuffer);

				// Check for PHP signature (<?php)
				if (
					arr.length >= 5 &&
					arr[0] === 0x3c &&
					arr[1] === 0x3f &&
					arr[2] === 0x70 &&
					arr[3] === 0x68 &&
					arr[4] === 0x70
				) {
					setFileError('Security error: PHP file detected');
					reject(new Error('PHP file detected'));
					return;
				}

				// Check for other dangerous file types
				// Add more signature checks as needed

				resolve(true);
			};

			reader.onerror = () => reject(new Error('Error reading file'));
			reader.readAsArrayBuffer(file.slice(0, 100)); // Read just first 100 bytes
		});
	};

	const handleChange = async (newFiles: TFileObject[]) => {
		setFileError('');
		const filesArray = Array.from(newFiles);

		if (uploadedFiles.length + filesArray.length > 10) {
			setFileError('You can only upload a maximum of 10 files.');
			return;
		}

		// Advanced validation of all files including content inspection
		try {
			// Process files sequentially with Promise.all to check content
			await Promise.all(
				filesArray.map(async (file: any) => {
					try {
						await validateMimeType(file);
					} catch (error) {
						if (!fileError) {
							setFileError(`File validation error: ${error}`);
						}
						throw new Error('File validation failed');
					}
				}),
			);
		} catch (error) {
			// At least one file failed validation
			return;
		}

		const transformedFilesArray = filesArray.map((item: any) => {
			const fileExtension = item?.name.split('.').pop();
			const timeStampName = `${item?.name.split(
				`.${fileExtension}`,
			)[0]}_${Date.now()}.${fileExtension}`;
			return {
				timeStampName,
				file: item,
			};
		});

		const newFileStatuses = transformedFilesArray.map((fileObj) => ({
			name: fileObj.timeStampName,
			status: 'uploading',
			percentage: 0,
		}));
		setFileStatuses((prevStatuses: any) => [...prevStatuses, ...newFileStatuses]);
		onFileAdd([...uploadedFiles, ...transformedFilesArray]);

		transformedFilesArray.forEach(async (fileObj) => {
			const { file, timeStampName } = fileObj;
			if (file?.size >= maxFileSize * 1024 * 1024) {
				updateFileStatus(timeStampName, 'warning');
				return;
			}
			await handleFileUpload(fileObj);
		});
		if (onRemoveFile) onRemoveFile(true);
	};

	const handleFileReupload = (file: TFileObject) => {
		updateFileStatus(file.timeStampName, 'uploading', 0);
		handleFileUpload(file);
	};

	const handleFileRemove = (index: number) => {
		const updatedFiles = uploadedFiles.filter((_, i) => i !== index);
		const removedFile = uploadedFiles[index];
		setFileStatuses((prevStatuses) =>
			prevStatuses.filter((status) => status.name !== removedFile.timeStampName),
		);
		onFileAdd(updatedFiles);
		setIsUploaderDisabled(false);

		if (cancelTokenSources[removedFile.timeStampName]) {
			cancelTokenSources[removedFile.timeStampName].cancel('Upload canceled by user');
		}
		if (onRemoveFile) onRemoveFile(true);
	};

	const getFileStatus = (fileName: string) => {
		const fileStatus = fileStatuses.find((status) => status.name === fileName);
		return fileStatus ? fileStatus.status : 'success';
	};

	const getFilePercentage = (fileName: string) => {
		const fileStatus = fileStatuses.find((status) => status.name === fileName);
		return fileStatus ? fileStatus.percentage : 0;
	};

	return (
		<div>
			<div
				className='react-file-uploader-dashed'
				style={{ opacity: isUploaderDisabled || isDisabled ? 0.5 : 1 }}>
				<FileUploader
					multiple
					onTypeError={(err: string) => {
						setFileError(err || 'Invalid file type');
					}}
					onSizeError={setFileError}
					handleChange={handleChange}
					name='file'
					types={types}
					// maxSize={maxFileSize}
					disabled={isUploaderDisabled || isDisabled}>
					Drag and drop file <span className='ms-4 text-gray-600 fw-normal'>or</span>
					<span className='ms-4 fw-semibold text-primary'>
						<Icon icon='Description' color='primary' size='lg' />
						Choose file
					</span>
				</FileUploader>
			</div>

			<div className='row mt-3'>
				<div className='d-flex flex-column col-6'>
					<div
						className='d-flex flex-column text-gray-600'
						style={{ opacity: isUploaderDisabled ? 0.5 : 1 }}>
						<small>
							Supported file :{' '}
							{types.map((item) => (
								<span key={item}>.{item} </span>
							))}
							files | {maxFileSize} MB max
						</small>
						{/* <small>Supported content types: {allowedMimeTypes.join(', ')}</small> */}
					</div>
				</div>
				<div className='col-6 d-flex justify-content-end'>
					{showSampleFile && (
						<Button
							icon='Download'
							color='primary'
							isLink
							shadow='none'
							onClick={() => downloadSampleCSV()}>
							Sample Template
						</Button>
					)}
				</div>
				<div className='col-12'>
					<small className='text-danger'>{fileError}</small>
				</div>
				{isUploaderDisabled && (
					<div className='col-12'>
						<Alert
							rounded={1}
							borderWidth={1}
							color='warning'
							className='mt-3 py-2 gap-2 small bg-l10-warning text-gray-700 fw-medium'>
							<Icon icon='info' color='warning' size='lg' />
							You've reached the maximum number of document uploads.
						</Alert>
					</div>
				)}
			</div>

			{uploadedFiles.length > 0 && (
				<div className='mt-3'>
					<CardLabel className='fw-semibold'>Documents</CardLabel>
					<div className='d-flex flex-column'>
						{uploadedFiles.map((item, index) => (
							<div key={item.timeStampName}>
								<div
									className='d-flex align-items-center justify-content-between p-3 rounded-1 mt-2'
									style={{
										background:
											getFileStatus(item.timeStampName) === 'error'
												? '#FEEEE9'
												: getFileStatus(item.timeStampName) === 'warning'
												  ? '#FFFAEE'
												  : COLORS.gray100,
									}}>
									<div className='d-flex align-items-center'>
										<Icon
											icon={
												getFileStatus(item.timeStampName) === 'error' ||
												getFileStatus(item.timeStampName) === 'warning'
													? 'ReportProblem'
													: 'Description'
											}
											color={
												getFileStatus(item.timeStampName) === 'error'
													? 'danger'
													: getFileStatus(item.timeStampName) ===
													    'warning'
													  ? 'warning'
													  : 'info'
											}
											size='lg'
										/>
										<div className='d-flex flex-column'>
											<Tooltips title='Download file' className='mb-2'>
												<span
													className={`${styles.titleStyle} ms-3 fw-medium cursor-pointer overflow-hidden text-overflow-ellipsis white-space-nowrap`}
													role='link'
													tabIndex={0}
													style={{
														maxWidth: '200px',
													}}
													onClick={() =>
														window.open(
															`${process.env.NEXT_PUBLIC_MEDIA_URL}/${uploadPath}${item.timeStampName}`,
														)
													}
													onKeyPress={(event) => {
														if (event.key === 'Enter') {
															window.open(
																`${process.env.NEXT_PUBLIC_MEDIA_URL}/${uploadPath}${item.timeStampName}`,
															);
														}
													}}>
													{item.timeStampName}
												</span>
											</Tooltips>
											{item?.file?.size && (
												<small className='ms-3 text-muted'>
													{bytesToKbMb(item.file.size)}
												</small>
											)}
											{/* {item?.file?.type && (
												<small className='ms-3 text-muted'>
													{item.file.type}
												</small>
											)} */}
										</div>
									</div>
									<div className='d-flex align-items-center'>
										{getFileStatus(item.timeStampName) === 'error' ? (
											<Button
												icon='Upload'
												color='light'
												isLink
												type='button'
												shadow='none'
												onClick={() => handleFileReupload(item)}>
												Reupload
											</Button>
										) : getFileStatus(item.timeStampName) === 'uploading' ? (
											<>
												<Progress
													min={0}
													max={100}
													value={getFilePercentage(item.timeStampName)}
													height={8}
													color='primary'
													className={`${isInModal && 'd-none'}`}
													style={{ width: '200px' }}
												/>
												<span className='mx-3 w-50px'>
													{getFilePercentage(item.timeStampName)}%
												</span>
												<Button
													className='d-flex flex-nowrap align-items-center'
													icon='Close'
													color='danger'
													isLink
													type='button'
													shadow='none'
													onClick={() => handleFileRemove(index)}>
													Cancel
												</Button>
											</>
										) : getFileStatus(item.timeStampName) === 'canceled' ? (
											<small className='ms-2 text-muted'>
												Upload canceled
											</small>
										) : (
											<Button
												icon='Delete'
												color='light'
												isLink
												type='button'
												shadow='none'
												onClick={() => handleFileRemove(index)}>
												Remove
											</Button>
										)}
									</div>
								</div>
								{getFileStatus(item.timeStampName) === 'error' && (
									<small className='ms-2 text-danger'>
										Upload failed, try again
									</small>
								)}
								{getFileStatus(item.timeStampName) === 'warning' && (
									<small className='ms-2 text-warning'>
										File size cannot exceed {maxFileSize} MB.
									</small>
								)}
							</div>
						))}
					</div>
				</div>
			)}
		</div>
	);
};

export default MultipleFilesUpload;
