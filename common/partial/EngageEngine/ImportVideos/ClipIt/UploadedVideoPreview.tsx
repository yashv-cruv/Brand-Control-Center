import React from 'react';

const UploadedVideoPreview = ({ mediaUrl }: { mediaUrl: string }) => {
	if (mediaUrl?.includes('drive.google')) {
		return (
			<div
				className='border-radius-8 bg-gray-900'
				style={{
					overflow: 'clip',
					height: 189,
					width: 336,
				}}>
				<span className='d-flex align-items-center justify-content-center h-100 text-gray-600'>
					Video thumbnail not available
				</span>
			</div>
		);
	}

	if (mediaUrl?.includes('youtube.com') || mediaUrl?.includes('youtu.be')) {
		return (
			<div
				className='border-radius-8 bg-gray-900'
				style={{
					overflow: 'clip',
					height: 189,
					width: 336,
				}}>
				<iframe
					width='100%'
					height='100%'
					src={mediaUrl}
					title='YouTube video player'
					allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
					referrerPolicy='strict-origin-when-cross-origin'
					allowFullScreen
				/>
			</div>
		);
	}

	return (
		<div
			className='border-radius-8'
			style={{
				overflow: 'clip',
				height: 189,
				width: 336,
			}}>
			<video className='w-100 h-100 object-fit-cover' muted src={mediaUrl ?? ''}>
				<track default kind='captions' srcLang='en' src='path/to/captions.vtt' />
				Your browser does not support the video tag.
			</video>
		</div>
	);
};

export default UploadedVideoPreview;
