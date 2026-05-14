/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable jsx-a11y/media-has-caption */
import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import Button from '@components/bootstrap/Button';
import Card from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import Linkouts from '@common/partial/Linkouts';
import Avatar from '@components/Avatar';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import { TOwner } from '@providers/stores/Manage/posts';
import Tooltips from '@components/bootstrap/Tooltips';
import VideoThumbnailsSelectionModal from '@common/partial/ManagePosts/VideoThumbnailsSelectionModal';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { hasPermission } from '@common/function/permissionUtils';

const PostVideoPlayer = ({
	mediaURL,
	thumbnailURL,
	id,
	linkouts,
	ownerDetails,
	showCtaButtonDetails,
	updateCover,
}: {
	mediaURL: string;
	thumbnailURL: string;
	id: string;
	linkouts: any;
	ownerDetails: TOwner | undefined;
	showCtaButtonDetails: { isShow: boolean; ctaText: string; ctaLink: string };
	updateCover: (arg: string) => void;
}) => {
	const { track } = useRudderEvents();
	const videoRef = useRef<any>(null);
	const [isPlaying, setIsPlaying] = useState(false);
	const [isMuted, setIsMuted] = useState(true);
	const [progress, setProgress] = useState(0);
	const [downloadStatus, setDownloadStatus] = useState<
		'downloading' | 'completed' | 'failed' | ''
	>('');
	const [isEditCoverOpen, setIsEditCoverOpen] = useState(false);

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

	const handleDownload = ({
		url,
		fileName,
		status,
	}: {
		url: string;
		fileName: string;
		status: 'downloading' | 'completed' | 'failed' | '';
	}) => {
		axios({
			url,
			method: 'GET',
			responseType: 'blob', // important to specify blob response type
			onDownloadProgress: (progressEvent) => {
				if (progressEvent.total !== undefined) {
					const percentCompleted = Math.round(
						(progressEvent.loaded * 100) / progressEvent.total,
					);
					if (percentCompleted === 100 && status !== 'completed') {
						setDownloadStatus('completed');
					}
				} else {
					setDownloadStatus('failed');
				}
			},
		})
			.then((response) => {
				const blob = new Blob([response.data], { type: 'video/mp4' });
				const link = document.createElement('a');
				link.href = URL.createObjectURL(blob);
				link.download = fileName;
				document.body.appendChild(link);
				link.click();
				document.body.removeChild(link);
				URL.revokeObjectURL(link.href); // Clean up the URL object
			})
			.catch((error) => {
				console.error('Error downloading the video:', error);
			});
	};

	useEffect(() => {
		if (downloadStatus === 'completed') {
			showNotification('Success!', 'Video has been downloaded successfully.');
		}
	}, [downloadStatus]);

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
				videoURL={mediaURL}
				onSuccess={updateCover}
				from='post'
			/>

			<Card className='rounded-1 p-3 gap-3'>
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
									color='primary'
									isLight
									icon={isPlaying ? 'PauseCircle' : 'PlayCircle'}>
									{isPlaying ? 'Pause' : 'Play'}
								</Button>
							</div>
						)}
						<div
							className='h-4px bg-primary position-absolute bottom-0'
							style={{
								width: `${progress}%`,
								boxSizing: 'border-box',
							}}
						/>

						{/* OWNER DETAILS & LINKOUTS */}
						<div className='position-absolute bottom-0 p-2 w-100'>
							<div className='mb-2'>
								<Avatar
									src={validateAvatar(
										ownerDetails?.is_avatar ?? false,
										ownerDetails?.profile_image ?? '',
									)}
									color='transparent'
									size={24}
									className='me-1'
								/>
								<span className='fw-semibold text-white'>
									@{ownerDetails?.nickname}
								</span>
							</div>

							{linkouts[0]?.links?.length > 0 && (
								<Linkouts
									linkouts={linkouts}
									overrightCtaButton={showCtaButtonDetails}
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
						src={mediaURL}
						poster={getWebpUrlForImage(thumbnailURL)}>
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
						isDisable={
							!hasPermission('posts', 'edit') || downloadStatus === 'downloading'
						}
						onClick={(e: any) => {
							e.stopPropagation();
							setIsEditCoverOpen(true);
						}}
						className='bg-gray-100'>
						Edit Cover
					</Button>

					<Tooltips className='mb-2' title='Download Video'>
						<Button
							icon={downloadStatus !== 'downloading' ? 'Download' : ''}
							rounded={1}
							color='light'
							className='px-0 bg-gray-100'
							isLight
							isDisable={downloadStatus === 'downloading'}
							onClick={(e: any) => {
								e.stopPropagation();
								setDownloadStatus('downloading');
								handleDownload({
									url: mediaURL,
									fileName: id,
									status: 'downloading',
								});
								track('VideoDownloaded', {
									post_name: ownerDetails?.name,
									post_id: id,
								});
							}}
							style={{ minWidth: 34 }}>
							{downloadStatus === 'downloading' && (
								<Spinner isSmall color='primary' />
							)}
						</Button>
					</Tooltips>
				</div>
			</Card>
		</>
	);
};

export default PostVideoPlayer;
