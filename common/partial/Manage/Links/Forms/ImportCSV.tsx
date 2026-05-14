'use client';

import { FC, useState } from 'react';
import { createUseStyles } from 'react-jss';
import { FileUploader } from 'react-drag-drop-files';
import Icon from '@components/icon/Icon';
import { COLORS } from '@styles/colors';
import Button from '@components/bootstrap/Button';
import { formatFileSize } from '@common/function/file';
import showNotification from '@components/extras/showNotification';
import { downloadSampleLinkOutCSV } from '@lib/api/manage-links';

/**
 * Todo: Create common component and replace that all where this "react-drag-drop-files" is use
 * ?Replace to: common\partial\OnboardSteps\ServicesAgreement\UploadContract.tsx
 */

const useStyles = createUseStyles({
	fileUploaderContainer: {
		"& label, [for='file']": {
			width: '100%',
			textAlign: 'center',
		},
	},
});

const FileUploadedState = ({ file, handleRemove }: { file: File; handleRemove: () => void }) => {
	return (
		<div className='w-100 d-flex align-items-center justify-content-between p-4 rounded bg-gray-100'>
			<div className='d-flex align-items-center flex-fill'>
				<Icon
					icon='Description'
					color='primary'
					className='w-20px h-20px flex-shrink-0 me-2'
				/>
				<div className='d-flex flex-column'>
					<p className='text-gray-900 m-0 fw-medium wb-break-all text-overflow-clamp-1'>
						{file.name}
					</p>
					<span className='text-gray-600'>{formatFileSize(file?.size)}</span>
				</div>
			</div>
			<Button onClick={handleRemove} className='flex-shrink-0 text-gray-600 fs-6'>
				<Icon icon='Delete' size='2x' className='fs-3 me-2' />
				Remove
			</Button>
		</div>
	);
};

interface IImportCSV {
	onSetFile?: (data: File) => void;
	selectedTab?: 'links' | 'domains';
}

const ImportCSV: FC<IImportCSV> = ({ onSetFile, selectedTab }) => {
	const classes = useStyles();
	const [file, setFile] = useState<File | null>(null);

	const handleChange = (fileToImport: File) => {
		setFile(fileToImport);
		if (onSetFile) onSetFile(fileToImport);
	};

	const handleErrors = (type: 'type' | 'size') => {
		if (type === 'type') {
			showNotification('Invalid File type', 'File type is not supported');
			return;
		}
		showNotification('Bigger Size File', 'File size should not exceed 50 MB');
	};

	if (file) {
		return <FileUploadedState file={file} handleRemove={() => setFile(null)} />;
	}

	return (
		<div className={classes.fileUploaderContainer}>
			<FileUploader
				multiple={false}
				handleChange={handleChange}
				name='file'
				types={['CSV']}
				maxSize={50}
				onTypeError={() => handleErrors('type')}
				onSizeError={() => handleErrors('size')}>
				<div
					className='w-100 bg-gray-100 border-radius-12 cursor-pointer'
					style={{
						minHeight: '32px',
						padding: '24px',
						border: `1px dashed ${COLORS.blue900}`,
					}}>
					<span className='text-gray-800 fw-medium'>
						Drag and drop file <span className='text-gray-600 fw-normal mx-3'>or</span>
					</span>
					<div className='d-inline-block'>
						<Icon icon='Description' color='primary' className='w-20px h-20px' />
						<span className='fw-semibold text-primary ms-1'>Choose file</span>
					</div>
				</div>
			</FileUploader>
			<div className='d-flex align-items-center justify-content-between'>
				<p className='fs-12px m-0 text-gray-600'>Supported file: .CSV files | 50 MB max</p>
				<Button
					icon='Download'
					className='text-primary fs-12px'
					isLink
					onClick={() =>
						downloadSampleLinkOutCSV(selectedTab === 'domains' ? 'domain' : 'link')
					}>
					Sample Template
				</Button>
			</div>
		</div>
	);
};

export { ImportCSV };
