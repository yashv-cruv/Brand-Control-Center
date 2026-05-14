import React, { FC, useState, createRef, useEffect } from 'react';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Icon from '@components/icon/Icon';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import { uploadFileWithSignedUrl } from '@lib/api/onbordingstep';
import showNotification from '@components/extras/showNotification';
import { createFileFromCanvas } from '@common/function/createFileFromCanvas';
import ImageCropper from './ImageCropper';
import { getUploadPathForFile } from './getUploadPathForFile';

interface IImageCropperAndUploaderProps {
	imageSource: File | string;
	aspectRatio?: number;
	targetFileName: string;
	maxFileSizeMB: number;
	onModalClose: () => void;
	onUploadUrlCreate: ({ fileName, fileUrl }: { fileName: string; fileUrl: string }) => void;
	onCancel: () => void;
	onFileDetails?: (file: any) => void;
	fileDetails?: boolean;
}

const ImageCropperAndUploader: FC<IImageCropperAndUploaderProps> = ({
	imageSource,
	aspectRatio,
	targetFileName,
	maxFileSizeMB,
	onCancel,
	onModalClose,
	onUploadUrlCreate,
	onFileDetails,
	fileDetails = false,
}) => {
	const cropperRef = createRef<any>();
	const [image, setImage] = useState<string>('');
	const [fileSizeError, setFileSizeError] = useState(false);
	const [isUploading, setIsUploading] = useState(false);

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
		onSubmit: (values, { setSubmitting }) => {
			setSubmitting(true);
			fetch(values.url)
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
				.finally(() => setSubmitting(false));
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
			const maxSize = maxFileSizeMB * 1024 * 1024;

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

	const submitImageUpload = async () => {
		const cropper = cropperRef.current?.cropper;
		if (!cropper) return; // Early exit if cropper is undefined

		const canvas = cropper.getCroppedCanvas();
		if (!canvas) return; // Early exit if canvas is undefined

		// Convert the canvas to a Blob and create a File object
		const file = await createFileFromCanvas(canvas, targetFileName, 0.7);

		if (!file) {
			console.error('Failed to create a file from canvas.');
			return; // Early exit if file creation fails
		}

		if (fileDetails) {
			if (onFileDetails) onFileDetails(file);
			onCancel();
			return;
		}

		setIsUploading(true);
		const fileUploaded = await uploadFileWithSignedUrl(
			getUploadPathForFile(file.name, targetFileName),
			file,
		);

		if (fileUploaded) {
			const generatedURL = `${process.env.NEXT_PUBLIC_MEDIA_URL}/${getUploadPathForFile(
				file.name,
				targetFileName,
			)}`;
			onUploadUrlCreate({ fileName: file.name, fileUrl: generatedURL });
			onModalClose();
		} else {
			showNotification('Error', 'Opps, Something went wrong!');
		}
		setIsUploading(false);
	};

	// Convert imageSource to a string: if it's an object, create a URL; otherwise, use it directly as a string
	useEffect(() => {
		if (imageSource) {
			setImage(
				typeof imageSource === 'object' ? URL.createObjectURL(imageSource) : imageSource,
			);
		}
	}, [imageSource]);

	const isValidFormat =
		image.startsWith('https') || (image.length >= 10 && image.slice(5, 10) === 'image');

	const getAllowedFileTypes = (): string => {
		const baseFileTypes = ['image/png', 'image/jpeg', 'image/jpg'];

		if (targetFileName === 'brandFavicon') {
			baseFileTypes.push('image/x-icon');
		}
		return baseFileTypes.join(', ');
	};

	return (
		<>
			{image && isValidFormat && (
				<div style={{ maxHeight: '400px' }}>
					<ImageCropper
						uploadedImage={image}
						ref={cropperRef}
						config={{
							aspectRatio,
							style: { height: '217px', width: '100%' },
						}}
					/>
				</div>
			)}

			{image && !isValidFormat && (
				<div
					className='d-flex flex-column align-items-center justify-content-center mt-2 mb-2 bg-l25-light w-100'
					style={{ height: 217 }}>
					<p className='text-danger m-0'>Unable to upload the file</p>
					<small className='text-muted'>Supported file type: .jpg, .png, .jpeg</small>
				</div>
			)}

			<div className='my-4'>
				{fileSizeError && (
					<p className='fw-medium small text-danger text-center'>
						File size exceeds {maxFileSizeMB} MB
					</p>
				)}

				<form onSubmit={formikUrl.handleSubmit}>
					<div className='row px-3 mb-2'>
						<div className='col-12'>
							<div className='d-flex justify-content-between align-items-start'>
								<FormGroup className='w-70' id='url'>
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
											// disabled={isUploading}
											disabled
										/>
										{formikUrl.isSubmitting ? (
											<Button
												isLink
												color='primary'
												// isDisable={formikUrl.isSubmitting}
												isDisable>
												<Spinner isSmall />
											</Button>
										) : (
											<Button
												type='submit'
												color='primary'
												isLight
												className='px-4'
												// isDisable={!formikUrl.isValid || isUploading}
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
									className='position-relative'
									isDisable={isUploading}>
									Choose file
									<input
										className='position-absolute start-0 top-0 border-radius-12 cursor-pointer h-36px opacity-0'
										style={{
											width: '122px',
										}}
										type='file'
										accept={getAllowedFileTypes()}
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
							isDisable={!isValidFormat || fileSizeError || isUploading}
							onClick={onCancel}>
							Cancel
						</Button>
						<Button
							type='button'
							color='primary'
							isDisable={!isValidFormat || fileSizeError || isUploading}
							onClick={submitImageUpload}>
							{isUploading && <Spinner inButton isSmall />}
							Save
						</Button>
					</div>
				</div>
			</div>
		</>
	);
};

export default ImageCropperAndUploader;
