import { useRef, useState } from 'react';
import Button from '@components/bootstrap/Button';
import classNames from 'classnames';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import { uploadThumbnailAPI } from '@lib/api/post';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import { newGenerateThumbnail, VideoThumbnailGenerator } from '../VideoThumbnailGenerator';
import { useThumbnailPreviewStyles, useThumbnailSliderStyles } from './styles';
import ImageCropperAndUploader from '../ImageProcessing/ImageCropperAndUploader';

interface IModalProps {
	videoURL: string;
	isModalOpen: boolean;
	setIsModalOpen: (arg: boolean) => void;
	onSuccess: (arg: string) => void;
	from: 'post' | 'curate';
}

const VideoThumbnailsSelectionModal = ({
	videoURL,
	isModalOpen,
	setIsModalOpen,
	onSuccess,
	from,
}: IModalProps) => {
	const { videoPreviewContainer } = useThumbnailPreviewStyles();
	const { thumbnailsSliderContainer, ...styles } = useThumbnailSliderStyles();

	const [isUploading, setIsUploading] = useState(false);
	const [dragging, setDragging] = useState(false);
	const [leftPosition, setLeftPosition] = useState(0); // Position of draggable

	const [imageSource, setImageSource] = useState('');
	const [isCropperModalOpen, setIsCropperModalOpen] = useState(false);
	const [fileSizeError, setFileSizeError] = useState(false);
	const [imageSrc, setImageSrc] = useState<string>('');
	const [uploadThumbnailFile, setUploadThumbnailFile] = useState<File | null>();
	const maxSizeMB = 5;

	const parentRef = useRef(null);
	const videoRef = useRef(null);
	const overlayVideoRef = useRef(null);
	const draggableWidth = 68; // Width of the draggable div

	// Handle dragging the div
	const handleMouseMove = (e: any) => {
		if (!dragging || !parentRef.current || !videoRef.current || !overlayVideoRef.current)
			return;

		// @ts-ignore
		const parentWidth = parentRef.current.offsetWidth;
		// @ts-ignore
		const parentLeft = parentRef.current.getBoundingClientRect().left;
		// @ts-ignore
		const videoTotalDuration = videoRef.current.duration;

		// Calculate new left position
		let newLeftPosition = e.clientX - parentLeft;

		// Ensure the div stays within bounds (0% to 100%)
		if (newLeftPosition < 0) newLeftPosition = 0;
		else if (newLeftPosition > parentWidth - draggableWidth) {
			newLeftPosition = parentWidth - draggableWidth;
		}

		const currentPercentage = (newLeftPosition / (parentWidth - draggableWidth)) * 100;
		setLeftPosition(newLeftPosition);

		if (videoTotalDuration > 0) {
			const skipDuration = (videoTotalDuration * currentPercentage) / 100;
			// @ts-ignore
			videoRef.current.currentTime = skipDuration;
			// @ts-ignore
			overlayVideoRef.current.currentTime = skipDuration;
		}
	};

	// Handle the end of the drag
	const handleMouseUp = () => {
		setDragging(false);
		document.removeEventListener('mousemove', handleMouseMove);
		document.removeEventListener('mouseup', handleMouseUp);
	};

	// Handle the start of the drag
	const handleMouseDown = () => {
		setDragging(true);
		setImageSrc('');
		document.addEventListener('mousemove', handleMouseMove);
		document.addEventListener('mouseup', handleMouseUp);
	};

	const onClose = () => {
		setLeftPosition(0);
		setIsUploading(false);
		setIsModalOpen(false);
		setImageSrc('');
		setIsCropperModalOpen(false);
	};

	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const uploadThumbnail = async () => {
		setIsUploading(true);

		try {
			const thumbnail = await newGenerateThumbnail({
				video: videoRef?.current,
				startGenerate: true,
			});

			const uploadAndHandleSuccess = async (file: File) => {
				const filePath = `uploads/thumbnails/${file.name}`;
				const data = await uploadThumbnailAPI(
					filePath,
					file,
					undefined,
					undefined,
					undefined,
					from,
				);

				if (data) {
					onSuccess(filePath);
					onClose();
				}
			};

			// Check and upload user-selected file
			if (uploadThumbnailFile && imageSrc) {
				await uploadAndHandleSuccess(uploadThumbnailFile);
			}

			// Check and upload auto-generated thumbnail
			if (thumbnail instanceof File && !imageSrc) {
				await uploadAndHandleSuccess(thumbnail);
			}
		} catch (error) {
			showNotification('Error', 'Edit cover later or try another thumbnail');
		} finally {
			setIsUploading(false);
		}
	};

	return (
		<Modal
			isCentered
			isScrollable
			isOpen={isModalOpen}
			setIsOpen={onClose}
			isAnimation={false}
			isStaticBackdrop={isUploading}
			titleId='edit-cover-title'>
			<ModalHeader setIsOpen={() => (isUploading ? null : onClose())}>
				<ModalTitle id='edit-cover-title' className='d-flex align-items-end'>
					{imageSrc ? 'Edit Cover' : 'Upload Thumbnail'}
				</ModalTitle>
			</ModalHeader>
			<ModalBody
				style={{
					paddingBottom: isCropperModalOpen ? '0px' : '110px',
				}}>
				{isCropperModalOpen ? (
					<ImageCropperAndUploader
						imageSource={imageSource}
						aspectRatio={9 / 16}
						targetFileName='uploadThumbnail'
						maxFileSizeMB={10}
						onModalClose={() => setIsCropperModalOpen(false)}
						onUploadUrlCreate={() => {}}
						onCancel={() => {
							setIsCropperModalOpen(false);
						}}
						fileDetails
						onFileDetails={(file) => {
							setUploadThumbnailFile(file);
							setImageSrc(URL.createObjectURL(file));
						}}
					/>
				) : (
					<div className='row'>
						<div className='col-12 d-flex align-items-center justify-content-center mb-5'>
							<div className={classNames('bg-gray-200', videoPreviewContainer)}>
								{/* eslint-disable-next-line jsx-a11y/media-has-caption */}
								<video ref={videoRef} crossOrigin='anonymous' poster={imageSrc}>
									<source src={videoURL} />
								</video>
							</div>
						</div>
						<div className='col-12'>
							<div className='d-flex align-items-center justify-content-center'>
								<div className={thumbnailsSliderContainer}>
									{/* IMAGES LIST PREVIEW */}
									<div className={styles.thumbnailsList}>
										<VideoThumbnailGenerator videoURL={videoURL} />
									</div>

									{/* SLIDER */}
									{/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
									<div
										className={styles.thumbnailSlider}
										ref={parentRef}
										onMouseMove={handleMouseMove}
										onMouseUp={handleMouseUp}
										onMouseLeave={handleMouseUp}>
										{/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
										<div
											className={classNames(
												'bg-gray-200',
												styles.thumbnailSliderOverlay,
											)}
											style={{
												width: `${draggableWidth}px`,
												left: `${leftPosition}px`,
											}}
											onMouseDown={handleMouseDown}>
											{/* eslint-disable-next-line jsx-a11y/media-has-caption */}
											<video ref={overlayVideoRef} crossOrigin='anonymous'>
												<source src={videoURL} />
											</video>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				)}
			</ModalBody>
			<ModalFooter className={isCropperModalOpen ? 'p-0' : 'p-3'}>
				{!isCropperModalOpen && (
					<div className='d-flex justify-content-between w-100'>
						{imageSrc ? (
							<Button
								color='primary'
								isLink
								onClick={() => setIsCropperModalOpen(true)}>
								Edit Thumbnail
							</Button>
						) : (
							<Button
								color='primary'
								isLight
								icon='Upload'
								className='position-relative'>
								<input
									className='overflow-hidden position-absolute opacity-0 top-0 start-0 z-9 h-33px cursor-pointer'
									style={{
										width: '170px',
									}}
									type='file'
									accept='image/png, image/jpeg, image/jpg'
									title='upload image'
									onChange={(e: any) => {
										setFileSizeError(false);
										// Ensure that e is always an event object
										if (e.preventDefault) {
											e.preventDefault();
										}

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

											// Crop Image modal open if all condition valid e.g.: file size
											setIsCropperModalOpen(true);

											const reader = new FileReader();
											reader.onload = () => {
												setImageSource(reader.result as string);
											};
											reader.readAsDataURL(file);
										}

										e.target.value = '';
									}}
								/>
								{fileSizeError && (
									<p className='fw-medium small text-danger position-absolute left-0 right-0 mt-2 mb-0 fs-10px white-space-nowrap'>
										File size exceeds {maxSizeMB} MB
									</p>
								)}
								Upload Thumbnail
							</Button>
						)}
						<div>
							<Button
								color='primary'
								isLink
								onClick={onClose}
								isDisable={isUploading}>
								Cancel
							</Button>
							<Button
								color='primary'
								isDisable={isUploading}
								onClick={uploadThumbnail}>
								{isUploading && <Spinner isSmall inButton />}
								Save
							</Button>
						</div>
					</div>
				)}
			</ModalFooter>
		</Modal>
	);
};

export default VideoThumbnailsSelectionModal;
