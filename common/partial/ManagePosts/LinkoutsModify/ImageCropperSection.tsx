import React, { useState, useEffect, useRef } from 'react';
import Cropper from 'react-cropper';
import classNames from 'classnames';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import Spinner from '@components/bootstrap/Spinner';
import FileUpload from '@components/post-onboard/FilesUpload';
import PlaceholderImage from '@assets/images/image-placeholder.png';
import Button from '@components/bootstrap/Button';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Icon from '@components/icon/Icon';
import Input from '@components/bootstrap/forms/Input';
import { createFileFromCanvas } from '@common/function/createFileFromCanvas';
import { getBlobOrImage } from '@common/function/getBloborImage';
import { COLORS } from '@styles/colors';
import { useLinkThumbnailStyle } from './styles';
import 'cropperjs/dist/cropper.css';

export const ThumbnailPreview = ({
	imageUrl,
	showOverlay = true,
	setUploadedImage,
	setImageCropper,
	onRemoveImage,
}: {
	imageUrl: string;
	showOverlay?: boolean;
	setUploadedImage: (arg: any) => void;
	setImageCropper: (arg: boolean) => void;
	onRemoveImage: (arg: any) => void;
}) => {
	const styles = useLinkThumbnailStyle();

	// GET IMAGE FORM FILE EXPLORER AND CONVERT IT INTO BLOB DATA AND RENDERED ON CROPPER
	const handleFileChange = (imageFile: any) => {
		const file = imageFile;
		if (file) {
			const reader = new FileReader();

			// Load the file and convert it to a Base64 string
			reader.onloadend = () => {
				const base64String = reader.result as string;
				convertImageUrlToBlob(base64String);
			};

			// Read the file as a Data URL (Base64)
			reader.readAsDataURL(file);
		}
	};

	// CONVERT IMAGE BLOB STRING TO FILE
	const convertImageUrlToBlob = async (imageUrl: string) => {
		try {
			const timestamp = Date.now();
			const blob = await getBlobOrImage(imageUrl);
			// const file = new File([blob], 'image.jpg', { type: blob.type });
			const file = new File([blob], `linkouts_${timestamp}.png`, {
				type: 'image/png',
			});

			setUploadedImage(file);
		} catch (error) {
			console.error('Error converting image URL to Blob:', error);
		}
	};

	return (
		<div className='position-relative'>
			<label className='form-label' htmlFor='thumbnailLink'>
				Link thumbnail
			</label>
			{imageUrl ? (
				<div className={classNames(styles.imageContainer, styles.imageContainerHover)}>
					<img
						src={imageUrl} // formik.values.profileUrl
						className='rounded-1 h-100 w-100 object-fit-contain'
						alt='Profile'
					/>

					{showOverlay && (
						<div className={styles.imageBackground}>
							<div className='text-center user-select-none'>
								<span
									className='fw-medium'
									onClick={() => {
										setImageCropper(true);
										convertImageUrlToBlob(imageUrl); // ADDED
									}}>
									Edit
								</span>
								<br />

								<span
									className='fw-medium'
									onClick={() => {
										onRemoveImage(null); // BY ME
										setUploadedImage(null); // DEFAULT (HANDLED ON THIS BEFORE)
									}}>
									Remove
								</span>
							</div>
						</div>
					)}
				</div>
			) : (
				<FileUpload
					types={['png', 'jpg', 'jpeg']}
					maxFileSize={2}
					setUploadedFile={handleFileChange}
					fieldDisabled
					onSuccess={() => {
						setImageCropper(true);
					}}>
					<div
						className='bg-gray-100 rounded-1 cursor-pointer d-flex align-items-center justify-content-center text-gray-600 text-center'
						style={{
							width: '100px',
							height: '100px',
							border: `1px solid ${COLORS.gray200}`,
						}}>
						<img src={PlaceholderImage} className='w-48px h-48px' alt='placeholder' />
					</div>
				</FileUpload>
			)}

			<div className='col-auto position-relative'></div>
			<p className='text-gray-600 mt-3 m-0 fs-10px'>File type: .jpg, .png, .jpeg</p>
			<p className='text-gray-600 fs-10px'>File dimension: 16 x 16</p>
		</div>
	);
};

interface IImageCropperSectionProps {
	uploadedImage?: File;
	setImageUrl: any;
	onCancelCallback: () => void;
	setUploadedImage: (arg: File | null) => void;
}

const ImageCropperSection = ({
	uploadedImage,
	setImageUrl,
	onCancelCallback,
	setUploadedImage,
}: IImageCropperSectionProps) => {
	const cropperRef = useRef<any>(null);
	const [imageSrc, setImageSrc] = useState<string>('');
	const [isLoading, setIsLoading] = useState(false);

	useEffect(() => {
		if (uploadedImage) {
			setImageSrc(URL.createObjectURL(uploadedImage));
		}
	}, [uploadedImage]);

	const validationSchemaURL = Yup.object({
		url: Yup.string()
			.required('You’ll need to enter a URL.')
			.matches(
				/^https?:\/\/([\w-]+(?:\.[\w-]+)*)(:\d+)?(\/\S*)?$/,
				'Sorry, but this URL is invalid.',
			)
			.min(3, 'URL must have at least 3 characters.'),
	});

	// GET IMAGE FORM FILE EXPLORER AND CONVERT IT INTO BLOB DATA AND RENDERED ON CROPPER
	const handleFileChange = (imageFile: any) => {
		const file = imageFile;
		if (file) {
			const reader = new FileReader();
			// Load the file and convert it to a Base64 string
			reader.onloadend = () => {
				const base64String = reader.result as string;
				setImageSrc(base64String);
			};
			// Read the file as a Data URL (Base64)
			reader.readAsDataURL(file);
		}
	};

	// GET IMAGE FROM URL AND RENDER ON CROPPER FORM
	const innerFormikForm = useFormik({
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
							setImageSrc(base64data);
						}
					};
					reader.readAsDataURL(blob);
				})
				.catch((error) => {
					innerFormikForm.setErrors({ url: 'Sorry, but this URL is invalid.' });
					console.error('Error fetching image:', error);
				})
				.finally(() => {
					setIsLoading(false);
				});
		},
	});

	// GET FINAL RESULT AFTER CROP IMAGE
	const getCroppedImage = async () => {
		if (!cropperRef.current) return;

		try {
			const canvas = cropperRef.current.cropper.getCroppedCanvas();
			createFileFromCanvas(canvas, 'linkouts', 0.7, (file) => {
				const newURL = URL.createObjectURL(file);
				setImageUrl(newURL);
				setUploadedImage(file);
			});
		} catch (error) {
			//
		}
	};

	const onCancel = () => {
		setImageSrc('');
		setIsLoading(false);
		onCancelCallback();
		setUploadedImage(null); // CHECK
	};

	return (
		<div className='d-flex flex-column h-100 justify-content-between'>
			<div style={{ maxHeight: '300px' }}>
				{imageSrc ? (
					<Cropper
						style={{ height: 300, width: '100%' }}
						zoomable={false}
						zoomTo={1}
						autoCropArea={1}
						initialAspectRatio={1}
						preview='.img-preview'
						src={imageSrc}
						ref={cropperRef}
						viewMode={1}
						guides
						aspectRatio={1}
						minCropBoxHeight={10}
						minCropBoxWidth={10}
						background
						responsive
						checkOrientation={false}
					/>
				) : (
					<div className='h-100 d-flex justify-content-center align-items-center'>
						<Spinner color='primary' />
					</div>
				)}

				<div className='mt-5'>
					<div className='d-flex flex-column align-items-center justify-content-between text-center'>
						<FileUpload
							types={['png', 'jpg', 'jpeg']}
							maxFileSize={2}
							setUploadedFile={handleFileChange} // setUploadedImage
							fieldDisabled>
							<Button
								type='button'
								color='primary'
								isOutline
								className='position-relative'>
								Choose File
							</Button>
						</FileUpload>

						<p className='align-content-center mt-2'>or</p>

						<FormGroup className='w-100'>
							<InputGroup className='text-start'>
								<InputGroupText>
									<Icon icon='link' size='lg' className='text-gray-600' />
								</InputGroupText>
								<Input
									id='url'
									type='text'
									onChange={innerFormikForm.handleChange}
									onBlur={innerFormikForm.handleBlur}
									value={innerFormikForm.values.url}
									isValid={innerFormikForm.isValid}
									isTouched={innerFormikForm.touched.url}
									invalidFeedback={innerFormikForm.errors.url}
									validFeedback='Looks good!'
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
										// isDisable={!innerFormikForm.isValid}
										isDisable
										onClick={innerFormikForm.handleSubmit}>
										Upload
									</Button>
								)}
							</InputGroup>
						</FormGroup>
					</div>
				</div>
			</div>

			{/* FOOTER */}
			<div className='d-flex gap-3 mt-3'>
				<Button color='primary' onClick={getCroppedImage}>
					Done
				</Button>
				<Button color='primary' isLink onClick={onCancel}>
					Cancel
				</Button>
			</div>
		</div>
	);
};

export default ImageCropperSection;
