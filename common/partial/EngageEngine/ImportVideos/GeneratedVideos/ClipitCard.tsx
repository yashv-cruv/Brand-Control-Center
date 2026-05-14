import React, { useState } from 'react';
import classNames from 'classnames';
import Link from 'next/link';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import Tooltips from '@components/bootstrap/Tooltips';
import Checks from '@components/bootstrap/forms/Checks';
import { getVideoDetailsAPI } from '@lib/api/clipit';
import Card, { CardBody } from '@components/bootstrap/Card';
import Spinner from '@components/bootstrap/Spinner';
import { TClipIt, TClipItVideo } from '@type/common/generated-videos-type';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { COLORS } from '@styles/colors';
import { useVideoItemStyles } from './styles';
import { useGeneratedVideoStore } from './store';
import Videos from './Videos';
import { groupVideosByLoop } from './ClipitVideoModal/groupVideosByLoop';

const ClipItBadge = () => {
	return (
		<span className='border-radius-8 padding-top-4 padding-right-8 padding-bottom-4 padding-left-8 bg-gray-100 text-gray-600 fw-medium flex-shrink-0'>
			<span>Clip it</span>
		</span>
	);
};

const ClipsCountBadge = ({ isViewed, clipsCount }: { isViewed: boolean; clipsCount: number }) => {
	return (
		<span
			className={classNames(
				'border-radius-8 padding-top-4 padding-right-8 padding-bottom-4 padding-left-8 fw-medium flex-shrink-0',
				{
					'bg-gray-100 text-gray-600': isViewed,
					'bg-info text-white': !isViewed,
				},
			)}>
			<span>{clipsCount} clips</span>
		</span>
	);
};

const GenerateSourceIcon = ({ source, status }: { source: string; status: TClipIt['status'] }) => {
	const iconStyle = { width: '24px', height: '24px', color: COLORS.gray500 };

	const icons: Record<string, string> = {
		url: 'Link',
		local: 'VideoCameraBack',
		gdrive: 'CustomGoogleDrive',
		dropbox: 'CustomDropbox',
		s3: 'CustomS3Bucket',
	};

	const iconName = icons[source];

	return status === 'failed' ? (
		<span className='source-icon'>
			<Icon icon='Info' color='danger' className='w-20px h-20px' />
		</span>
	) : (
		<span className='source-icon bg-black bg-opacity-50 border-radius-4'>
			<Icon
				icon={iconName}
				style={
					iconName === 'Link' || iconName === 'VideoCameraBack'
						? iconStyle
						: { width: '24px', height: '24px' }
				}
			/>
		</span>
	);
};

const ClipitCard = ({
	id,
	thumbnail,
	source,
	status,
	title,
	sourceURL,
	createdAt,
	clipsCount,
	isViewed,
	expandedItem,
	onExpandToggle,
}: {
	id: string;
	thumbnail: string;
	source: string;
	status: TClipIt['status'];
	title: string;
	sourceURL: string;
	createdAt: string;
	clipsCount: number;
	isViewed: boolean;
	expandedItem: string | null;
	onExpandToggle: (id: string | null) => void;
}) => {
	const styles = useVideoItemStyles();
	const isExpanded = expandedItem === id;

	const [isLoading, setIsLoading] = useState(false);
	const [hasMore, setHasMore] = useState(true);

	const [videosPaginationConfig, setVideosPaginationConfig] = useState({
		taskId: '',
		pageNo: 0,
		limit: 10,
	});

	const {
		selectAllInState,
		isAllSelected,
		processingClipits,
		selectedVideos,
		clipitVideoList,
		videoDetailList,
		updateClipitViewStatus,
		addProcessingClipits,
		removeProcessingClipits,
		reviewVideos,
	} = useGeneratedVideoStore((state) => ({
		selectedVideos: state.selectedVideos,
		selectAllInState: state.selectAll,
		isAllSelected:
			(state.isAllVideosSelected && state.isAllVideosSelected[id]) ||
			(state.selectedVideos &&
				state.selectedVideos[id] &&
				state.selectedVideos[id].size === state.clipitVideoList?.length),
		processingClipits: state.processingClipits,
		clipitVideoList: state.clipitVideoList,
		videoDetailList: state.videoDetailList,
		updateClipitViewStatus: state.updateClipitViewStatus,
		addProcessingClipits: state.addProcessingClipits,
		removeProcessingClipits: state.removeProcessingClipits,
		reviewVideos: state.reviewVideos,
	}));

	const loadClipitDetails = (taskId: string, pageNo: number, limit: number = 10) => {
		setVideosPaginationConfig({ taskId, pageNo, limit });
		setIsLoading(true);
		getVideoDetailsAPI(taskId, pageNo, limit)
			.then((data: { code: number; data: TClipItVideo[] | [] }) => {
				if (data.code === 200) {
					if (pageNo === 0) {
						videoDetailList(data.data);
					} else {
						videoDetailList([...clipitVideoList, ...data.data]);
					}
					setHasMore(videosPaginationConfig.limit <= data.data.length);
				}
			})
			.catch(() => {
				videoDetailList([]);
				setHasMore(false);
			})
			.finally(() => setIsLoading(false));
	};

	const toggleExpandClipit = (taskId: string) => {
		videoDetailList([]);
		onExpandToggle(expandedItem !== taskId ? taskId : null);

		// GET CLIPIT DETAILS WITH VIDEO LIST
		if (expandedItem !== taskId) {
			loadClipitDetails(taskId, 0);
		}

		// MARKED CLIPIT AS VIEWED
		if (expandedItem !== taskId && !isViewed) {
			updateClipitViewStatus(taskId, true);
		}
	};

	const handleRemoveFailedClipit = (taskId: string) => {
		updateClipitViewStatus(taskId, true);
	};

	const hasSelectAllDisabled =
		clipitVideoList.length <= 0 || isLoading || processingClipits?.has(id);
	const hasApproveDisabled =
		!selectedVideos[id]?.size ||
		isLoading ||
		processingClipits?.has(id) ||
		clipitVideoList.length <= 0;

	return (
		<div className={styles.videoItem}>
			<div
				className={classNames(
					'd-flex align-items-center justify-content-between position-sticky z-1',
					{
						'pb-2 border-bottom bg-body': isExpanded,
						[styles.stickyHeader]: isExpanded,
					},
				)}>
				<div className='d-flex align-items-center overflow-hidden'>
					<div className='video-thumbnail me-3 bg-dark'>
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img alt='clip-thumbnail' src={getWebpUrlForImage(thumbnail) ?? ''} />
						<GenerateSourceIcon source={source} status={status} />
					</div>

					<div
						className='d-flex flex-column justify-content-between gap-2 flex-grow-1 overflow-hidden'
						style={{ minWidth: '0' }}>
						<span className='fw-medium text-gray-800 text-truncate'>{title}</span>
						<span className='small text-primary text-truncate me-3'>
							{sourceURL && (
								<Link
									target='_blank'
									href={sourceURL}
									className='text-decoration-none'>
									{sourceURL?.length > 121
										? `${sourceURL.slice(0, 121)}...`
										: sourceURL}
								</Link>
							)}
						</span>
						<span className='small text-gray-600 text-truncate'>{createdAt}</span>
					</div>
				</div>
				<div className='d-flex align-items-center gap-3'>
					{status !== 'failed' ? (
						<>
							<ClipItBadge />
							<ClipsCountBadge clipsCount={clipsCount} isViewed={isViewed} />
							<Button
								className={classNames('px-0 py-0', {
									'border-0': clipsCount === 0,
								})}
								onClick={() => toggleExpandClipit(id)}
								isDisable={clipsCount === 0}>
								<Icon
									icon={isExpanded ? 'KeyboardArrowUp' : 'KeyboardArrowDown'}
									size='2x'
									className='text-gray-600'
								/>
							</Button>
						</>
					) : (
						<Button>
							<Icon
								icon='Close'
								size='lg'
								className='text-gray-600'
								onClick={() => handleRemoveFailedClipit(id)}
							/>
						</Button>
					)}
				</div>
			</div>

			{isExpanded && (
				<div className='video-item-expand'>
					<div className='d-flex align-items-center justify-content-between mb-3'>
						<Checks
							id={`video_select_all_${id}`}
							name={`video_select_all_${id}`}
							type='checkbox'
							label='Select All'
							checked={isAllSelected}
							onChange={() => {
								const pendingVideos = clipitVideoList.filter(
									(item: TClipItVideo) => item.status === 'pending',
								);
								selectAllInState(
									id,
									pendingVideos.map((item: TClipItVideo) => item.id),
								);
							}}
							disabled={hasSelectAllDisabled}
						/>

						<div className='d-flex align-items-center'>
							<Tooltips title='Coming soon' placement='top' className='mb-3'>
								<div>
									<Button
										icon='Refresh'
										color='primary'
										rounded={1}
										isLink
										isDisable>
										Regenerate
									</Button>
								</div>
							</Tooltips>
							<Button
								color='primary'
								rounded={1}
								onClick={async () => {
									addProcessingClipits(id);
									await reviewVideos(id, {
										loops:
											groupVideosByLoop(
												clipitVideoList,
												selectedVideos[id],
											) ?? [],
										status: 'approve',
									});
									removeProcessingClipits(id);
								}}
								isDisable={hasApproveDisabled}>
								{processingClipits?.has(id) && <Spinner isSmall inButton />}
								Approve
							</Button>
						</div>
					</div>

					<Card stretch shadow='none'>
						<CardBody
							isScrollable
							className={classNames('w-100 h-100', styles.videosListContainer)}>
							<Videos
								clipitId={id}
								videosList={clipitVideoList ?? []}
								isLoading={isLoading}
								hasMore={hasMore}
								videosPaginationConfig={videosPaginationConfig}
								loadMoreVideos={loadClipitDetails}
							/>
						</CardBody>
					</Card>
				</div>
			)}
		</div>
	);
};

export default ClipitCard;
