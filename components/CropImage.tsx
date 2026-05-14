import React, { FC, useState, createRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import Cropper from 'react-cropper';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { createFileFromCanvas } from '@common/function/createFileFromCanvas';
import Button from './bootstrap/Button';
import 'cropperjs/dist/cropper.css';
import Spinner from './bootstrap/Spinner';
import InputGroup, { InputGroupText } from './bootstrap/forms/InputGroup';
import Icon from './icon/Icon';

interface CropImageProps {
	onCropperImage?: any;
	onCropperRef?: any;
	brandImage?: any;
	onSetModalClose?: any;
	aspectRatio?: any;
	fileName?: string;
	maxSizeMB: number;
	onFileChange: (arg: any) => void;
}
const CropImage: FC<CropImageProps> = ({
	onCropperRef,
	onCropperImage,
	brandImage,
	onSetModalClose,
	aspectRatio,
	fileName,
	maxSizeMB,
	onFileChange,
}) => {
	const [image, setImage] = useState('');
	const cropperRef = createRef<any>();
	const [fileSizeError, setFileSizeError] = useState(false);
	const [isLoading, setIsLoading] = useState(false);

	const validationSchemaURL = Yup.object({
		url: Yup.string()
			.required('You’ll need to enter a URL.')
			.matches(
				/^https?:\/\/([\w-]+(?:\.[\w-]+)*)(:\d+)?(\/\S*)?$/,
				'Sorry, but this URL is invalid.',
			)
			.min(3, 'URL must have at least 3 characters.'),
	});

	const formikUrl = useFormik({
		initialValues: {
			url: '',
		},
		validationSchema: validationSchemaURL,
		validateOnChange: true,
		validateOnMount: true,
		onSubmit: ({ url }) => {
			setIsLoading(true);
			fetch(url)
				.then((res) => res.blob())
				.then((blob) => {
					const reader = new FileReader();
					reader.onloadend = () => {
						const base64data = reader.result;
						if (typeof base64data === 'string') {
							setImage(base64data);
						}
					};
					reader.readAsDataURL(blob);
				})
				.catch((error) => {
					formikUrl.setErrors({ url: 'Sorry, but this URL is invalid.' });
					console.error('Error fetching image:', error);
				})
				.finally(() => {
					setIsLoading(false);
				});
		},
	});

	const onChange = (e: any) => {
		setFileSizeError(false);
		e.preventDefault();
		let files;
		if (e.dataTransfer) {
			files = e.dataTransfer.files;
		} else if (e.target) {
			files = e.target.files;
		}

		if (files && files.length > 0) {
			const file = files[0];
			const maxSize = maxSizeMB * 1024 * 1024; // 1 MB in bytes

			if (file.size > maxSize) {
				// File size exceeds the maximum allowed size
				setFileSizeError(true);
				return;
			}

			const reader = new FileReader();
			reader.onload = () => {
				setImage(reader.result as any);
			};
			reader.readAsDataURL(file);
		}

		e.target.value = '';
	};

	const getCropData = () => {
		if (typeof cropperRef.current?.cropper !== 'undefined') {
			const canvas = cropperRef.current?.cropper.getCroppedCanvas();
			onCropperImage(cropperRef.current?.cropper.getCroppedCanvas().toDataURL());

			// Selected file will be changed in parent component "BRAND PROFILE IMAGE"
			onFileChange(image);

			if (canvas) {
				createFileFromCanvas(canvas, fileName, 0.7, (file) => {
					onCropperRef(file);
					onSetModalClose(false);
				});
			}
		}
	};

	useEffect(() => {
		if (brandImage) {
			setImage(brandImage);
		}
	}, [brandImage]);

	const isValidFormat =
		image.startsWith('https') || (image.length >= 10 && image.slice(5, 10) === 'image');

	return (
		<>
			{image && isValidFormat && (
				<Cropper
					viewMode={1}
					minCropBoxHeight={10}
					minCropBoxWidth={10}
					background
					responsive
					autoCropArea={1}
					checkOrientation={false}
					zoomable={false}
					zoomTo={1}
					initialAspectRatio={1}
					ref={cropperRef}
					src={image}
					guides
					aspectRatio={aspectRatio}
					style={{ height: 217, width: '100%' }}
				/>
			)}

			{image && !isValidFormat && (
				<div
					className='d-flex flex-column align-items-center justify-content-center mt-2 mb-2 bg-l25-light'
					style={{ height: 217, width: '100%' }}>
					<p className='text-danger m-0'>Unable to upload the file</p>
					<small className='text-muted'>Supported file type: .jpg, .png, .jpeg</small>
				</div>
			)}

			<div className='my-4'>
				{fileSizeError && (
					<p className='fw-medium small text-danger text-center'>
						File size exceeds {maxSizeMB} MB
					</p>
				)}

				<form onSubmit={formikUrl.handleSubmit}>
					<div className='row px-3 mb-2'>
						<div className='col-12'>
							<div className='d-flex justify-content-between align-items-start'>
								<FormGroup
									id='url'
									style={{
										width: '70%',
									}}>
									<InputGroup className='text-start'>
										<InputGroupText>
											<Icon
												icon='link'
												className='w-20px h-20px'
												style={{
													color: '#7F8388',
												}}
											/>
										</InputGroupText>
										<Input
											id='url'
											type='text'
											onChange={formikUrl.handleChange}
											onBlur={formikUrl.handleBlur}
											value={formikUrl.values.url}
											isValid={formikUrl.isValid}
											isTouched={formikUrl.touched.url}
											invalidFeedback={formikUrl.errors.url}
											placeholder='Enter image URL'
											disabled
										/>
										{isLoading ? (
											<Button
												isLink
												color='primary'
												// isDisable={isLoading}
												isDisable>
												<Spinner isSmall />
											</Button>
										) : (
											<Button
												type='submit'
												color='primary'
												isLight
												className='px-4'
												// isDisable={!formikUrl.isValid}
												isDisable>
												Upload
											</Button>
										)}
									</InputGroup>
								</FormGroup>
								<p className='align-content-center mt-2'>or</p>
								<Button
									type='button'
									color='primary'
									isOutline
									className='position-relative'>
									{' '}
									Choose file
									<input
										className='position-absolute start-0 top-0 border-radius-12 cursor-pointer h-36px opacity-0'
										style={{
											width: '122px',
										}}
										type='file'
										accept='image/png, image/jpeg, image/jpg, image/ico'
										title='upload image'
										onChange={onChange}
									/>
								</Button>
							</div>
						</div>
					</div>
				</form>

				<div className='row mt-3 px-3'>
					<div className='d-flex gap-3 justify-content-end col-12'>
						<Button
							type='button'
							className='text-primary'
							isDisable={!isValidFormat || fileSizeError}
							onClick={() => {
								onSetModalClose(false);
							}}>
							Cancel
						</Button>
						<Button
							type='button'
							color='primary'
							isDisable={!isValidFormat || fileSizeError}
							onClick={getCropData}>
							Save
						</Button>
					</div>
				</div>
			</div>
		</>
	);
};
CropImage.propTypes = {
	onCropperImage: PropTypes.string,
	onCropperRef: PropTypes.func.isRequired,
};
CropImage.defaultProps = {
	onCropperImage: undefined,
};

export default CropImage;
