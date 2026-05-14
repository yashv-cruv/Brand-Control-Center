/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable jsx-a11y/media-has-caption */
import React, { FC, useCallback, useEffect, useRef, useState } from 'react';
import Modal, { ModalBody, ModalHeader, ModalTitle } from '@components/bootstrap/Modal';
import Avatar from '@components/Avatar';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Button from '@components/bootstrap/Button';
import { CommentData } from '@common/partial/Manage/Comments/type';

interface IModeration {
	setIsOpen: (open: boolean) => void;
	isOpen: boolean;
	selectedComment: CommentData | null;
}

const CommentVideoModal: FC<IModeration> = ({ setIsOpen, isOpen, selectedComment }) => {
	const videoRef = useRef<HTMLVideoElement | null>(null);
	const [isPlaying, setIsPlaying] = useState(false);
	const [isMuted, setIsMuted] = useState(true);
	const [progress, setProgress] = useState(0);
	const requestRef = useRef<number | null>(null);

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

	const toggleMute = () => {
		if (videoRef.current) {
			videoRef.current.muted = !isMuted;
			setIsMuted(!isMuted);
		}
	};

	const updateProgress = useCallback(() => {
		if (videoRef.current) {
			const currentProgress =
				(videoRef.current.currentTime / videoRef.current.duration) * 100;
			setProgress(currentProgress);
		}
		requestRef.current = requestAnimationFrame(updateProgress);
	}, [setProgress]);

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

	useEffect(() => {
		if (isOpen) {
			setProgress(0);
			setIsMuted(true);
			setIsPlaying(false);
		}
	}, [isOpen]);

	function formatDate(timestamp: any) {
		const date = new Date(timestamp);

		const options: any = {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
		};

		return date.toLocaleDateString('en-GB', options);
	}

	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			titleId='auto-accept'
			isCentered
			isAnimation={false}>
			<div className='p-3'>
				<ModalHeader setIsOpen={setIsOpen} className='align-items-start'>
					<ModalTitle id='auto-accept' className='fw-semibold'>
						<div className='d-flex gap-2'>
							<Avatar
								src={
									selectedComment?.comment_owner.profile_image ??
									defaultImg('user')
								}
								size={48}
								placeholder={defaultImg('user')}
								onError={(e) => onImageError(e, 'user')}
							/>
							<div className='d-flex flex-column'>
								<span className='text-gray-900 fw-semibold'>
									{selectedComment?.comment_owner.name
										? selectedComment?.comment_owner.name
										: selectedComment?.comment_owner.nickname}
								</span>{' '}
								<small className='text-gray-600 fw-medium'>
									{formatDate(selectedComment?.comment.created_at ?? '')}
								</small>
							</div>
						</div>
					</ModalTitle>
				</ModalHeader>
				<ModalBody className='overflow-hidden'>
					{/* eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events */}
					<div
						className='position-relative'
						style={{
							height: '456px',
						}}
						onClick={togglePlayPause}>
						<video
							ref={videoRef}
							muted={isMuted}
							onEnded={() => {
								setProgress(0);
								setIsPlaying(false);
							}}
							className='rounded-top-2 w-100 h-100 object-fit-cover'
							src={selectedComment?.comment.url ?? ''}
							poster={selectedComment?.comment.thumbnail ?? ''}>
							Your browser does not support the video tag.
						</video>

						{!isPlaying && (
							<Button
								color='primary'
								size='lg'
								rounded={1}
								className='position-absolute top-50 start-50 translate-middle'
								onClick={togglePlayPause}
								icon={`${isPlaying ? 'PauseCircle' : 'PlayCircle'}`}>
								{isPlaying ? 'Pause' : 'Play'}
							</Button>
						)}
						<div
							className='h-4px bg-primary position-absolute bottom-0'
							style={{
								width: `${progress}%`,
								boxSizing: 'border-box',
							}}
						/>
						<Button
							icon={`${isMuted ? 'VolumeOff' : 'VolumeUp'}`}
							onClick={(e: any) => {
								e.stopPropagation();
								toggleMute();
							}}
							color='light'
							rounded={1}
							isLight
							className='position-absolute top-0 bg-light start-0 m-3'>
							{isMuted ? 'Tap to unmute' : 'Tap to mute'}
						</Button>
					</div>
				</ModalBody>
			</div>
		</Modal>
	);
};

export default CommentVideoModal;
