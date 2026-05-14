import { useEffect, useState, useRef } from 'react';
import classNames from 'classnames';
import Modal, { CustomModalBody } from '@components/bootstrap/CustomModal';
import Button from '@components/bootstrap/Button';
import { Close } from '@components/icon/material-icons';
import { PlayIcon } from '@assets/icons/PlayIcon';
import { CustomUnmute } from '@components/icon/svg-icons/CustomUnmute';
import Card, { CardBody, CardFooter, CardHeader } from '@components/bootstrap/Card';
import { TClipItVideo, TCommunity, TLoop } from '@type/common/generated-videos-type';
import { formatDuration } from '@common/function/formatDuration';
import DescriptionInput from '@common/partial/OnboardSteps/BuildCommunities/DescriptionInput';
import EditLinkout from './ClipitEditLinkout';
import ClipitPostToDetails from './ClipitPostToDetails';
import ClipitVideoModalActionsSection from './ClipitVideoModalActionsSection';
import ClipitViralScore from './ClipitViralScore';
import ExpandableText from '../../../../ExpandableText';
import { clipitVideoPlayerStyles } from './styles';

const VideoPlayer = ({
	source,
	poster,
	resolution,
}: {
	source: string;
	poster: string;
	resolution: number[];
}) => {
	const styles = clipitVideoPlayerStyles();

	const [shouldPlay, setShouldPlay] = useState(true);
	const [muted, setMuted] = useState(true);
	const [progress, setProgress] = useState(0);
	const videoRef = useRef<HTMLVideoElement>(null);
	const progressBarRef = useRef<HTMLInputElement>(null);

	const handleProgress = () => {
		if (videoRef.current) {
			const currentProgress =
				(videoRef.current.currentTime / videoRef.current.duration) * 100;

			setProgress(currentProgress || 0);

			if (progressBarRef.current) {
				progressBarRef.current.value = (currentProgress || 0).toString();
			}
		}
	};

	// Sync the video time with the progress bar when it is dragged
	const dragProgressbar = () => {
		if (progressBarRef.current && videoRef.current) {
			const newTime = (+progressBarRef.current.value * videoRef.current.duration) / 100;
			videoRef.current.currentTime = newTime;
		}
	};

	useEffect(() => {
		const videoElement = videoRef.current;
		if (!videoElement) return;
		if (shouldPlay) {
			videoElement.play();
		} else {
			videoElement.pause();
		}
	}, [shouldPlay]);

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
		// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
		<div
			className='position-relative'
			onClick={() => {
				setShouldPlay((old) => !old);
			}}>
			{/* eslint-disable-next-line jsx-a11y/media-has-caption */}
			<video
				ref={videoRef}
				src={source}
				playsInline
				muted={muted}
				loop
				className='w-100 h-100 object-fit-cover'
				autoPlay
				poster={poster}
			/>

			<div className='position-absolute w-100 h-100 d-flex align-items-center justify-content-center cursor-pointer top-0 start-0'>
				{shouldPlay && muted && (
					// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
					<span
						onClick={(e) => {
							e.stopPropagation();
							setMuted(false);
						}}
						className='position-absolute d-flex align-items-center gap-2 bg-white fs-12px fw-semibold border-radius-5'
						style={{
							top: 16,
							left: 16,
							padding: 8,
						}}>
						<CustomUnmute />
						<p className='mb-0'>Tap to unmute</p>
					</span>
				)}

				{!shouldPlay && (
					<>
						<span
							className='position-absolute fw-semibold border-radius-5 p-2 d-flex align-items-center gap-2 bg-black bg-opacity-50'
							style={{
								top: 16,
								right: 16,
							}}>
							<small className='text-white'>{resolution[0]}p</small>
						</span>
						<Button color='primary' className='d-flex gap-2 align-items-center'>
							<PlayIcon />
							<p className='mb-0 fw-semibold fs-18px'>Play</p>
						</Button>
					</>
				)}
			</div>
			<div className={styles.bottomContainer}>
				<small className={`${styles.duration} text-white`}>
					{videoRef?.current && (
						<>
							{formatDuration(videoRef.current.currentTime)} /{' '}
							{formatDuration(videoRef.current.duration)}
						</>
					)}
				</small>

				<div className={styles.controls}>
					<div className={styles.range}>
						<input
							onClick={(e) => e.stopPropagation()}
							type='range'
							ref={progressBarRef}
							min='0'
							max='100'
							step='0.1'
							value={progress}
							onChange={dragProgressbar}
							style={{
								background: `linear-gradient(to right, #0645FF ${progress}%, #fff ${progress}%)`,
							}}
						/>
					</div>
				</div>
			</div>
		</div>
	);
};

type TClipitVideoModalProps = {
	clipitId: string;
	isOpen: boolean;
	setIsOpen: () => void;
	videoDetails: TClipItVideo | null;
	community: TCommunity | null;
	loop: TLoop | null;
	navigationState?: {
		atStart: boolean;
		atEnd: boolean;
		handleNextPrevChange: (arg: 'next' | 'prev') => void;
	};
	onVideoReject: (open: boolean, data: { loopId: string; videoId: string }) => void;
	updateVideoDescription: (
		videoId: string,
		taskId: string,
		data: {
			description: TClipItVideo['description'];
			descriptionData: TClipItVideo['description_data'];
		},
	) => void;
};

export const ClipitVideoModal = ({
	clipitId,
	isOpen,
	setIsOpen,
	videoDetails,
	community,
	loop,
	navigationState,
	onVideoReject,
	updateVideoDescription,
}: TClipitVideoModalProps) => {
	const [sizeBox, setSizeBox] = useState<{ height: number; width: number } | null>(null);
	const [isMoveVideoEnable, setIsMoveVideoEnable] = useState(false);

	useEffect(() => {
		const windowHeight = window.innerHeight;

		const playerHeight = windowHeight * 0.9;
		const playerWidth = playerHeight * (9 / 16);

		setSizeBox({ height: playerHeight, width: playerWidth * 2.3 });
	}, []);

	const previousNextController = (
		<div
			className='d-flex flex-column gap-3 position-absolute'
			style={{
				top: '50%',
				right: '-56px',
				transform: 'translate(-50%, -50%)',
			}}>
			<Button
				color='primary'
				icon='ArrowUpward'
				isLight
				className='flex-shrink-0 border-radius-8'
				isDisable={navigationState?.atStart}
				onClick={() => navigationState?.handleNextPrevChange('prev')}
			/>
			<Button
				color='primary'
				icon='ArrowDownward'
				isLight
				className='flex-shrink-0 border-radius-8'
				isDisable={navigationState?.atEnd}
				onClick={() => navigationState?.handleNextPrevChange('next')}
			/>
		</div>
	);

	const handleClose = () => {
		setIsOpen();
		setIsMoveVideoEnable(false);
	};

	return (
		<Modal
			sizeBox={sizeBox}
			isCentered
			isOpen={isOpen}
			setIsOpen={setIsOpen}
			isStaticBackdrop
			isAnimation={false}
			controller={previousNextController}>
			<CustomModalBody className='p-0'>
				{sizeBox && videoDetails ? (
					<div className='d-flex' style={{ ...sizeBox }}>
						{/* VIDEO PLAYER SECTION */}
						<div
							className='bg-black flex-shrink-0'
							style={{ width: sizeBox.width / 2.3, height: sizeBox.height }}>
							<VideoPlayer
								source={videoDetails.video}
								poster={videoDetails.thumbnail}
								resolution={videoDetails.res}
							/>
						</div>

						{/* VIDEO DETAILS SECTION */}
						<Card stretch className='h-100 w-100 rounded-0'>
							<CardHeader className='pb-3'>
								<Button
									className='position-absolute '
									style={{
										top: 8,
										right: 0,
										border: 'none',
									}}
									// isDisable={isSubmitting}
									onClick={handleClose}>
									<Close className='w-24px h-24px' />
								</Button>
								<h5
									className='text-black mb-0 fw-semibold text-overflow-clamp-2'
									title={videoDetails?.title}>
									{videoDetails?.title}
								</h5>
							</CardHeader>
							<CardBody isScrollable className='pt-1'>
								{/* VIDEO DESCRIPTION */}
								<div
									className={classNames({
										'mb-3': videoDetails?.description,
										'd-none': !videoDetails?.description,
									})}>
									{videoDetails?.status === 'pending' ? (
										<DescriptionInput
											description={videoDetails.description}
											descriptionData={videoDetails.description_data}
											maxCharLength={2000}
											videoId={videoDetails.id}
											onUpdateSuccess={(data) =>
												updateVideoDescription(
													videoDetails.id,
													clipitId,
													data,
												)
											}
											inputLabelClassName='fs-5 fw-semibold text-black'
										/>
									) : (
										<>
											<h5 className='text-black mb-0 pb-2 fw-semibold'>
												Description
											</h5>
											<ExpandableText
												text={videoDetails.description}
												buttonText={{
													collapse: 'Read more',
													expand: 'Read less',
												}}
												displayUrlsAsLinks
												inClipit
											/>
										</>
									)}
								</div>

								{/* VIDEO TRANSCRIPT */}
								<div
									className={classNames({
										'mb-3': videoDetails?.transcript,
										'd-none': !videoDetails?.transcript,
									})}>
									<h5 className='text-black mb-0 pb-2 fw-semibold'>Transcript</h5>
									<ExpandableText
										text={videoDetails.transcript}
										buttonText={{
											collapse: 'Read more',
											expand: 'Read less',
										}}
										inClipit
									/>
								</div>

								{/* VIDEO SOURCE */}
								<div className='d-flex align-items-center justify-content-end gap-2 pb-3 border-bottom'>
									<small className='fw-medium'>Generated with</small>
									<span className='bg-gray-200 fw-medium py-1 px-2 rounded'>
										<small>{videoDetails?.source}</small>
									</span>
								</div>

								{/* VIDEO LINKOUTS DETAILS */}
								{videoDetails?.linkouts && (
									<div className='border-bottom pb-3 pt-3'>
										<div className='h5 fw-semibold pb-2'>Link</div>
										<EditLinkout
											videoId={videoDetails.id}
											loopId={loop?.id ?? ''}
											videoStaus={videoDetails.status}
											linkoutsDetails={videoDetails?.linkouts}
										/>
									</div>
								)}

								{/* VIRAL SCRORE COMPONENT */}
								{/* @ts-ignore */}
								{videoDetails?.viral_score && (
									<div className='pb-3 border-bottom'>
										<ClipitViralScore viralScore={videoDetails?.viral_score} />
									</div>
								)}

								{/* POST TO DETAILS */}
								{community && loop && (
									<div className='padding-bottom-4'>
										<ClipitPostToDetails
											community={community}
											loop={loop}
											videoDetails={videoDetails}
											isEditEnable={isMoveVideoEnable}
											setIsEditEnable={setIsMoveVideoEnable}
										/>
									</div>
								)}
							</CardBody>

							{/* VIDEO MODAL ACTIONS SECTIONS REJECT | APPROVE */}
							<CardFooter className='p-2 px-3'>
								<ClipitVideoModalActionsSection
									clipitId={clipitId}
									loopId={loop?.id ?? ''}
									videoId={videoDetails.id}
									videoStatus={videoDetails.status}
									postId={videoDetails.post_id}
									reviewerEmail={videoDetails?.reviewer_email ?? null}
									rejectReason={videoDetails?.reject_reason ?? ''}
									onVideoReject={onVideoReject}
									isMoveVideoEnable={isMoveVideoEnable}
									onSuccess={handleClose}
								/>
							</CardFooter>
						</Card>
					</div>
				) : (
					<div />
				)}
			</CustomModalBody>
		</Modal>
	);
};
