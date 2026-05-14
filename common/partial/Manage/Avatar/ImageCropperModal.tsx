import React, { FC, useState, useEffect, useRef } from 'react';
import Cropper from 'react-cropper';
import { FaceDetector, FilesetResolver } from '@mediapipe/tasks-vision';
import 'cropperjs/dist/cropper.css';
import showNotification from '@components/extras/showNotification';
import { uploadAvatarAssetsAPI } from '@lib/api/avatar';
import { putImage } from '@lib/api/onbordingstep';
import Spinner from '@components/bootstrap/Spinner';
import { useManageAvatarStore } from '@providers/stores/Manage/avatar';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';

interface IImageCropperModalProps {
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	uploadedImage?: File;
	formik: any;
}

const ImageCropperModal: FC<IImageCropperModalProps> = ({
	isOpen,
	setIsOpen,
	uploadedImage,
	formik,
}) => {
	const cropperRef = useRef<any>(null);
	const [imageSrc, setImageSrc] = useState<string>('');
	const [isLoading, setIsLoading] = useState(false);
	const {
		setAvatarImageDetails,
		avatarAudioDetails,
		existingAvatarDetails,
		setFaceDetectionError,
	} = useManageAvatarStore();

	useEffect(() => {
		if (uploadedImage) {
			setImageSrc(URL.createObjectURL(uploadedImage));
		}
	}, [uploadedImage]);

	const handleFileUpload = async (imageFile: File) => {
		try {
			const payload = {
				extensions: ['png'],
			};
			if (existingAvatarDetails) {
				Object.assign(payload, { avatar_id: existingAvatarDetails.avatar_id });
			}
			if (avatarAudioDetails && !existingAvatarDetails) {
				Object.assign(payload, { avatar_id: avatarAudioDetails.avatar_id });
			}

			const res = await uploadAvatarAssetsAPI(payload);
			setAvatarImageDetails(res.data[0]);
			await putImage(imageFile, res.data[0].presigned_url);
			setIsOpen(false);
		} catch (err) {
			console.error('Upload failed', err);
			showNotification('Oops, something went wrong!', 'Failed to upload avatar image');
		} finally {
			setIsLoading(false);
		}
	};

	const detectFace = async () => {
		if (!cropperRef.current) return;

		setIsLoading(true);

		try {
			const filesetResolver = await FilesetResolver.forVisionTasks(
				'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm',
			);
			const faceDetector = await FaceDetector.createFromOptions(filesetResolver, {
				baseOptions: {
					modelAssetPath:
						'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite',
				},
				runningMode: 'IMAGE',
			});

			const canvas = cropperRef.current.cropper.getCroppedCanvas();
			const imageBitmap = await createImageBitmap(canvas);
			const results = faceDetector.detect(imageBitmap);

			if (
				results.detections.length === 1 &&
				results.detections[0].categories[0].score * 100 > 70
			) {
				const { boundingBox }: any = results.detections[0];
				const { originX, originY, width, height } = boundingBox;

				// Calculate maximum possible padding
				const maxPaddingX = Math.min(originX, canvas.width - (originX + width));
				const maxPaddingY = Math.min(originY, canvas.height - (originY + height));
				const customPadding = 200.0 * (canvas.width / 1080.0);
				const padding = Math.min(customPadding, maxPaddingX, maxPaddingY);

				// Create a canvas to draw the cropped image with adjusted padding
				const paddedCanvas = document.createElement('canvas');
				const context = paddedCanvas.getContext('2d');
				paddedCanvas.width = width + padding * 2;
				paddedCanvas.height = height + padding * 2;

				// Draw the cropped image with adjusted padding
				context!.drawImage(
					canvas,
					originX - padding,
					originY - padding,
					width + padding * 2,
					height + padding * 2,
					0,
					0,
					width + padding * 2,
					height + padding * 2,
				);

				// Resize the padded canvas to fit within 512x512
				const finalCanvas = document.createElement('canvas');
				const finalContext = finalCanvas.getContext('2d');
				finalCanvas.width = 512;
				finalCanvas.height = 512;

				const scale = Math.min(512 / (width + padding * 2), 512 / (height + padding * 2));
				const scaledWidth = (width + padding * 2) * scale;
				const scaledHeight = (height + padding * 2) * scale;
				const offsetX = (512 - scaledWidth) / 2;
				const offsetY = (512 - scaledHeight) / 2;

				finalContext!.drawImage(paddedCanvas, offsetX, offsetY, scaledWidth, scaledHeight);

				// Convert the resized canvas to a data URL
				const dataUrl = finalCanvas.toDataURL('image/png');
				const blob = await (await fetch(dataUrl)).blob();
				const imageFile = new File([blob], 'avatar.png', { type: 'image/png' });
				await handleFileUpload(imageFile);
				formik.setFieldValue('profileUrl', dataUrl);
				setFaceDetectionError(null);
			} else {
				if (results.detections.length !== 1 && results.detections.length > 1) {
					setFaceDetectionError(
						'Multiple face detected, Please Try uploading the photo again',
					);
				} else {
					setFaceDetectionError(
						'Face is not detected, Please Try uploading the photo again',
					);
				}

				formik.setFieldValue('profileUrl', '');
				setIsOpen(false);
			}
		} catch (error) {
			console.error('Face detection failed', error);
			showNotification('Oops, something went wrong!', 'Face detection failed');
			setIsOpen(false);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			titleId='delete-loop-modal'
			isCentered
			isAnimation={false}>
			<div className='p-2'>
				<ModalHeader setIsOpen={setIsOpen} className='align-items-start'>
					<ModalTitle tag='h4' className='fw-semibold' id='delete-loop-modal'>
						Avatar Image
					</ModalTitle>
				</ModalHeader>
				<ModalBody>
					<div style={{ maxHeight: '400px' }}>
						{imageSrc ? (
							<Cropper
								style={{ height: 400, width: '100%' }}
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
				</ModalBody>
				<ModalFooter>
					<Button
						isLink
						color='primary'
						isDisable={isLoading}
						onClick={() => setIsOpen(false)}>
						Cancel
					</Button>
					<Button color='primary' onClick={detectFace} isDisable={isLoading}>
						{isLoading ? <Spinner isSmall /> : 'Upload'}
					</Button>
				</ModalFooter>
			</div>
		</Modal>
	);
};

export default ImageCropperModal;
