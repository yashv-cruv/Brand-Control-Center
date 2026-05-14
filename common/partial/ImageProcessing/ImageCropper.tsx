import React, { CSSProperties, forwardRef, ForwardedRef } from 'react';
import Cropper, { ReactCropperProps } from 'react-cropper'; // Removed CropperInstance import
import Spinner from '@components/bootstrap/Spinner';
import 'cropperjs/dist/cropper.css';

type TConfig = {
	aspectRatio: ReactCropperProps['aspectRatio'];
	autoCropArea?: ReactCropperProps['autoCropArea'];
	background?: ReactCropperProps['background'];
	checkOrientation?: ReactCropperProps['checkOrientation'];
	guides?: ReactCropperProps['guides'];
	initialAspectRatio?: ReactCropperProps['initialAspectRatio'];
	style?: CSSProperties;
	preview?: ReactCropperProps['preview'];
	responsive?: ReactCropperProps['responsive'];
	viewMode?: ReactCropperProps['viewMode'];
	zoomable?: ReactCropperProps['zoomable'];
	zoomTo?: ReactCropperProps['zoomTo'];
};

interface IImageCropperProps {
	uploadedImage: string;
	config: TConfig;
}

// Use ForwardedRef to specify the ref type
const ImageCropper = forwardRef<Cropper, IImageCropperProps>(
	({ uploadedImage, config = {} }, ref: ForwardedRef<Cropper>) => {
		const defaultConfig: TConfig = {
			aspectRatio: NaN,
			checkOrientation: false,
			initialAspectRatio: 1,
			style: { height: 400, width: '100%' },
			viewMode: 1,
			zoomable: false,
		};

		const finalCropperConfig = { ...defaultConfig, ...config };

		if (uploadedImage) {
			// @ts-ignore
			return <Cropper src={uploadedImage} ref={ref} {...finalCropperConfig} />;
		}

		return (
			<div className='h-100 d-flex justify-content-center align-items-center'>
				<Spinner color='primary' />
			</div>
		);
	},
);

export default ImageCropper;
