/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable jsx-a11y/media-has-caption */
import { FC, useEffect, useRef, useState } from 'react';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Avatar from '@components/Avatar';
import Button from '@components/bootstrap/Button';
import PostCardPlaceholderImage from '@assets/images/post-card-placeholder.png';
import { PostData } from '../type';

interface PostCardProps {
	item: any;
	onSelectPost: (data: PostData) => void;
	checked: boolean;
}

// Define the PostCard component with the props
const PostCard: FC<PostCardProps> = ({ item, onSelectPost, checked }) => {
	const videoRef = useRef(null);
	const [isLoading, setIsLoading] = useState(true);

	// Create an image element to check when the poster has loaded
	useEffect(() => {
		if (item?.videoThumbnailUrl) {
			const img = new Image();
			img.src = item.videoThumbnailUrl;
			img.onload = () => {
				setIsLoading(false);
			};
			img.onerror = () => {
				setIsLoading(false);
			};
		} else {
			setIsLoading(false);
		}
	}, [item?.videoThumbnailUrl]);

	return (
		<div className='border-radius-8 overflow-hidden position-relative post'>
			{isLoading && (
				<div className='d-flex align-items-center justify-content-center position-absolute bg-gray-200 w-100 h-100 top-50 start-50 translate-middle z-10'>
					<span className='text-gray-900'>Loading video...</span>
				</div>
			)}
			<video
				className='w-100 h-auto'
				ref={videoRef}
				poster={item?.videoThumbnailUrl ?? PostCardPlaceholderImage}
				src={item?.videoUrl ?? PostCardPlaceholderImage}
				onError={(e) => {
					e.currentTarget.poster = PostCardPlaceholderImage;
					setIsLoading(false);
				}}
				onLoadStart={() => setIsLoading(true)}
				onLoadedData={() => setIsLoading(false)}
				// @ts-ignore
				onMouseEnter={() => videoRef.current?.play()}
				// @ts-ignore
				onMouseLeave={() => videoRef.current?.pause()}>
				{/* <track default kind='captions' srcLang='en' src='path/to/captions.vtt' /> */}
				Your browser does not support the video tag.
			</video>
			<div className='post-checkbox'>
				<input
					type='checkbox'
					checked={checked}
					onClick={() => {
						onSelectPost({
							video_id: item.videoId,
							video_thumbnail_url: item.videoThumbnailUrl,
							video_url: item.videoUrl,
						});
					}}
					readOnly
				/>
			</div>
			{/* <img src={item.videoThumbnailUrl} alt='post' className='w-100 h-100' /> */}
			<div className='post-tagline'>
				<p className='mb-0 text-white text-truncate'>{item.descriptionText}</p>
			</div>
			<div className='post-details'>
				<p className='text-white small mb-2'>Posted in</p>
				<div className='d-flex'>
					<Avatar
						src={item.communityDp ?? defaultImg('community')}
						size={32}
						placeholder={defaultImg('community')}
						onError={(e) => onImageError(e, 'user')}
						className='post-avatar'
					/>
					<div
						className='ms-2'
						style={{
							width: 'calc(100% - 35px)',
						}}>
						<p className='text-white mb-2 small'>{item.communityName}</p>
						<p className='text-gray-400 small mb-2 post-handle'>@{item.handle}</p>
						<Button
							className='border w-100 border-white border-radius-8 text-white text-start fw-light post-button'
							isOutline>
							<span className='text-truncate d-flex'>{item.groupName}</span>
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
};

export default PostCard;
