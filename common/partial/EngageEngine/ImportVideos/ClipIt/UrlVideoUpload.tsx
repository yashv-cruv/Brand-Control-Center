import React, { useState } from 'react';
import { createUseStyles } from 'react-jss';
import classNames from 'classnames';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';
import { Close } from '@components/icon/material-icons';
import Alert from '@components/bootstrap/Alert';
import { flexibleUrlRegex } from '@lib/regex';

const useStyles = createUseStyles((theme: { fieldError: string }) => {
	return {
		crossIcon: {
			right: '5px',
			top: theme.fieldError ? '32%' : '50%',
			transform: 'translateY(-50%)',
		},
		alertBox: {
			'& .btn-close': {
				padding: '0px',
				top: 7,
				right: 6,
			},
		},
	};
});

const UrlVideoUpload = ({
	getSuccessVideoURL,
	onInputChange,
	infoText = 'Drop a link to a video up to 60 minutes long.',
}: {
	getSuccessVideoURL: (arg: any) => void;
	onInputChange: () => void;
	infoText?: string;
}) => {
	const [fieldValue, setFieldValue] = useState('');
	const [fieldError, setFieldError] = useState('');
	const [fileError, setFileError] = useState('');

	const styles = useStyles({ theme: { fieldError } });

	const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { value } = e.target;
		setFieldValue(value);
		onInputChange();
		if (value.match(flexibleUrlRegex)) {
			setFieldError('');
			getSuccessVideoURL({
				name: value,
				mimetype: 'video/mp4',
				url: value,
			});
		} else {
			setFieldError('Enter a valid URL');
		}

		// CLEAR VIDEO PREVIEW ONCE FIELD VALUE IS CLEAR
		if (value === '') {
			getSuccessVideoURL('');
			setFileError('');
		}
	};

	const handleOnClear = () => {
		setFieldValue('');
		setFileError('');
		getSuccessVideoURL('');
		onInputChange();
	};

	return (
		<>
			{fileError === 'video_not_found' && (
				<Alert
					color='danger'
					className={classNames(
						'text-gray-700 border-radius-8 border-danger-subtle bg-danger-subtle py-1 ps-2',
						styles.alertBox,
					)}
					isLight
					borderWidth={1}
					isDismissible>
					<Icon className='flex-shrink-0 me-2 w-20px h-20px' icon='Info' color='danger' />
					<p className='small m-0'>
						We couldn't get the videos from provided link. Please try again.
					</p>
				</Alert>
			)}

			{fileError === 'duration_error' && (
				<Alert
					color='danger'
					className={classNames(
						'text-gray-700 border-radius-8 border-danger-subtle bg-danger-subtle py-1 ps-2',
						styles.alertBox,
					)}
					isLight
					borderWidth={1}
					isDismissible>
					<Icon className='flex-shrink-0 me-2 w-20px h-20px' icon='Info' color='danger' />
					<p className='small m-0'>
						We couldn't get the videos from provided link as video duration limit exceed
						from 30 mintues. Please try again.
					</p>
				</Alert>
			)}

			<InputGroup>
				<InputGroupText>
					<Icon className='text-gray-600 fs-3' icon='Link' forceFamily='material' />
				</InputGroupText>

				<Close
					className={classNames(
						styles.crossIcon,
						'text-gray-600 position-absolute w-16px h-16px cursor-pointer z-6',
						{
							'd-none': !fieldValue,
						},
					)}
					onClick={handleOnClear}
				/>

				<Input
					className='fw-medium'
					id='video-url'
					placeholder='Drop a video URL'
					aria-label='video-url'
					ariaDescribedby='video-url'
					type='search'
					onChange={handleOnChange}
					isTouched={fieldValue !== ''}
					value={fieldValue}
					invalidFeedback={fieldError}
					isValid={fieldError === '' && fieldValue !== ''}
				/>
			</InputGroup>
			<p className='text-gray-600 small mt-3'>{infoText}</p>
		</>
	);
};

export default UrlVideoUpload;
