import React, { FC, useEffect, useState } from 'react';
import { createUseStyles } from 'react-jss';
import classNames from 'classnames';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import Modal, { ModalBody, ModalHeader, ModalTitle } from '@components/bootstrap/Modal';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import ImageCropperAndUploader from './ImageCropperAndUploader';

interface IImagePreviewAndUploaderProps {
	width?: string;
	height?: string;
	radius?: '8px' | '12px' | '50%';
	zIndex?: number;
	overlay?: boolean;
	icon?: boolean;
	aspectRatio?: number;
	iconSize?: any;
	imgPath: string | null;
	targetFileName: string;
	isDisabled?: boolean;
	modalTitle: string;
	isModalOpen?: boolean;
	themeColor?: 'primary' | 'gray' | 'light';
	placeholderText?: string | undefined;
	isOnlyEdit?: boolean; // Only for when click on edit pen icon to open crop modal
	errorPlacement?: 'center' | 'left' | 'right';
	maxSizeMB?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
	backgroundSize?: string;
	isWebpSupported?: boolean;
	isCropModalOpen?(open: boolean): void;
	onUploadUrlCreate: ({ fileName, fileUrl }: { fileName: string; fileUrl: string }) => void;
	onRemoveImage?: () => void;
}

const useStyles = createUseStyles({
	imageContainer: {
		overflow: 'hidden',
		'&:hover $overlay': {
			// Define hover effect for overlay within imageContainer
			visibility: 'visible',
		},
	},
	overlay: {
		background: 'rgba(0, 0, 0, 0.60)',
		visibility: 'hidden', // Initially hide overlay
	},
});

const ImagePreviewAndUploader: FC<IImagePreviewAndUploaderProps> = ({
	width,
	height,
	radius,
	zIndex,
	overlay,
	icon,
	aspectRatio,
	iconSize,
	imgPath,
	targetFileName,
	isDisabled = false,
	modalTitle,
	isModalOpen,
	themeColor,
	placeholderText,
	isOnlyEdit = false,
	errorPlacement = 'left',
	maxSizeMB = 1,
	backgroundSize,
	isWebpSupported = true,
	isCropModalOpen,
	onUploadUrlCreate,
	onRemoveImage,
}) => {
	const classes = useStyles();
	const [isCropperModalOpen, setIsCropperModalOpen] = useState(false);

	const [imageSource, setImageSource] = useState(imgPath ?? '');
	const [fileSizeError, setFileSizeError] = useState(false);

	const handleInputImage = (e: any) => {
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
	};

	const setColor = () => {
		if (themeColor === 'gray') {
			return {
				bgColor: '#E9E9EA',
				editPenBg: '#323232',
				iconColor: 'dark',
			};
		}

		if (themeColor === 'light') {
			return {
				bgColor: '#F5F5F5',
				editPenBg: '#323232',
				iconColor: 'dark',
			};
		}

		return {
			bgColor: '#DBE1FE',
			editPenBg: '#323232',
			iconColor: 'info',
		};
	};

	// TODO: MOVE THIS MODAL OPEN CLOSE STATE IN PARENT COMPONENT
	useEffect(() => {
		if (isCropModalOpen) {
			isCropModalOpen(isCropperModalOpen);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isCropperModalOpen]);

	// TODO: REMOVE THIS USE EFFECT
	useEffect(() => {
		if (imgPath) {
			setImageSource(imgPath);
		} else {
			setImageSource('');
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [imgPath]);

	const handleOnCancel = () => {
		setImageSource(imgPath ?? '');
		setIsCropperModalOpen(false);
	};

	return (
		<>
			<Modal
				isOpen={isCropperModalOpen && isModalOpen}
				setIsOpen={handleOnCancel}
				isCentered
				size='lg'
				isAnimation={false}>
				<ModalHeader setIsOpen={handleOnCancel} className='p-4'>
					<ModalTitle id='cropImage' className='fw-semibold text-center'>
						{modalTitle}
					</ModalTitle>
				</ModalHeader>
				<ModalBody className='p-0'>
					<ImageCropperAndUploader
						imageSource={imageSource}
						aspectRatio={aspectRatio}
						targetFileName={targetFileName}
						maxFileSizeMB={maxSizeMB}
						onModalClose={() => setIsCropperModalOpen(false)}
						onUploadUrlCreate={onUploadUrlCreate}
						onCancel={handleOnCancel}
					/>
				</ModalBody>
			</Modal>
			{isCropperModalOpen && !isModalOpen && (
				<div className='position-absolute bg-white w-100 z-9'>
					<ImageCropperAndUploader
						imageSource={imageSource}
						aspectRatio={aspectRatio}
						targetFileName={targetFileName}
						maxFileSizeMB={maxSizeMB}
						onModalClose={() => setIsCropperModalOpen(false)}
						onUploadUrlCreate={onUploadUrlCreate}
						onCancel={handleOnCancel}
					/>
				</div>
			)}

			{/* image box container */}
			<div
				className={classNames(
					!isModalOpen ? 'col-auto m-auto text-center position-relative' : '',
					classes.imageContainer,
				)}
				style={{
					width: width ?? '100px',
					height: height ?? '100px',
					cursor: isDisabled ? 'default' : 'pointer',
					pointerEvents: isDisabled ? 'none' : 'auto',
					opacity: isDisabled && !imageSource ? '0.5' : '1', // Fade image when disabled; blur placeholder.
				}}>
				{/* image empty view if not selected any image */}
				<div
					className='d-flex overflow-hidden'
					style={{
						width: width ?? '100px',
						height: height ?? '100px',
						borderRadius: radius ?? '100%',
						background: setColor().bgColor,
						border: `1px solid ${setColor().bgColor}`,
						backgroundSize: backgroundSize ?? '100%',
						backgroundPosition: 'center',
						backgroundImage: `url(${
							isWebpSupported && imageSource
								? getWebpUrlForImage(imageSource)
								: imageSource
						})`,
						backgroundColor: setColor().bgColor,
						backgroundRepeat: 'no-repeat',
					}}>
					{!imageSource && (
						<Icon
							icon='InsertPhoto'
							// @ts-ignore
							color={setColor()?.iconColor || 'primary'}
							size='2x'
							className={classNames(
								'position-absolute top-50 start-50 bottom-0 end-0 translate-middle',
								iconSize,
								{
									'text-body-tertiary': setColor()?.iconColor === 'dark',
								},
							)}
						/>
					)}
					{placeholderText && !imageSource && (
						<div className='d-flex justify-content-center align-items-end w-100 h-100'>
							<p className='text-body-tertiary'>{placeholderText}</p>
						</div>
					)}
				</div>

				{/* display file size error */}
				{fileSizeError && (
					<p
						className='fw-medium small text-danger position-absolute left-0 right-0 fs-10px white-space-nowrap'
						style={{
							right: errorPlacement === 'right' ? '0px' : '',
							left: errorPlacement === 'left' ? '0px' : '',
						}}>
						File size exceeds {maxSizeMB} MB
					</p>
				)}

				<div className='overflow-hidden crop-image'>
					<input
						className='end-0 bottom-0 opacity-0 overflow-hidden position-absolute'
						style={{
							width: width ?? '100px',
							height: height ?? '100px',
							zIndex: zIndex ?? 9,
							pointerEvents: isOnlyEdit ? 'none' : 'auto',
						}}
						type='file'
						accept='image/png, image/jpeg, image/jpg'
						title='upload image'
						onChange={handleInputImage}
						tabIndex={isDisabled ? -1 : 0}
						disabled={isDisabled}
					/>
					{imageSource && icon && (
						// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
						<div
							className='d-flex align-items-center justify-content-center position-absolute z-1 border border-2 border-white'
							style={{
								right: aspectRatio === 3 / 1 && icon ? '8px' : 0, // 0
								bottom: aspectRatio === 3 / 1 && icon ? '8px' : 0, // 0
								height: '32px',
								width: '32px',
								borderRadius: '50%',
								backgroundColor: setColor()?.editPenBg,
								opacity: isDisabled ? 0.5 : 1,
							}}
							onClick={() => {
								if (isDisabled) return;
								if (isOnlyEdit) {
									setIsCropperModalOpen(true);
								}
							}}>
							<Icon icon='Edit' color='light' size='lg' />
						</div>
					)}
				</div>

				{/* if image is selected view overlay for square */}
				{overlay && imageSource && !isDisabled && (
					<div
						className={`align-items-center d-flex flex-column h-100 justify-content-center overlay-0-2-15 position-absolute start-0 text-white top-0 w-100 z-9 ${classes.overlay}`}
						style={{
							borderRadius: radius ?? '100%',
						}}>
						<Button
							isLink
							className='btn fw-medium p-0 text-white small'
							onClick={() => setIsCropperModalOpen(true)}>
							Edit
						</Button>
						<Button
							isLink
							className='btn fw-medium p-0 text-white small'
							onClick={() => {
								setImageSource('');
								if (onRemoveImage) onRemoveImage();
							}}>
							Remove
						</Button>
					</div>
				)}
			</div>
		</>
	);
};

export default ImagePreviewAndUploader;
