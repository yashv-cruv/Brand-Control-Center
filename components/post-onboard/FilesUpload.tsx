import { FC, useState } from 'react';
import { FileUploader } from 'react-drag-drop-files';

interface IFileUploadProps {
	types: string[];
	maxFileSize: number;
	children: any;
	setUploadedFile: (files: any) => void;
	onSuccess?: () => void;
	fieldDisabled?: boolean;
}

const FileUpload: FC<IFileUploadProps> = ({
	children,
	types,
	maxFileSize,
	setUploadedFile,
	onSuccess,
	fieldDisabled,
}) => {
	const [fileError, setFileError] = useState('');

	const handleChange = (_file: any) => {
		setFileError('');
		setUploadedFile(_file);
		if (onSuccess) onSuccess();
	};

	const handleFileError = (error: any) => {
		setFileError(error);
	};

	return (
		<div>
			<FileUploader
				// multiple
				onTypeError={handleFileError}
				onSizeError={handleFileError}
				handleChange={handleChange}
				name='file'
				types={types}
				disable={fieldDisabled}
				maxSize={maxFileSize}>
				{children}
			</FileUploader>

			<div className='col-12'>
				<small className='text-danger'>{fileError}</small>
			</div>
		</div>
	);
};

export default FileUpload;
