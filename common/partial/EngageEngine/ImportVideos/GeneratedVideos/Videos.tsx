import React, { useCallback, useRef, useState } from 'react';
import classNames from 'classnames';
import Card from '@components/bootstrap/Card';
import Checks from '@components/bootstrap/forms/Checks';
import Tooltips from '@components/bootstrap/Tooltips';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import { getViralScoreColorCode } from '@common/function/getViralScoreColorCode';
import { TClipItVideo } from '@type/common/generated-videos-type';
import { formatDuration } from '@common/function/formatDuration';
import { useGeneratedVideoStore } from './store';
import { useGeneratedClipCardStyles } from './styles';
import { ClipitVideoModal } from './ClipitVideoModal';
import RejectClipReasonsModal from './ClipitVideoModal/RejectClipReasonsModal';

const DurationBadge = ({ duration }: { duration: number }) => {
	return (
		<span
			className='border-radius-18 padding-top-4 padding-right-8 padding-bottom-4 padding-left-8 bg-gray-800 text-white fw-medium position-absolute fs-10px'
			style={{
				top: '14px',
				left: '8px',
			}}>
			<span>{formatDuration(duration)}</span>
		</span>
	);
};

const SelectionBox = ({
	isSelected,
	clipitId,
	videoId,
}: {
	isSelected: boolean;
	clipitId: string;
	videoId: string;
}) => {
	const { toggleSelectedVideo, processingClipits } = useGeneratedVideoStore((state) => ({
		toggleSelectedVideo: state.toggleSelectedVideo,
		processingClipits: state.processingClipits,
	}));
	return (
		// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
		<div
			onClick={() => {
				toggleSelectedVideo(clipitId, videoId);
			}}
			className='position-absolute d-flex align-items-center justify-content-center'
			style={{
				top: '14px',
				right: '14px',
				pointerEvents: processingClipits.has(clipitId) ? 'none' : 'initial',
			}}>
			<Checks
				type='checkbox'
				id='selection'
				name='community_moderators'
				value='email'
				className='flex-shrink-0 w-18px h-18px'
				checked={isSelected}
				onChange={() => null}
			/>
		</div>
	);
};

const ActionStatus = ({ status }: { status: 'approved' | 'failed' | 'pending' | 'rejected' }) => {
	if (status === 'pending') return null;

	const statusDetails = {
		failed: {
			icon: 'Info',
			iconColor: 'danger',
			label: 'Failed',
			backgroundClass: 'bg-danger-subtle',
		},
		rejected: {
			icon: 'Close',
			iconColor: 'danger',
			label: 'Rejected',
			backgroundClass: 'bg-danger-subtle',
		},
		approved: {
			icon: 'CustomCheckCircle',
			iconColor: 'success',
			label: 'Approved',
			backgroundClass: 'bg-success-subtle',
		},
	};

	const { icon, iconColor, label, backgroundClass } = statusDetails[status];

	return (
		<div
			className={classNames('w-100 text-center position-absolute bottom-0', backgroundClass)}
			style={{ padding: '4px 8px' }}>
			<Icon
				icon={icon}
				color={iconColor as 'danger' | 'success'}
				size='lg'
				className='flex-shrink-0 me-1'
			/>
			<small className='text-gray-900 fw-medium'>{label}</small>
		</div>
	);
};

const Videos = ({
	clipitId,
	videosList,
	isLoading,
	hasMore,
	videosPaginationConfig,
	loadMoreVideos,
}: {
	clipitId: string;
	videosList: TClipItVideo[] | [];
	isLoading: boolean;
	hasMore: boolean;
	videosPaginationConfig: { taskId: string; pageNo: number; limit: number };
	loadMoreVideos: (taskId: string, pageNo: number, limit: number) => void;
}) => {
	const cardRef = useRef(null);
	const style = useGeneratedClipCardStyles();
	const { selectedVideos, resetSelection, reviewVideos, updateVideoDescription } =
		useGeneratedVideoStore();
	const observer = useRef<IntersectionObserver | null>(null);

	const [modalInfo, setModalInfo] = useState<{
		isOpen: boolean;
		videoDetails: TClipItVideo | null;
	}>({
		isOpen: false,
		videoDetails: null,
	});

	const [rejectModalInfo, setRejectModalInfo] = useState<{
		isOpen: boolean;
		removeItemDetails: { loopId: string; videoId: string } | null;
	}>({ isOpen: false, removeItemDetails: null });

	const lastClipElementRef = useCallback(
		(node: HTMLDivElement) => {
			if (isLoading) return;
			if (observer.current) observer.current.disconnect();
			observer.current = new IntersectionObserver((entries) => {
				if (entries[0].isIntersecting && hasMore) {
					loadMoreVideos(clipitId, videosPaginationConfig.pageNo + 1, 10);
				}
			});
			if (node) observer.current.observe(node);
		},
		[clipitId, isLoading, hasMore, videosPaginationConfig, loadMoreVideos],
	);

	// @ts-ignore
	const currentIndex = videosList.findIndex(
		(el: TClipItVideo) => el?.id === modalInfo?.videoDetails?.id,
	);

	const handleController = (action: 'next' | 'prev') => {
		if (currentIndex === -1) return;

		let videoIndex = currentIndex;

		if (action === 'next') {
			videoIndex = currentIndex + 1;
		} else if (action === 'prev') {
			videoIndex = currentIndex - 1;
		}

		setModalInfo((prev) => ({
			...prev,
			videoDetails: videosList[videoIndex],
		}));
	};

	return (
		<>
			<RejectClipReasonsModal
				isOpen={rejectModalInfo.isOpen}
				setIsOpen={(e) => setRejectModalInfo({ ...rejectModalInfo, isOpen: e })}
				onSubmit={async (reason: string) => {
					resetSelection();
					await reviewVideos(clipitId, {
						loops: [
							{
								loop_id: rejectModalInfo?.removeItemDetails?.loopId ?? '',
								videos: [rejectModalInfo?.removeItemDetails?.videoId ?? ''],
							},
						],
						status: 'reject',
						rejectReason: reason,
					});
					setRejectModalInfo({ isOpen: false, removeItemDetails: null });
				}}
			/>

			<ClipitVideoModal
				clipitId={clipitId}
				isOpen={modalInfo.isOpen}
				setIsOpen={() => {
					setModalInfo((old) => {
						old.isOpen = false;
						old.videoDetails = null;
						return { ...old };
					});
				}}
				videoDetails={modalInfo?.videoDetails}
				community={modalInfo?.videoDetails?.community ?? null}
				loop={modalInfo?.videoDetails?.loop ?? null}
				navigationState={{
					atStart: currentIndex <= 0, // Meaning the user is at the first index, disable "prev" button
					atEnd: currentIndex + 1 >= videosList.length, // Meaning the user is at the last index, disable "next" button
					handleNextPrevChange: handleController, // Function to handle next/prev actions
				}}
				onVideoReject={(arg1: boolean, arg2: { loopId: string; videoId: string }) => {
					setRejectModalInfo({ isOpen: arg1, removeItemDetails: arg2 });
					setModalInfo({ isOpen: false, videoDetails: null });
				}}
				updateVideoDescription={updateVideoDescription}
			/>

			<div className='row g-4'>
				{videosList.map((item: TClipItVideo, index: number) => {
					return (
						<div
							className={classNames('col-xxl-2 col-xl-3 col-md-4', style.container)}
							key={item.id}
							ref={videosList.length === index + 1 ? lastClipElementRef : null}>
							<Card
								className='d-flex flex-column shadow-none border border-radius-12 m-0'
								style={{
									overflow: 'clip',
								}}
								ref={cardRef}>
								<div
									className='position-relative'
									style={{
										paddingBottom: '130%',
										height: 0,
										overflow: 'clip',
									}}>
									<Tooltips
										title={item.title}
										placement='bottom'
										className='mb-3 mt-3 z-0'>
										{/* eslint-disable-next-line @next/next/no-img-element */}
										<img
											src={item.thumbnail}
											alt='avatar'
											className='object-fit-cover position-absolute top-0 start-0 w-100 h-100'
										/>
									</Tooltips>

									<DurationBadge duration={item?.duration ?? '00'} />

									{item.status === 'pending' && (
										<SelectionBox
											isSelected={selectedVideos[clipitId]?.has(item.id)}
											clipitId={clipitId}
											videoId={item.id}
										/>
									)}

									<ActionStatus status={item.status} />
								</div>

								<div className='d-flex flex-wrap p-3'>
									{item?.viral_score && (
										<div className='w-100 d-flex justify-content-center align-items-center margin-bottom-16'>
											<span className='d-inline-flex flex-column text-center'>
												<h3
													className={classNames(
														'fw-semibold mb-0',
														getViralScoreColorCode(
															item?.viral_score?.final_score,
														),
													)}>
													{item?.viral_score?.final_score ?? '-'}
												</h3>
												<span className='small text-gray-700'>Viral</span>
											</span>
											<div
												className='d-inline-flex border'
												style={{ minHeight: '46px' }}
											/>
											<span className='d-inline-flex flex-column text-center'>
												<h5
													className={classNames(
														'fw-semibold',
														getViralScoreColorCode(
															item?.viral_score?.hook,
														),
													)}>
													{item?.viral_score?.hook ?? '-'}
												</h5>
												<span className='small text-gray-700'>Hook</span>
											</span>
											<span className='d-inline-flex flex-column text-center'>
												<h5
													className={classNames(
														'fw-semibold',
														getViralScoreColorCode(
															item?.viral_score?.flow,
														),
													)}>
													{item?.viral_score?.flow ?? '-'}
												</h5>
												<span className='small text-gray-700'>Flow</span>
											</span>
											<span className='d-inline-flex flex-column text-center'>
												<h5
													className={classNames(
														'fw-semibold',
														getViralScoreColorCode(
															item?.viral_score?.value,
														),
													)}>
													{item?.viral_score?.value ?? '-'}
												</h5>
												<span className='small text-gray-700'>Value</span>
											</span>
											<span className='d-inline-flex flex-column text-center'>
												<h5
													className={classNames(
														'fw-semibold',
														getViralScoreColorCode(
															item?.viral_score?.trend,
														),
													)}>
													{item?.viral_score?.trend ?? '-'}
												</h5>
												<span className='small text-gray-700'>Trend</span>
											</span>
										</div>
									)}
									<div className='d-flex align-items-center w-100'>
										<Tooltips
											title='Coming soon'
											placement='top'
											className='mb-3'>
											<div>
												<Button color='primary' isLink isDisable>
													Edit
												</Button>
											</div>
										</Tooltips>
										<Button
											color='primary'
											isLight
											className='w-100'
											onClick={() =>
												setModalInfo({
													isOpen: true,
													videoDetails: videosList[index],
												})
											}>
											View
										</Button>
									</div>
								</div>
							</Card>
						</div>
					);
				})}

				{isLoading && (
					<>
						{Array.from({ length: 5 }).map((_, index: number) => (
							// eslint-disable-next-line react/no-array-index-key
							<div key={index} className='col-xxl-2 col-xl-3 col-md-4'>
								<div
									className='skeleton mb-0'
									// @ts-ignore
									style={{ height: `${cardRef?.current?.clientHeight ?? 400}px` }} // Replace dynamicHeight with your desired height variable
								/>
							</div>
						))}
					</>
				)}
			</div>
		</>
	);
};

export default Videos;
