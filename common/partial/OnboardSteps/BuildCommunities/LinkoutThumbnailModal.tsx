/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable @next/next/no-img-element */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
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
import { useLinkThumbnailStyle } from '@common/partial/ManagePosts/LinkoutsModify/styles';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import 'cropperjs/dist/cropper.css';
import { createFileFromCanvas } from '@common/function/createFileFromCanvas';
import { getBlobOrImage } from '@common/function/getBloborImage';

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

	// CONVERT IMAGE BLOB STRING TO FILE
	const convertImageUrlToBlob = async (imgurl: string) => {
		try {
			const timestamp = Date.now();
			const blob = await getBlobOrImage(imgurl);
			const file = new File([blob], `linkouts_${timestamp}.png`, {
				type: 'image/png',
			});

			setUploadedImage(file);
		} catch (error) {
			console.error('Error converting image URL to Blob:', error);
		}
	};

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

	return (
		<div className='position-relative'>
			<label className='form-label' htmlFor='thumbnailLink'>
				Thumbnail
			</label>
			{imageUrl ? (
				<div className={classNames(styles.imageContainer, styles.imageContainerHover)}>
					<img
						src={imageUrl}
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
						className='bg-gray-100 rounded-1 cursor-pointer d-flex align-items-center justify-content-center text-gray-600 text-center border-gray-200'
						style={{
							width: '100px',
							height: '100px',
						}}>
						<img src={PlaceholderImage} className='w-48px h-48px' alt='placeholder' />
					</div>
				</FileUpload>
			)}

			<div className='col-auto position-relative' />
			<p className='text-gray-600 mt-3 m-0 fs-10px'>File type: .jpg, .png, .jpeg</p>
			<p className='text-gray-600 fs-10px'>File dimension: 16 x 16</p>
		</div>
	);
};

interface IImageCropperModalProps {
	uploadedImage?: File;
	setImageUrl: any;
	onCancelCallback: () => void;
	setUploadedImage: (arg: File | null) => void;
	isModalOpen: boolean;
	setIsModalOpen: (arg: boolean) => void;
}

const ImageCropperModal = ({
	uploadedImage,
	setImageUrl,
	onCancelCallback,
	setUploadedImage,
	isModalOpen,
	setIsModalOpen,
}: IImageCropperModalProps) => {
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
		const canvas = cropperRef.current.cropper.getCroppedCanvas();

		createFileFromCanvas(canvas, 'linkouts', 0.7, (file) => {
			const newURL = URL.createObjectURL(file);
			setImageUrl(newURL);
			setUploadedImage(file);
			setIsModalOpen(false); // Modal close and pass file in props to parent component
		});
	};

	const onCancel = () => {
		setImageSrc('');
		setIsLoading(false);
		onCancelCallback();
		setUploadedImage(null); // CHECK
	};

	return (
		<Modal
			setIsOpen={setIsModalOpen}
			isOpen={isModalOpen}
			titleId='create-brand'
			isCentered
			isAnimation={false}>
			<ModalHeader setIsOpen={setIsModalOpen}>
				<ModalTitle id='create-brand'>Thumbnail</ModalTitle>
			</ModalHeader>
			<ModalBody>
				<div className='row g-4'>
					<div className='col-12'>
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
					</div>

					<div className='col-12 d-flex align-items-center justify-content-between gap-3'>
						<FormGroup>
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

						<span>or</span>

						<div className='flex-shrink-0'>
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
						</div>
					</div>
				</div>
			</ModalBody>
			<ModalFooter>
				<Button color='primary' isLink onClick={onCancel}>
					Cancel
				</Button>
				<Button color='primary' onClick={getCroppedImage}>
					Save
				</Button>
			</ModalFooter>
		</Modal>
	);
};

export default ImageCropperModal;
