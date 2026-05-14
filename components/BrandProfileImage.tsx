import React, { FC, useEffect, useState } from 'react';
import { createUseStyles } from 'react-jss';
import classNames from 'classnames';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import { signedUrlAPI } from '@lib/api/onbordingstep';
import Modal, { ModalBody, ModalHeader, ModalTitle } from './bootstrap/Modal';
import CropImage from './CropImage';

interface BrandProfileProps {
	onSaveCropImg?: any;
	onFileCropImg?: any;
	onSaveImage?: any;
	width?: string;
	height?: string;
	radius?: string;
	zIndex?: number;
	overlay?: boolean;
	icon?: boolean;
	overlayRadius?: '8px' | '12px' | '50%';
	aspectRatio?: any;
	iconSize?: any;
	imgPath?: string | null;
	fileName?: string;
	isDisabled?: boolean;
	modalTitle: string;
	onRemove?: any;
	isModalOpen?: boolean;
	themeColor?: 'info' | 'gray' | 'light';
	placeholderText?: string | undefined;
	isOnlyEdit?: boolean; // Only for when click on edit pen icon to open crop modal
	errorPlacement?: 'center' | 'left' | 'right';
	maxSizeMB?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
	isCropModalOpen?(open: boolean): void;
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

const BrandProfileImage: FC<BrandProfileProps> = ({
	onSaveCropImg,
	onFileCropImg,
	onSaveImage,
	width,
	height,
	radius,
	zIndex,
	overlay,
	icon,
	overlayRadius,
	aspectRatio,
	iconSize,
	imgPath,
	fileName,
	isDisabled = false,
	modalTitle,
	onRemove,
	isModalOpen,
	themeColor,
	placeholderText,
	isOnlyEdit = false,
	errorPlacement = 'left',
	maxSizeMB = 1,
	isCropModalOpen,
}) => {
	const classes = useStyles();
	const [cropModal, setCropModal] = useState<any>(false);
	const [imageBrand, onsetImageBrand] = useState<any>(imgPath ?? '');
	const [image, setImage] = useState(imgPath ?? '');
	const [fileSizeError, setFileSizeError] = useState(false);

	useEffect(() => {
		if (onSaveCropImg) {
			onSaveCropImg(cropModal);
		}
	}, [onSaveCropImg, cropModal]);

	useEffect(() => {
		if (onSaveImage) {
			onSaveImage(imageBrand);
		}
	}, [onSaveImage, imageBrand]);

	// UPDATE IMG PATH ON FIRST TIME COMPONENT RENDER
	useEffect(() => {
		onsetImageBrand(imgPath);
		setImage(imgPath ?? '');
	}, [imgPath]);

	const handleFileObject = (file: any) => {
		if (fileName === 'brandFavicon') {
			signedUrlAPI(`uploads/brands/favicon/${file.name}`, file);
		} else if (fileName === 'brandProfileLogo') {
			signedUrlAPI(`uploads/brands/logo/${file.name}`, file);
		} else if (fileName === 'brandWebLogo') {
			signedUrlAPI(`uploads/brands/web_logo/${file.name}`, file);
		} else if (fileName === 'sloganImage') {
			signedUrlAPI(`uploads/brands/slogan_image/${file.name}`, file);
		} else if (fileName === 'webPreviewImage') {
			signedUrlAPI(`uploads/brands/preview_image/${file.name}`, file);
		} else if (fileName === 'communityProfile') {
			signedUrlAPI(`uploads/profile_images/community/${file.name}`, file);
		} else if (fileName === 'communityBanner') {
			signedUrlAPI(`uploads/community/banner/${file.name}`, file);
		} else if (fileName === 'dsCommunityProfile') {
			signedUrlAPI(`ds-bcc-social/community/profile/${file.name}`, file);
		} else if (fileName === 'linkouts') {
			signedUrlAPI(`uploads/linkouts/${file.name}`, file);
		} else {
			// Handle the case where fileName doesn't match any expected values
			// For example, you can log an error or return a default value
			console.error(`Unexpected fileName: ${fileName}`);
			// Or you can return null, or perform other appropriate action
		}
	};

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
			setCropModal(true);

			const reader = new FileReader();
			reader.onload = () => {
				setImage(reader.result as any);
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

	useEffect(() => {
		if (isCropModalOpen) {
			isCropModalOpen(cropModal);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [cropModal]);

	return (
		<>
			<Modal
				// isOpen={cropModal && !fileSizeError}
				isOpen={cropModal && isModalOpen}
				setIsOpen={setCropModal}
				isCentered
				size='lg'
				isAnimation={false}>
				<ModalHeader setIsOpen={setCropModal} className='p-4'>
					<ModalTitle id='cropImage' className='fw-semibold text-center'>
						{modalTitle}
					</ModalTitle>
				</ModalHeader>
				<ModalBody className='p-0'>
					<CropImage
						onCropperImage={(img: any) => onsetImageBrand(img)}
						onCropperRef={(file: any) => {
							onFileCropImg(file);
							handleFileObject(file);
						}}
						onSetModalClose={(value: any) => setCropModal(value)}
						brandImage={image}
						aspectRatio={aspectRatio}
						fileName={fileName}
						maxSizeMB={maxSizeMB}
						onFileChange={(newFile) => setImage(newFile)}
					/>
				</ModalBody>
			</Modal>
			{cropModal && !isModalOpen && (
				<div className='position-absolute bg-white w-100 z-9'>
					<CropImage
						onCropperImage={(img: any) => onsetImageBrand(img)}
						onCropperRef={(file: any) => {
							onFileCropImg(file);
							handleFileObject(file);
						}}
						onSetModalClose={(value: any) => setCropModal(value)}
						brandImage={image}
						aspectRatio={aspectRatio}
						fileName={fileName}
						maxSizeMB={maxSizeMB}
						onFileChange={(newFile) => setImage(newFile)}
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
					opacity: isDisabled ? '0.5' : '1',
				}}>
				{/* image empty view if not selected any image */}
				<div
					style={{
						width: width ?? '100px',
						height: height ?? '100px',
						borderRadius: radius ?? '100%',
						overflow: 'hidden',
						display: 'flex',
						background: setColor().bgColor,
						border: `1px solid ${setColor().bgColor}`,
						backgroundSize: '100%',
						backgroundPosition: 'center',
						backgroundImage: `url(${imageBrand})`,
						backgroundColor: setColor().bgColor,
						backgroundRepeat: 'no-repeat',
					}}>
					{!imageBrand && (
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
					{placeholderText && !imageBrand && (
						<div className='d-flex justify-content-center align-items-end w-100 h-100'>
							<p className='text-body-tertiary'>{placeholderText}</p>
						</div>
					)}
				</div>

				{/* display file size error */}
				{fileSizeError && (
					<p
						className='fw-medium small text-danger position-absolute left-0 right-0 white-space-nowrap fs-10px'
						style={{
							right: errorPlacement === 'right' ? '0px' : '',
							left: errorPlacement === 'left' ? '0px' : '',
						}}>
						File size exceeds {maxSizeMB} MB
					</p>
				)}

				<div className='overflow-hidden crop-image'>
					<input
						style={{
							width: width ?? '100px',
							height: height ?? '100px',
							position: 'absolute',
							right: '0',
							bottom: '0',
							zIndex: zIndex ?? 9,
							overflow: 'hidden',
							opacity: 0,
							pointerEvents: isOnlyEdit ? 'none' : 'auto',
						}}
						type='file'
						accept='image/png, image/jpeg, image/jpg'
						title='upload image'
						onChange={(e: any) => {
							handleInputImage(e);
							// setCropModal(true); // This state change inside handleInputImage function
						}}
						tabIndex={isDisabled ? -1 : 0}
					/>
					{imageBrand && icon && (
						// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
						<div
							className='d-flex align-items-center justify-content-center position-absolute'
							style={{
								right: aspectRatio === 3 / 1 && icon ? '8px' : 0, // 0
								bottom: aspectRatio === 3 / 1 && icon ? '8px' : 0, // 0
								zIndex: 1,
								height: '32px',
								width: '32px',
								borderRadius: '50%',
								border: '2px solid #fff',
								backgroundColor: setColor()?.editPenBg,
							}}
							onClick={() => {
								if (isOnlyEdit) {
									setCropModal(true);
								}
							}}>
							<Icon icon='Edit' color='light' size='lg' />
						</div>
					)}
				</div>

				{/* if image is selected view overlay for square */}
				{overlay && imageBrand && (
					<div
						className={`align-items-center d-flex flex-column h-100 justify-content-center overlay-0-2-15 position-absolute start-0 text-white top-0 w-100 z-9 ${classes.overlay}`}
						style={{
							borderRadius: `${overlayRadius}`,
						}}>
						<Button
							isLink
							className='btn fw-medium p-0 text-white small'
							onClick={() => setCropModal(true)}>
							Edit
						</Button>
						<Button
							isLink
							className='btn fw-medium p-0 text-white small'
							onClick={() => {
								setImage('');
								onsetImageBrand('');
								onFileCropImg('');
								if (onRemove) {
									onRemove(true);
								}
							}}>
							Remove
						</Button>
					</div>
				)}
			</div>
		</>
	);
};

export default BrandProfileImage;
