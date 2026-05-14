/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable jsx-a11y/media-has-caption */
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Button from '@components/bootstrap/Button';
import Card from '@components/bootstrap/Card';
import showNotification from '@components/extras/showNotification';
import Avatar from '@components/Avatar';
import Linkouts from '@common/partial/Linkouts';
import VideoThumbnailsSelectionModal from '@common/partial/ManagePosts/VideoThumbnailsSelectionModal';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import Spinner from '@components/bootstrap/Spinner';
import Icon from '@components/icon/Icon';
import { getCurateVideoDetails } from '@lib/api/curate-post';
import { CurateVideoPayload, useCuratePostStore } from '../Context';

const PostVideoPlayer = () => {
	const router = useRouter();
	const {
		postDetails,
		setPostDetails,
		showCtaButton,
		postPaginationConfig,
		setPendingThumbnailPath,
	} = useCuratePostStore();
	const videoRef = useRef<any>(null);
	const [isPlaying, setIsPlaying] = useState(false);
	const [isMuted, setIsMuted] = useState(true);
	const [progress, setProgress] = useState(0);
	const [isEditCoverOpen, setIsEditCoverOpen] = useState(false);
	const [isPrevNextFetch, setIsPrevNextFetch] = useState({ next: false, prev: false });

	// Reset player settings to default when video details are updated
	const resetStatesVideoChange = () => {
		setIsPlaying(false);
		setIsMuted(true);
		setProgress(0);
	};

	const togglePlayPause = () => {
		if (videoRef.current) {
			if (isPlaying) {
				videoRef.current.pause();
				// track('VideoPaused', {});
			} else {
				videoRef.current.play();
				// track('VideoPlayed', {});
			}
			setIsPlaying(!isPlaying);
		}
	};

	const toggleMute = () => {
		if (videoRef.current) {
			videoRef.current.muted = !isMuted;
			setIsMuted(!isMuted);
		}
	};

	const handleProgress = () => {
		if (videoRef.current) {
			const currentProgress =
				(videoRef.current.currentTime / videoRef.current.duration) * 100;
			setProgress(currentProgress);
		}
	};

	const updateCover = (thumbnailPath: string) => {
		if (!postDetails) return;

		console.log('Selected thumbnail path:', thumbnailPath);
		// Check if thumbnailPath already contains a full URL
		const thumbnailURL = thumbnailPath.startsWith('http')
			? thumbnailPath
			: `${process.env.NEXT_PUBLIC_DS_MEDIA_URL}/${thumbnailPath}`;

		// Update local state to preview the new thumbnail
		setPostDetails({
			...postDetails,
			thumbnail: thumbnailURL,
			thumbnail_s: thumbnailURL,
		});

		// Store the pending thumbnail path to be saved later
		setPendingThumbnailPath(thumbnailPath);

		setIsEditCoverOpen(false);
		showNotification('Success!', 'Thumbnail updated. Click "Save" to apply changes.');
	};

	const handlePageChange = async (direction: 'next' | 'prev') => {
		setIsPrevNextFetch({
			next: direction === 'next',
			prev: direction === 'prev',
		});

		try {
			const payload: CurateVideoPayload = {
				...postPaginationConfig,
				video_uuid: postDetails?.id || '',
				next_page: direction === 'next',
				prev_page: direction === 'prev',
				view_type: postPaginationConfig.view_type,
			};

			const data = await getCurateVideoDetails(payload);

			if (data?.code === 200) {
				// Preload thumbnail and video before updating state
				const thumbnailUrl = getWebpUrlForImage(data.data?.thumbnail);
				const videoUrl = data.data?.video;

				// Create promises for preloading
				const preloadPromises: Promise<any>[] = [];

				// Preload thumbnail
				if (thumbnailUrl) {
					const thumbnailPromise = new Promise((resolve, reject) => {
						const img = new Image();
						img.onload = resolve;
						img.onerror = resolve; // Resolve even on error to not block UI
						img.src = thumbnailUrl;
					});
					preloadPromises.push(thumbnailPromise);
				}

				// Preload video metadata (first few frames)
				if (videoUrl) {
					const videoPromise = new Promise((resolve) => {
						const video = document.createElement('video');
						video.onloadeddata = resolve;
						video.onerror = resolve; // Resolve even on error
						video.preload = 'metadata';
						video.src = videoUrl;
					});
					preloadPromises.push(videoPromise);
				}

				// Wait for assets to load with a timeout
				await Promise.race([
					Promise.all(preloadPromises),
					new Promise((resolve) => {
						setTimeout(resolve, 2000);
					}), // 2s timeout
				]);

				setPostDetails(data.data);

				const videoUUID = data?.data?.id;
				if (videoUUID) {
					const { id, ...restQuery } = router.query;

					router.replace(
						{
							pathname: router.pathname,
							query: {
								...restQuery,
								id: videoUUID,
								...(postPaginationConfig.view_type && {
									from_view: postPaginationConfig.view_type,
								}),
							},
						},
						undefined,
						{ shallow: true },
					);

					// Don't call setPostPaginationConfig here to avoid triggering
					// another fetch in index.tsx's useEffect. The router query update
					// will sync the video_uuid through the existing useEffect in index.tsx
				}
			} else {
				setPostDetails(null);
			}
		} catch (error) {
			console.error('Failed to fetch post details', error);
			setPostDetails(null);
		} finally {
			setIsPrevNextFetch({ next: false, prev: false });
			resetStatesVideoChange();
		}
	};

	// ✅ Use useCallback to memoize the fetch function
	// const getPostDetails = useCallback(async () => {
	// 	try {
	// 		setIsPrevNextFetch({
	// 			next: Boolean(postPaginationConfig.next_page),
	// 			prev: Boolean(postPaginationConfig.prev_page),
	// 		});
	// 		const data = await getCurateVideoDetails(postPaginationConfig);
	// 		if (data?.code === 200) {
	// 			setPostDetails(data.data);
	// 			const videoUUID = data?.data?.id;
	// 			if (videoUUID) {
	// 				const { id, ...restQuery } = router.query;

	// 				router.replace(
	// 					{
	// 						pathname: router.pathname,
	// 						query: {
	// 							...restQuery,
	// 							video_uuid: videoUUID,
	// 						},
	// 					},
	// 					undefined,
	// 					{ shallow: true },
	// 				);
	// 			}
	// 		} else {
	// 			setPostDetails(null);
	// 		}
	// 	} catch (error) {
	// 		console.error('Failed to fetch post details', error);
	// 		setPostDetails(null);
	// 	} finally {
	// 		setIsPrevNextFetch({
	// 			next: false,
	// 			prev: false,
	// 		});
	// 		resetStatesVideoChange();
	// 	}
	// }, [postPaginationConfig, setPostDetails]);

	// ✅ Automatically fetch when pagination changes
	// useEffect(() => {
	// 	if (postPaginationConfig.next_page || postPaginationConfig.prev_page) {
	// 		getPostDetails();

	// 		// @ts-ignore
	// 		setPostPaginationConfig((prev: CurateVideoPayload) => ({
	// 			...prev,
	// 			video_uuid: postDetails?.id,
	// 			next_page: false,
	// 			prev_page: false,
	// 		}));
	// 	}
	// }, [
	// 	postDetails,
	// 	postPaginationConfig.next_page,
	// 	postPaginationConfig.prev_page,
	// 	getPostDetails,
	// 	setPostPaginationConfig,
	// ]);

	// ✅ Common function to change page
	// const handlePageChange = (direction: 'next' | 'prev') => {
	// 	// @ts-ignore
	// 	setPostPaginationConfig((prev: CurateVideoPayload) => ({
	// 		...prev,
	// 		video_uuid: postDetails?.id,
	// 		next_page: direction === 'next',
	// 		prev_page: direction === 'prev',
	// 	}));
	// };

	const renderNavButton = (direction: 'next' | 'prev', icon: string) => {
		const isDisabled =
			isPrevNextFetch[direction] ||
			(direction === 'next' ? !postDetails?.has_next : !postDetails?.has_prev);

		return (
			<Button
				rounded={1}
				color='brand-two'
				isLight
				size='lg'
				className='px-3'
				onClick={() => handlePageChange(direction)}
				isDisable={isDisabled}>
				{isPrevNextFetch[direction] ? (
					<Spinner isSmall color='primary' />
				) : (
					<Icon icon={icon} />
				)}
			</Button>
		);
	};

	useEffect(() => {
		const videoElement: any = videoRef.current;
		if (videoElement) {
			videoElement.addEventListener('timeupdate', handleProgress);
		}

		return () => {
			if (videoElement) {
				videoElement.removeEventListener('timeupdate', handleProgress);
			}
		};
	}, []);

	return (
		<>
			<VideoThumbnailsSelectionModal
				isModalOpen={isEditCoverOpen}
				setIsModalOpen={setIsEditCoverOpen}
				videoURL={postDetails?.video ?? ''}
				onSuccess={updateCover}
				from='curate'
			/>

			<Card className='rounded-1 p-3 gap-3'>
				<div className='w-100 d-flex justify-content-between'>
					{renderNavButton('prev', 'ArrowBack')}
					{renderNavButton('next', 'ArrowForward')}
				</div>
				{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
				<div
					className='position-relative w-100 d-flex'
					onClick={togglePlayPause}
					style={{
						aspectRatio: 9 / 16,
					}}>
					{/* OVERLAY */}
					<div className='position-absolute w-100 h-100 z-1 overflow-hidden border-radius-10'>
						<div className='d-flex justify-content-between px-2 pt-2'>
							<Button
								icon={isMuted ? 'VolumeOff' : 'VolumeUp'}
								onClick={(e: any) => {
									e.stopPropagation();
									toggleMute();
									// if (isMuted) {
									// 	track('VideoUnmuted', {});
									// } else {
									// 	track('VideoMuted', {});
									// }
								}}
								color='light'
								isLight
								rounded={1}>
								{isMuted ? 'Tap to unmute' : 'Tap to mute'}
							</Button>
						</div>
						{!isPlaying && (
							<div
								className='d-flex h-100 justify-content-center align-items-center'
								style={{ marginTop: '-40px' }}>
								<Button
									rounded={1}
									color='info'
									isLight
									icon={isPlaying ? 'PauseCircle' : 'PlayCircle'}>
									{isPlaying ? 'Pause' : 'Play'}
								</Button>
							</div>
						)}
						<div
							style={{
								width: `${progress}%`,
								height: '4px',
								backgroundColor: '#0645FF',
								position: 'absolute',
								bottom: '0px',
								boxSizing: 'border-box',
							}}
						/>

						{/* OWNER DETAILS & LINKOUTS */}
						<div className='position-absolute bottom-0 p-2 w-100'>
							<div className='mb-2'>
								<Avatar
									src={postDetails?.source_brand.logo ?? ''}
									color='transparent'
									size={24}
									className='me-1'
								/>
								<span className='fw-semibold text-white'>
									@
									{postDetails?.destination_brand.nickname ||
										postDetails?.source_brand.nickname}
								</span>
							</div>

							{(postDetails?.linkouts[0]?.links ?? []).length > 0 && (
								<Linkouts
									linkouts={postDetails?.linkouts ?? []}
									overrightCtaButton={showCtaButton}
								/>
							)}
						</div>
					</div>

					<video
						ref={videoRef}
						muted={isMuted}
						onEnded={() => {
							setProgress(0);
							setIsPlaying(false);
						}}
						className='rounded-1 w-100 bg-gray-300'
						src={postDetails?.video}
						poster={getWebpUrlForImage(postDetails?.thumbnail)}>
						{/* <track default kind='captions' srcLang='en' src='path/to/captions.vtt' /> */}
						Your browser does not support the video tag.
					</video>
				</div>

				{/* FOOTER */}
				<div className='d-flex align-items-center justify-content-between'>
					<Button
						icon='Edit'
						rounded={1}
						color='light'
						isLight
						onClick={(e: any) => {
							e.stopPropagation();
							setIsEditCoverOpen(true);
						}}
						style={{ backgroundColor: '#f8f9fa' }}>
						Edit Cover
					</Button>
				</div>
			</Card>
		</>
	);
};

export default PostVideoPlayer;
