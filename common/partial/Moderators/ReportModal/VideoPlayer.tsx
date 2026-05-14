/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable eslint-comments/no-duplicate-disable */
/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable jsx-a11y/media-has-caption */
import { PlayIcon } from '@assets/icons/PlayIcon';
import Button from '@components/bootstrap/Button';
import { CustomUnmute } from '@components/icon/svg-icons/CustomUnmute';
import { formatDuration } from '@common/function/formatDuration';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import React, { useRef, useState, useEffect } from 'react';
import { createUseStyles } from 'react-jss';
import { AdSlot } from '../type';

// create css
const useStyles = createUseStyles({
	overlay: {
		top: 0,
		left: 0,
	},
	unmuteButton: {
		top: 16,
		left: 16,
		padding: 8,
		fontSize: 12,
		fontWeight: 600,
		borderRadius: 5,
	},
	bottomShadow: {
		position: 'absolute',
		bottom: 0,
		width: '100%',
		height: '66px',
		background: 'linear-gradient(180deg, rgba(0, 0, 0, 0.00) 0%, rgba(0, 0, 0, 0.80) 100%)',
	},
	timelineContainer: {
		cursor: 'not-allowed',
		position: 'relative',
		width: '100%',
		height: '18px',
		backgroundColor: 'transparent',
		marginTop: '-26px',
		'&::after': {
			content: '""',
			position: 'absolute',
			bottom: 7,
			left: 0,
			width: '100%',
			height: '4px',
			backgroundColor: '#FFF',
			zIndex: 1,
		},
	},
	videoDuration: {
		bottom: '22px',
		position: 'absolute',
		marginLeft: '12px',
	},
	progressBar: {
		position: 'absolute',
		height: '4px',
		backgroundColor: '#0645FF',
		top: 7,
		left: 0,
		zIndex: 9,
	},
	adSlot: {
		position: 'absolute',
		height: '4px',
		backgroundColor: '#F35421',
		top: 7,
		cursor: 'pointer',
		zIndex: 9,
	},
	adSeeker: {
		position: 'absolute',
		height: '12px',
		width: '6px',
		borderRadius: '1px',
		backgroundColor: '#F35421',
		top: '3px',
		transform: 'translateX(-50%)',
		zIndex: 2,
		boxShadow: '0 0 6px rgba(0, 0, 0, 0.5)',
		cursor: 'pointer',
		marginLeft: '3px',
	},
});

interface VIdeoPlayerProps {
	videoUrl: string;
	videoDuration?: number;
	adSlots: AdSlot[];
	onSetCurrentAdIndex?: (index: number | null) => void;
	startSlot: number;
	clickSlot: boolean;
	resolution: number;
	videoPoster: string;
}

const VIdeoPlayer: React.FC<VIdeoPlayerProps> = ({
	videoUrl,
	videoDuration = 0,
	adSlots,
	onSetCurrentAdIndex,
	startSlot,
	clickSlot,
	resolution,
	videoPoster,
}) => {
	const videoRef = useRef<HTMLVideoElement | null>(null);
	const [isPlaying, setIsPlaying] = useState(false);
	const [currentAdIndex, setCurrentAdIndex] = useState<number | null>(null);
	const [currentProgress, setCurrentProgress] = useState<number>(0);
	const [muted, setMuted] = useState(true);

	const classes = useStyles();

	const handleTogglePlayPause = () => {
		const video = videoRef.current;
		if (!video) return;

		if (isPlaying) {
			video.pause();
		} else {
			video.play();
		}
		setIsPlaying(!isPlaying);
	};

	const handleTimeUpdate = () => {
		const video = videoRef.current;
		if (!video) return;

		// eslint-disable-next-line prefer-destructuring
		const currentTime = video.currentTime;
		setCurrentProgress((currentTime / videoDuration) * 100);

		// Determine the current active ad slot based on the video's current time
		const activeAdIndex = adSlots?.findIndex(
			(ad) => currentTime >= ad.start && currentTime < ad.end, // Use 'end' instead of 'start + duration'
		);
		if (activeAdIndex !== currentAdIndex) {
			setCurrentAdIndex(activeAdIndex !== -1 ? activeAdIndex : null);
			if (onSetCurrentAdIndex)
				onSetCurrentAdIndex(activeAdIndex !== -1 ? activeAdIndex : null);
		}
	};

	const handleSlotClick = (adStart: number) => {
		const video = videoRef.current;
		if (video) {
			video.currentTime = adStart;
			video.play();
			setIsPlaying(true);
		}
	};

	useEffect(() => {
		if (startSlot >= 0) handleSlotClick(startSlot);
	}, [startSlot]);

	useEffect(() => {
		const video = videoRef.current;
		if (clickSlot) {
			if (video) {
				video.play();
				setIsPlaying(true);
			}
		}
	}, [clickSlot]);

	useEffect(() => {
		const video = videoRef.current;
		if (!video) return;

		video.pause();
		setIsPlaying(false);
	}, []);

	const handleSeekerDragForAdSlots = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
		const timeline = e.currentTarget;
		const rect = timeline.getBoundingClientRect();
		const offsetX = e.clientX - rect.left; // Get X-coordinate relative to the timeline
		const newProgress = Math.min(Math.max(offsetX / rect.width, 0), 1); // Clamp between 0 and 1

		const video = videoRef.current;
		if (video) {
			const newTime = newProgress * videoDuration;

			// Find the ad slot the seeker is within
			const activeAd = adSlots.find(
				(ad) => newTime >= ad.start && newTime < ad.end, // Use 'end' here
			);

			if (activeAd) {
				video.currentTime = newTime;
				setCurrentProgress((newTime / videoDuration) * 100);

				const activeAdIndex = adSlots.indexOf(activeAd);
				setCurrentAdIndex(activeAdIndex);
				if (onSetCurrentAdIndex) onSetCurrentAdIndex(activeAdIndex);
			} else {
				// If not within an ad slot, reset seeker to the current ad
				// @ts-ignore
				const currentAd = adSlots[currentAdIndex];
				if (currentAd) {
					video.currentTime = currentAd.start;
					setCurrentProgress((currentAd.start / videoDuration) * 100);
				}
			}
		}
	};

	return (
		<div
			className='position-relative w-100 h-100 overflow-hidden'
			onClick={handleTogglePlayPause}
			role='button'
			tabIndex={0}
			onKeyDown={(e) => {
				if (e.key === 'Enter' || e.key === ' ') {
					e.preventDefault();
				}
			}}>
			<video
				ref={videoRef}
				src={videoUrl}
				muted={muted}
				playsInline
				loop
				onTimeUpdate={handleTimeUpdate}
				className='w-100 h-100 object-fit-cover'
				poster={getWebpUrlForImage(videoPoster)}
			/>

			<div
				className={`position-absolute w-100 h-100 d-flex align-items-center justify-content-center cursor-pointer ${classes.overlay}`}>
				{muted && isPlaying && (
					<span
						role='button'
						tabIndex={0}
						onKeyDown={(e) => {
							if (e.key === 'Enter' || e.key === ' ') {
								e.preventDefault();
							}
						}}
						onClick={(e) => {
							e.stopPropagation();
							setMuted(false);
						}}
						className={`position-absolute d-flex align-items-center gap-2 bg-white ${classes.unmuteButton}`}>
						<CustomUnmute />
						<p className='mb-0'>Tap to unmute</p>
					</span>
				)}
				{!isPlaying && (
					<>
						{resolution && (
							<span
								className='position-absolute fw-semibold border-radius-5 p-2 d-flex align-items-center gap-2 bg-black bg-opacity-50'
								style={{
									top: 16,
									right: 16,
								}}>
								<small className='text-white'>{resolution}p</small>
							</span>
						)}

						<Button color='primary' className='d-flex gap-2 align-items-center'>
							<PlayIcon />
							<p className='mb-0 fw-semibold fs-18px'>Play</p>
						</Button>
					</>
				)}
			</div>

			<div className={classes.bottomShadow} />
			<div className={classes.videoDuration}>
				{videoRef?.current && (
					<small className='text-white '>
						{formatDuration(videoRef.current.currentTime)} /{' '}
						{formatDuration(videoRef.current.duration)}
					</small>
				)}
			</div>

			<div
				role='button'
				tabIndex={0}
				onKeyDown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault();
					}
				}}
				className={classes.timelineContainer}
				onClick={handleSeekerDragForAdSlots}
				onMouseMove={(e) => {
					const timeline = e.currentTarget;
					const rect = timeline.getBoundingClientRect();
					const offsetX = e.clientX - rect.left;
					const progress = offsetX / rect.width;

					const isOverAdSlot = adSlots.some(
						(ad) =>
							progress >= ad.start / videoDuration &&
							progress < ad.end / videoDuration,
					);

					timeline.style.cursor = isOverAdSlot ? 'pointer' : 'not-allowed';
				}}
				onMouseDown={(e) => {
					const timeline = e.currentTarget;
					const handleDrag = (moveEvent: MouseEvent) => {
						const rect = timeline.getBoundingClientRect();
						const offsetX = moveEvent.clientX - rect.left;
						const newProgress = Math.min(Math.max(offsetX / rect.width, 0), 1);

						const video = videoRef.current;
						if (video) {
							const newTime = newProgress * videoDuration;

							const activeAd = adSlots.find(
								(ad) => newTime >= ad.start && newTime < ad.end, // Use 'end'
							);

							if (activeAd) {
								video.currentTime = newTime;
								setCurrentProgress((newTime / videoDuration) * 100);
							}
						}
					};

					const handleDragEnd = () => {
						window.removeEventListener('mousemove', handleDrag);
						window.removeEventListener('mouseup', handleDragEnd);
					};

					window.addEventListener('mousemove', handleDrag);
					window.addEventListener('mouseup', handleDragEnd);
				}}>
				<div
					className={classes.progressBar}
					style={{
						width: `${currentProgress}%`,
					}}
				/>
				{/* Add a flagged slot in time frame */}
				{adSlots?.map((ad) => (
					<div
						onClick={(e) => {
							e.stopPropagation();
							handleSlotClick(ad.start);
						}}
						className={classes.adSlot}
						style={{
							left: `${(ad.start / videoDuration) * 100}%`,
							width: `${((ad.end - ad.start) / videoDuration) * 100}%`, // Calculate width based on 'end' and 'start'
						}}
						title={`Click to jump to Ad starting at ${Math.floor(ad.start / 60)}:${
							ad.start % 60
						}`}
					/>
				))}
				{/* Add a seeker for the active ad slot */}
				{currentAdIndex !== null && adSlots?.[currentAdIndex] && (
					<div
						className={classes.adSeeker}
						style={{
							left: `${currentProgress}%`,
						}}
					/>
				)}
			</div>
		</div>
	);
};

export default VIdeoPlayer;
