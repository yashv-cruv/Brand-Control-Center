/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable jsx-a11y/media-has-caption */
import React, { FC, useCallback, useEffect, useRef, useState } from 'react';
import Modal, { ModalBody, ModalHeader, ModalTitle } from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';
import { FormikProps } from 'formik';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import { VideoPostType } from '@common/partial/AdCreative/type';

interface FormValues {
	posts: VideoPostType[];
}
interface IModeration {
	setIsOpen: (open: boolean) => void;
	isOpen: boolean;
	currentVideoIndex?: number;
	formik?: FormikProps<FormValues>;
}

const EditVideoSettings: FC<IModeration> = ({ setIsOpen, isOpen, currentVideoIndex, formik }) => {
	const videoRef = useRef<HTMLVideoElement | null>(null);
	const requestRef = useRef<number | null>(null);
	const [initialSizeMode, setInitialSizeMode] = useState<any>('');

	const [isPlaying, setIsPlaying] = useState(false);
	const [isMuted, setIsMuted] = useState(true);
	const [progress, setProgress] = useState(0);

	// Helper function for toggling play/pause state
	const togglePlayPause = () => {
		if (videoRef.current) {
			if (isPlaying) {
				videoRef.current.pause();
			} else {
				videoRef.current.play();
			}
			setIsPlaying(!isPlaying);
		}
	};

	// Helper function for toggling mute/unmute state
	const toggleMute = (e: React.MouseEvent) => {
		e.stopPropagation();
		if (videoRef.current) {
			videoRef.current.muted = !isMuted;
			setIsMuted(!isMuted);
		}
	};

	// Progress update function
	const updateProgress = useCallback(() => {
		if (videoRef.current && videoRef.current.duration) {
			const currentProgress =
				(videoRef.current.currentTime / videoRef.current.duration) * 100;
			setProgress(currentProgress);
		}
		requestRef.current = requestAnimationFrame(updateProgress);
	}, []);

	// Effect to manage play/pause progress update
	useEffect(() => {
		if (isPlaying) {
			requestRef.current = requestAnimationFrame(updateProgress);
		} else if (requestRef.current) {
			cancelAnimationFrame(requestRef.current);
		}
		return () => {
			if (requestRef.current) {
				cancelAnimationFrame(requestRef.current);
			}
		};
	}, [isPlaying, updateProgress]);

	// Reset state when modal opens
	useEffect(() => {
		if (isOpen) {
			setInitialSizeMode(formik?.values.posts[currentVideoIndex ?? 0]?.config.size_mode);
			setProgress(0);
			setIsMuted(true);
			setIsPlaying(false);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isOpen]);

	// Dynamic video style based on selected video type
	const videoStyle: any = {
		fill: { objectFit: 'cover', width: '100%', height: '100%' },
		'fit-to-height': {
			objectFit: 'cover',
			height: '100%',
			width: 'auto',
			position: 'absolute',
			top: '50%',
			left: '50%',
			transform: 'translate(-50%, -50%)',
		},
		'fit-to-width': {
			objectFit: 'contain',
			width: '100%',
			height: 'auto',
			position: 'absolute',
			top: '50%',
			left: '50%',
			transform: 'translate(-50%, -50%)',
			zIndex: 1,
		},
	}[formik?.values.posts[currentVideoIndex ?? 0]?.config.size_mode ?? 'fill'];

	const backgroundStyle: React.CSSProperties = {
		backgroundImage: `url(${formik?.values.posts[currentVideoIndex ?? 0]
			?.video_thumbnail_url})`,
		backgroundSize: 'cover',
		backgroundPosition: 'center',
		filter: 'blur(15px)',
		position: 'absolute',
		top: 0,
		left: 0,
		width: '100%',
		height: '100%',
		zIndex: 0,
	};

	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			titleId='edit-video-settings'
			isCentered
			modalStyle={{ width: '300px' }}
			isAnimation={false}>
			<ModalHeader
				setIsOpen={() => {
					setIsOpen(false);
					formik?.setFieldValue(
						`posts[${currentVideoIndex}].config.size_mode`,
						initialSizeMode,
					);
				}}
				className='align-items-start'>
				<ModalTitle id='edit-video-settings' className='fw-semibold'>
					<div className='d-flex gap-2' />
				</ModalTitle>
			</ModalHeader>

			<ModalBody className='overflow-hidden d-flex flex-column align-items-center gap-3 p-0 pb-4'>
				{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
				<div
					className='position-relative overflow-hidden cursor-pointer'
					style={{
						width: '250px',
						height: '500px',
					}}
					onClick={togglePlayPause}>
					{formik?.values.posts[currentVideoIndex ?? 0]?.config.size_mode ===
						'fit-to-width' && <div style={backgroundStyle} />}

					<video
						ref={videoRef}
						muted={isMuted}
						poster={
							formik?.values.posts[currentVideoIndex ?? 0]?.video_thumbnail_url ?? ''
						}
						onEnded={() => setIsPlaying(false)}
						src={formik?.values.posts[currentVideoIndex ?? 0]?.video_url ?? ''}
						style={{ ...videoStyle }}>
						{/* <track default kind='captions' srcLang='en' src='path/to/captions.vtt' /> */}
						Your browser does not support the video tag.
					</video>

					{!isPlaying && (
						<Button
							color='primary'
							className='position-absolute rounded-1 start-50 top-50 translate-middle z-2'
							rounded={1}
							onClick={togglePlayPause}
							icon={isPlaying ? 'PauseCircle' : 'PlayCircle'}>
							{isPlaying ? 'Pause' : 'Play'}
						</Button>
					)}

					<div
						className='h-4px position-absolute z-2 bg-primary bottom-0'
						style={{
							width: `${progress}%`,
						}}
					/>

					<Button
						icon={isMuted ? 'VolumeOff' : 'VolumeUp'}
						onClick={toggleMute}
						color='light'
						rounded={1}
						size='sm'
						isLight
						className='position-absolute top-0 bg-light start-0 m-3 z-2'>
						{isMuted ? 'Tap to unmute' : 'Tap to mute'}
					</Button>
				</div>

				<ChecksGroup className='d-flex '>
					<Checks
						type='radio'
						id='fit-to-height'
						label='Fit to Height'
						name={`posts[${currentVideoIndex ?? 0}].config.size_mode`}
						value='fit-to-height'
						onChange={formik?.handleChange}
						checked={
							formik?.values.posts[currentVideoIndex ?? 0]?.config.size_mode ?? ''
						}
						isInline
					/>
					<Checks
						type='radio'
						id='fit-to-width'
						label='Fit to Width'
						name={`posts[${currentVideoIndex ?? 0}].config.size_mode`}
						value='fit-to-width'
						onChange={formik?.handleChange}
						checked={
							formik?.values.posts[currentVideoIndex ?? 0]?.config.size_mode ?? ''
						}
						isInline
					/>
					<Checks
						type='radio'
						id='fill'
						label='Fill'
						name={`posts[${currentVideoIndex ?? 0}].config.size_mode`}
						value='fill'
						onChange={formik?.handleChange}
						checked={
							formik?.values.posts[currentVideoIndex ?? 0]?.config.size_mode ?? ''
						}
						isInline
					/>
				</ChecksGroup>

				<Button
					color='primary'
					rounded={1}
					style={{ width: '250px' }}
					onClick={() => {
						setIsOpen(false);
					}}>
					Save
				</Button>
			</ModalBody>
		</Modal>
	);
};

export default EditVideoSettings;
