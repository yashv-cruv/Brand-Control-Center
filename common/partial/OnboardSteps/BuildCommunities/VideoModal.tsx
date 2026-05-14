import { useEffect, useState, ReactNode, useRef } from 'react';
import Modal, { CustomModalBody } from '@components/bootstrap/CustomModal';
import Button from '@components/bootstrap/Button';
import { Close } from '@components/icon/material-icons';
import { PlayIcon } from '@assets/icons/PlayIcon';
import { CustomUnmute } from '@components/icon/svg-icons/CustomUnmute';
import Card, { CardBody, CardFooter, CardHeader } from '@components/bootstrap/Card';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import LinkoutsModify from '@common/partial/ManagePosts/LinkoutsModify';
import { useManagePostsStore } from '@providers/stores/Manage/posts';
import showNotification from '@components/extras/showNotification';
import Icon from '@components/icon/Icon';
import { useClipboard } from 'use-clipboard-copy';
import type { VideoType, LoopTypeForProps, CommunityTypeForProps } from './types';
import EditLinkout from './EditLinkout';
import PostToDetails from './PostToDetails';
import VideoModalActionsSection from './VideoModalActionsSection';
import ExpandableText from '../../ExpandableText';
import DescriptionInput from './DescriptionInput';

const VideoPlayer = ({ source, poster }: { source: string; poster: string }) => {
	const [shouldPlay, setShouldPlay] = useState(true);
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const [muted, setMuted] = useState(true);
	const [progress, setProgress] = useState(0);
	const videoRef = useRef<HTMLVideoElement>(null);

	const handleProgress = () => {
		if (videoRef.current) {
			const currentProgress =
				(videoRef.current.currentTime / videoRef.current.duration) * 100;
			setProgress(currentProgress);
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
				poster={getWebpUrlForImage(poster)}
			/>

			<div className='position-absolute w-100 h-100 d-flex align-items-center justify-content-center cursor-pointer start-0 top-0'>
				{muted && (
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
					<Button color='primary' className='d-flex gap-2 align-items-center'>
						<PlayIcon />
						<p className='mb-0 fw-semibold fs-18px'>Play</p>
					</Button>
				)}
			</div>
			<div>
				<div
					className='position-absolute ms-0 w-100 bg-body h-4px'
					style={{
						bottom: '10px',
					}}
				/>
				<div
					className='position-absolute bg-info ms-0'
					style={{
						width: `${progress}%`,
						height: '4px',
						bottom: '10px',
						boxSizing: 'border-box',
						transition: 'width 0.3s ease',
					}}
				/>
			</div>
		</div>
	);
};

type VideoModalProps = {
	isOpen: boolean;
	setIsOpen: () => void;
	videoDetails: VideoType | null;
	community: CommunityTypeForProps;
	loop: LoopTypeForProps;
	// eslint-disable-next-line react/no-unused-prop-types
	children?: ReactNode | null;
	navigationState?: {
		atStart: boolean;
		atEnd: boolean;
		handleNextPrevChange: (arg: 'next' | 'prev') => void;
	};
	onMoveVideoSuccess: () => void;
	updateVideoDescription: (
		videoId: string,
		loopId: string,
		data: { description: string; descriptionData: string },
	) => void;
	kind?: 'ENGAGE_ENGINE' | 'DATA_LOGS';
};

export const VideoModal = ({
	isOpen,
	setIsOpen,
	videoDetails,
	community,
	loop,
	navigationState,
	onMoveVideoSuccess,
	updateVideoDescription,
	kind,
}: VideoModalProps) => {
	const [sizeBox, setSizeBox] = useState<{ height: number; width: number } | null>(null);
	const [isMoveVideoEnable, setIsMoveVideoEnable] = useState(false);
	const { addOrUpdateLinkout, removeLinkout, reorderLinks } = useManagePostsStore();
	const clipboard = useClipboard();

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
			controller={kind === 'ENGAGE_ENGINE' ? previousNextController : undefined}>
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
							/>
						</div>

						{/* VIDEO DETAILS SECTION */}
						<Card stretch className='h-100 w-100 rounded-0'>
							<CardHeader className='pb-0'>
								<Button
									className='position-absolute '
									style={{
										top: 8,
										right: 0,
										border: 'none',
									}}
									// isDisable={isSubmitting}
									onClick={handleClose}>
									<Close className='h-24px w-24px' />
								</Button>
								<h5 className='text-black mb-0 pb-3 fw-semibold'>Video Details</h5>
							</CardHeader>
							<CardBody isScrollable className='pt-1'>
								<div className='mb-4'>
									<h5 className='text-black mb-0 pb-2 fw-semibold'>Video Id</h5>
									<span className='text-gray-600'>
										{videoDetails?.id}{' '}
										<Icon
											icon='ContentCopy'
											onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
												e.stopPropagation();
												clipboard.copy(videoDetails?.id ?? '');
												showNotification(
													'Video ID copied to clipboard',
													'',
												);
											}}
										/>
									</span>
								</div>
								{/* VIDEO DESCRIPTION */}
								<div className='border-bottom mb-3 pb-3'>
									{videoDetails?.status === 'pending' ? (
										<DescriptionInput
											description={videoDetails.description}
											descriptionData={videoDetails.description_data}
											maxCharLength={2000}
											videoId={videoDetails.id}
											onUpdateSuccess={(data) =>
												updateVideoDescription(
													videoDetails.id,
													loop.id,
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
											/>
										</>
									)}
								</div>

								{videoDetails?.status === 'pending' && !videoDetails?.linkouts && (
									<>
										<div className='col-12 mt-4'>
											<LinkoutsModify
												// @ts-ignore
												linkouts={videoDetails?.linkouts}
												onLinkoutsReorder={(arg) => reorderLinks(arg)}
												onAddOrUpdateLinkout={addOrUpdateLinkout}
												onRemoveLinkout={removeLinkout}
												isDrawer={false}
												videoId={videoDetails.id}
												loopId={loop?.id}
												permissionId='activity'
											/>
										</div>
										<div className='col-12 my-4'>
											<hr className='text-gray-300 opacity-50' />
										</div>
									</>
								)}
								{/* VIDEO LINKOUTS DETAILS */}
								{/* @ts-ignore */}
								{videoDetails?.linkouts && (
									<div className='border-bottom pb-3'>
										<div className='h5 fw-semibold pb-2'>Link</div>
										<EditLinkout
											videoId={videoDetails.id}
											loopId={loop.id}
											videoStaus={videoDetails.status}
											linkoutsDetails={videoDetails?.linkouts}
										/>
									</div>
								)}

								{/* POST TO DETAILS */}
								<div className='padding-bottom-4'>
									<PostToDetails
										community={community}
										loop={loop}
										videoDetails={videoDetails}
										isEditEnable={isMoveVideoEnable}
										setIsEditEnable={setIsMoveVideoEnable}
										onSuccess={() => {
											if (onMoveVideoSuccess) onMoveVideoSuccess();
										}}
									/>
								</div>
							</CardBody>

							{/* VIDEO MODAL ACTIONS SECTIONS REJECT | APPROVE */}
							<CardFooter className='p-2 px-3'>
								<VideoModalActionsSection
									communityId={community.id}
									loopId={loop.id}
									videoId={videoDetails.id}
									videoStatus={videoDetails.status}
									postId={videoDetails.post_id}
									reviewerEmail={videoDetails?.reviewer_email ?? null}
									rejectReason={videoDetails?.reject_reason ?? ''}
									communityHandle={community.handle}
									kind={kind}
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
