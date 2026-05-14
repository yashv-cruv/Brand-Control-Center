import { useEffect } from 'react';
import classNames from 'classnames';
import { createUseStyles } from 'react-jss';
import Icon from '@components/icon/Icon';
import Progress from '@components/bootstrap/Progress';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import { COLORS } from '@styles/colors';
import { bytesToKbMb } from '../../helpers/helpers';

type TUploadStatusTracker = {
	pendingFileCount: number;
	totalFileCount: number;
};

type TUploadItem = {
	fileName: string;
	fileSize: number;
	errorMessage: string | null | undefined;
	progressCount: number;
	isFailed: boolean;
	isDisabled?: boolean;
	hasMultiple?: boolean;
	onRemove: () => void;
};

export const UploadStatusTracker = ({ pendingFileCount, totalFileCount }: TUploadStatusTracker) => {
	useEffect(() => {
		if (totalFileCount === pendingFileCount) {
			showNotification('Videos uploaded successfully!', 'Import your uploaded videos');
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [totalFileCount === pendingFileCount, showNotification]);

	return (
		<>
			{pendingFileCount < totalFileCount && <Spinner isSmall color='primary' />}
			<span className='ms-2 fw-medium'>
				{pendingFileCount} of {totalFileCount} files uploaded
			</span>
		</>
	);
};

export const UploadItem = ({
	fileName,
	fileSize,
	errorMessage,
	progressCount,
	isFailed,
	isDisabled,
	hasMultiple = true,
	onRemove,
}: TUploadItem) => {
	return (
		<li
			className={classNames('d-flex align-items-start gap-3 pb-3 mb-3', {
				'border-bottom': hasMultiple,
			})}>
			{isFailed ? (
				<Icon
					icon='Warning'
					size='lg'
					color='danger'
					className='flex-shrink-0 text-gray-600'
				/>
			) : (
				<Icon icon='VideoLibrary' size='lg' className='flex-shrink-0 text-gray-600' />
			)}

			<div className='d-flex flex-column gap-2 w-100'>
				<div className='d-flex align-items-center justify-content-between'>
					<span className='d-flex align-items-center gap-3'>
						<span className='small'>{fileName}</span>
						<span className='small'>{bytesToKbMb(fileSize)}</span>
					</span>

					{isFailed ? (
						<small className='small text-danger'>{errorMessage}</small>
					) : (
						<span className='small'>
							{progressCount}%{' '}
							{progressCount === 100 && (
								<Icon
									icon='CheckCircle'
									className='flex-shrink-0'
									size='lg'
									color='primary'
								/>
							)}
						</span>
					)}
				</div>

				<Progress min={0} max={100} value={progressCount} height={6} color='primary' />
			</div>

			<Button
				color='light'
				isLight
				className='flex-shrink-0 border-radius-8 p-0'
				onClick={onRemove}
				isDisable={isDisabled}>
				<Icon icon='Close' size='lg' />
			</Button>
		</li>
	);
};

export const isUploaderActive = (
	type: 'local' | 'gdrive' | 'dropbox' | 's3',
	localFileCount: number,
	cloudFileCount: number,
	isImporting: boolean,
	firstCloudFileSource: 'local' | 'gdrive' | 'dropbox' | 's3' | null,
) => {
	// CHECK ACTIVE FILE UPLOADER AND RETURN TRUE OR FALSE

	const initial = localFileCount === 0 && cloudFileCount === 0;

	// If some files have been importing
	if (isImporting) return true;

	// Early return if no files have been uploaded
	if (initial) return false; // Return true for the initial state as logic is reversed

	switch (type) {
		case 'local':
			return !(localFileCount > 0 && cloudFileCount <= 0);

		case 'gdrive':
		case 'dropbox':
		case 's3':
			return !(cloudFileCount > 0 && localFileCount <= 0 && firstCloudFileSource === type);

		default:
			return true;
	}
};

export const useFileUploadStyles = createUseStyles({
	reactDnDFiles: {
		'& label': {
			minHeight: '120px',
			backgroundColor: `${COLORS.gray100}`,
		},
	},
	titleStyle: {
		'&:hover': {
			color: `${COLORS.primary}`,
			textDecoration: 'underline',
		},
	},
	dropdownItem: {
		'& li[aria-disabled="true"]': {
			pointerEvents: 'none',
			opacity: '0.6',
		},
	},
	centerTextWithLines: {
		margin: '24px 0px',
		'&::before, &::after': {
			content: '""',
			flex: 1,
			borderBottom: `1px solid ${COLORS.gray300}`,
			margin: '0px 10px',
		},
	},
	chooseBtn: {
		bottom: '50%',
		right: '50%',
		marginRight: '-144px',
		marginBottom: '-44px',
	},
});
