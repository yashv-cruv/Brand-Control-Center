import React, { useEffect, useMemo, useRef, useState } from 'react';
import Icon from '@components/icon/Icon';
import { useRudderEvents } from '@providers/useRudderAnalytics';

type Props = {
	comment: any;
	url: string | null;
	audioText?: string | null;
	audioId: string;
	onPlay: (id: string) => void;
	isPlaying: boolean;
};

export const AudioPlayer = ({ comment, url, audioText, audioId, onPlay, isPlaying }: Props) => {
	const { track } = useRudderEvents();
	const [progress, setProgress] = useState({ currentTime: 0, duration: 0 });
	const waveWidth = 130;
	const waveHeight = waveWidth * (1 / 3.5);
	const pipeWidth = Math.min(4, waveWidth * (4 / 130));
	const gapWidth = Math.min(3, waveWidth * (3 / 130));
	const audioRef = useRef<HTMLAudioElement | null>(null);
	const totalProgressWidth =
		(progress.duration ? progress.currentTime / progress.duration : 0) * waveWidth;

	const numberOfPipes = Math.floor(waveWidth / (pipeWidth + gapWidth));

	const pipeHeights = useMemo(() => {
		return Array.from({ length: numberOfPipes }, () =>
			Math.min(0.7, Math.max(Math.random(), 0.2)),
		);
	}, [numberOfPipes]);

	// text speech
	const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
	const intervalRef = useRef<NodeJS.Timeout | null>(null);

	const stopTextToSpeech = () => {
		if (utteranceRef.current) {
			speechSynthesis.cancel();
			utteranceRef.current = null;
			clearInterval(intervalRef.current!);
		}
	};
	const playTextToSpeech = (text: string) => {
		stopTextToSpeech();

		const wordsPerSecond = 2.5;
		const wordCount = text.split(/\s+/).length;
		const estimatedDuration = wordCount / wordsPerSecond;

		setProgress((prev) => ({
			...prev,
			duration: estimatedDuration,
			currentTime: 0,
		}));

		const utterance = new SpeechSynthesisUtterance(text);
		utterance.lang = 'en-US';
		utterance.rate = 1;
		utterance.pitch = 1;

		utterance.onend = () => {
			setProgress((prev) => ({ ...prev, currentTime: prev.duration }));
			onPlay('');
			clearInterval(intervalRef.current!);
		};

		const startTime = Date.now();
		intervalRef.current = setInterval(() => {
			setProgress((prev) => {
				if (!isPlaying) return prev; // Pause progress if not playing

				const elapsedTime = (Date.now() - startTime) / 1000;
				if (elapsedTime >= prev.duration) {
					clearInterval(intervalRef.current!);
					return { ...prev, currentTime: prev.duration };
				}
				return { ...prev, currentTime: elapsedTime };
			});
		}, 500);

		utteranceRef.current = utterance;
		speechSynthesis.speak(utterance);
	};

	useEffect(() => {
		const handleTimeUpdate = () => {
			if (audioRef.current) {
				setProgress({
					currentTime: audioRef.current.currentTime,
					duration: audioRef.current.duration,
				});
			}
		};

		const handleLoadedMetadata = () => {
			if (audioRef.current) {
				setProgress((prev) => ({
					...prev,
					duration: audioRef.current!.duration,
				}));
			}
		};

		const handleEnded = () => {
			setProgress({ currentTime: 0, duration: 0 });
			if (audioRef.current) {
				audioRef.current.currentTime = 0;
			}
			onPlay(''); // Stop the current audio
		};

		const audioElement = audioRef.current;
		if (audioElement) {
			audioElement.addEventListener('timeupdate', handleTimeUpdate);
			audioElement.addEventListener('loadedmetadata', handleLoadedMetadata);
			audioElement.addEventListener('ended', handleEnded);
		}

		return () => {
			if (audioElement) {
				audioElement.removeEventListener('timeupdate', handleTimeUpdate);
				audioElement.removeEventListener('loadedmetadata', handleLoadedMetadata);
				audioElement.removeEventListener('ended', handleEnded);
			}
		};
	}, [onPlay]);

	useEffect(() => {
		if (url) {
			if (isPlaying) {
				audioRef.current?.play();
				track('VoiceCommentPlayed', {
					post_id: comment?.conversation_video?.id,
					comment_id: comment?.comment?.id,
				});
			} else {
				audioRef.current?.pause();
				track('VoiceCommentPaused', {
					post_id: comment?.conversation_video?.id,
					comment_id: comment?.comment?.id,
				});
			}
		} else if (audioText) {
			const wordsPerSecond = 2.5;
			const wordCount = audioText.split(/\s+/).length;
			const estimatedDuration = wordCount / wordsPerSecond;

			setProgress((prev) => ({
				...prev,
				duration: estimatedDuration,
			}));

			if (isPlaying) {
				playTextToSpeech(audioText);
			} else {
				stopTextToSpeech();
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isPlaying]);

	const formatTime = (seconds: number) => {
		const minutes = Math.floor(seconds / 60);
		const secs = Math.floor(seconds % 60);
		return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
	};

	return (
		<div
			className='d-flex gap-2 align-items-center border border-1 border-gray-300 px-2 py-1 rounded-1'
			style={{ width: `210px` }}>
			<Icon
				className='h-20px w-20px'
				color='primary'
				icon={isPlaying ? 'PauseCircleFilled' : 'PlayCircleFilled'}
				onClick={(e) => {
					e.stopPropagation();
					onPlay(audioId);
				}}
			/>
			<div style={{ width: `${waveWidth}px` }}>
				<div className='d-flex w-100'>
					<audio ref={audioRef} src={url ?? ''} style={{ display: 'none' }}>
						<track kind='captions' />
					</audio>
					<div
						className='d-flex align-items-center justify-content-center'
						style={{
							width: `${waveWidth}px`,
							height: `${waveHeight}px`,
						}}>
						{pipeHeights.map((heightRatio, i) => {
							const pipeHeight = heightRatio * waveHeight;
							const progressWidth = Math.max(
								0,
								Math.min(
									pipeWidth,
									totalProgressWidth - (pipeWidth + gapWidth) * i,
								),
							);

							return (
								<div
									// eslint-disable-next-line react/no-array-index-key
									key={i}
									style={{
										display: 'inline-block',
										marginRight: `${gapWidth}px`,
									}}>
									<div
										className='position-relative overflow-hidden bg-gray-300'
										style={{
											height: `${pipeHeight}px`,
											width: `${pipeWidth}px`,
											borderRadius: `${pipeWidth}px`,
										}}>
										<div
											className='position-absolute bg-gray-500'
											style={{
												height: `${pipeHeight}px`,
												width: `${progressWidth}px`,
												left: 0,
												top: 0,
											}}
										/>
									</div>
								</div>
							);
						})}
					</div>
				</div>
			</div>
			<small className='fw-medium text-gray-600'>{formatTime(progress.duration)}</small>
		</div>
	);
};
