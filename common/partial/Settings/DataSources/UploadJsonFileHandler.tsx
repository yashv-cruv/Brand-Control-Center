import Link from 'next/link';
import Button from '@components/bootstrap/Button';
import Label from '@components/bootstrap/forms/Label';
import Tooltips from '@components/bootstrap/Tooltips';
import Icon from '@components/icon/Icon';
import { createUseStyles } from 'react-jss';
import { useRef, useState } from 'react';
import showNotification from '@components/extras/showNotification';
import { EXTERNAL_LINKS } from '@common/data/externalLinks';

const useStyles = createUseStyles({
	uploadButton: {
		gap: '8px',
		padding: '8px 12px',
		border: '1px dashed',
	},
});

const UploadLabel = ({
	className,
	showTooltip = false,
}: {
	className?: string;
	showTooltip?: boolean;
}) => {
	return (
		<Label htmlFor='Account type' className={className}>
			Upload JSON File
			<span className='text-danger'>
				{' '}
				*
				{showTooltip && (
					<Tooltips
						className='mb-2 ms-1'
						placement='top'
						title='Upload JSON file upto 10kb'>
						<Icon icon='InfoOutline' className='ms-2 fs-5 text-gray-600' />
					</Tooltips>
				)}
			</span>
		</Label>
	);
};

const FileUploader = ({
	onJsonUpload,
	onFileSelect,
}: {
	onJsonUpload: (arg: object | null) => void;
	onFileSelect: (file: File | null) => void;
}) => {
	const classes = useStyles();
	const fileInputRef = useRef<HTMLInputElement>(null);

	const handleButtonClick = () => fileInputRef.current?.click();

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) {
			if (file.type !== 'application/json') {
				showNotification('Invalid File Format', 'Please upload the valid file format');
				e.target.value = '';
				return;
			}

			if (file.size > 10 * 1024) {
				showNotification('Bigger Size File', 'Please upload the file less than 10kb.');
				e.target.value = '';
				return;
			}

			const reader = new FileReader();
			reader.onload = (event) => {
				try {
					const parsedData = JSON.parse(event.target?.result as string);
					onJsonUpload(parsedData);
				} catch (error) {
					showNotification(
						'Invalid JSON Format',
						'Please upload the valid JSON format file',
					);
				}
			};

			reader.readAsText(file);
			onFileSelect(file);
		}
	};

	return (
		<div
			className={`${classes.uploadButton} border-info d-flex align-items-center border-radius-8`}
			role='button'
			aria-hidden
			onClick={handleButtonClick}>
			<Icon icon='Upload' color='primary' size='2x' />
			<span className='text-primary fw-semibold'>Upload</span>
			<input
				className='d-none'
				ref={fileInputRef}
				type='file'
				accept='.json'
				onChange={handleFileChange}
			/>
		</div>
	);
};

const NoFileUploaded = ({
	onJsonUpload,
	onFileSelect,
}: {
	onJsonUpload: (arg: object | null) => void;
	onFileSelect: (file: File | null) => void;
}) => {
	return (
		<div className='d-flex align-items-center justify-content-between'>
			<div className='d-flex flex-column'>
				<UploadLabel className='mb-0' />
				<span className='text-gray-600'>
					<Link href={EXTERNAL_LINKS.GOOGLE_DOCS.SERVICE_ACCOUNT_HELP} target='_blank'>
						Steps
					</Link>{' '}
					to get JSON
				</span>
			</div>
			<FileUploader onJsonUpload={onJsonUpload} onFileSelect={onFileSelect} />
		</div>
	);
};

const FileWithActions = ({ file, onRemove }: { file: File | null; onRemove: () => void }) => {
	const fileName = `${file?.name?.slice(0, 5)}...${file?.name?.slice(-8)}`;

	return (
		<div className='bg-gray-100 border-radius-12 d-flex align-items-center justify-content-between p-2'>
			<div className='d-flex align-items-center gap-3'>
				<Icon icon='TextSnippet' color='primary' size='2x' />
				<span className='d-flex flex-column'>
					<span className='fw-medium cursor-default' title={file?.name}>
						{fileName}
					</span>
					<span className='text-gray-600'>
						{file?.size ? (file.size / 1024)?.toFixed(2) : 0} KB
					</span>
				</span>
			</div>
			<Button icon='Delete' className='text-gray-600' isLink onClick={onRemove}>
				Remove
			</Button>
		</div>
	);
};

const FileUploaded = ({ id }: { id: string }) => {
	const shortenedId = `${id.slice(0, 5)}...${id.slice(-3)}.json`;
	return (
		<div className='bg-gray-100 border-radius-12 d-flex align-items-center gap-3 p-2'>
			<Icon icon='TextSnippet' color='primary' className='flex-shrink-0' size='2x' />
			<span className='fw-medium cursor-default' title={id}>
				{shortenedId}
			</span>
		</div>
	);
};

const UploadJsonFileHandler = ({
	serviceAccountId,
	jsonData,
	onJsonUpload,
}: {
	serviceAccountId: string;
	jsonData: object | null;
	onJsonUpload: (arg: object | null) => void;
}) => {
	const [file, setFile] = useState<File | null>(null);

	if (serviceAccountId) {
		return (
			<>
				<UploadLabel />
				<FileUploaded id={serviceAccountId} />
			</>
		);
	}

	if (jsonData) {
		return (
			<>
				<UploadLabel />
				<FileWithActions
					file={file}
					onRemove={() => {
						onJsonUpload(null);
						setFile(null);
					}}
				/>
			</>
		);
	}

	return <NoFileUploaded onJsonUpload={onJsonUpload} onFileSelect={setFile} />;
};

export default UploadJsonFileHandler;
