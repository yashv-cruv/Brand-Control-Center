import { useEffect, useState } from 'react';
import classNames from 'classnames';
import Avatar from '@components/Avatar';
import Button from '@components/bootstrap/Button';
import Checks from '@components/bootstrap/forms/Checks';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import { CardLabel, CardSubTitle } from '@components/bootstrap/Card';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';
import ClipboardCopyIcon from '@components/ClipboardCopyIcon';
import Alert from '@components/bootstrap/Alert';
import { Edit } from '@components/icon/material-icons';
import { generateShareUrl } from '@common/function/generateShareUrl';
import { TFilterBy } from '@type/activity-filter-types';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { logErrorToSentry } from '@common/function/logToSentry';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { hasPermission } from '@common/function/permissionUtils';
import { VideoModal } from './VideoModal';
import {
	VideoType,
	LoopTypeForProps,
	CommunityTypeForProps,
	TSocialLinksIconsProps,
	LoopType,
} from './types';
import { useBuildCommunitiesStore } from './store';
import { DecorativeList } from './DecorativeList';
import { useCommunityListStyles, useVideosStyle } from './styles';
import SocialLinksOffCanvas from './SocialLinksOffCanvas';
import RejectLoopModal from './RejectLoopModal';
import EditLoopOffCanvas from './EditLoopOffCanvas';
import EditCommunityOffCanvas from './EditCommunityOffCanvas';
import { eeGetCommunitySearchAPI, getCommunityDetailsAPI, getMoreVideosAPI } from './api';
import BuildCommunitiesAlert from './BuildCommunitiesAlert';
import MoveLoopVideoModal from './MoveLoopVideoModal';
import CustomClips from './CustomClips';

const SelectionBox = ({
	isSelected,
	loopId,
	videoId,
}: {
	isSelected: boolean;
	loopId: string;
	videoId: string;
}) => {
	const { toggleSelectedVideo, processingLoops } = useBuildCommunitiesStore((state) => ({
		toggleSelectedVideo: state.toggleSelectedVideo,
		processingLoops: state.processingLoops,
	}));
	return (
		// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
		<div
			onClick={(e) => {
				e.stopPropagation();
				toggleSelectedVideo(loopId, videoId);
			}}
			className='position-absolute d-flex align-items-center justify-content-center'
			style={{
				top: '2px',
				right: '2px',
				pointerEvents: processingLoops.has(loopId) ? 'none' : 'initial',
			}}>
			<Checks
				type='checkbox'
				id='selection'
				name='community_moderators'
				value='email'
				className='flex-shrink-0'
				checked={isSelected}
				onChange={() => null}
				disabled={!hasPermission('activity', ['create', 'edit'])}
			/>
		</div>
	);
};

type VideosProps = {
	videos: VideoType[];
	community: CommunityTypeForProps;
	loop: LoopTypeForProps;
	pendingVideosCount: number;
	kind?: 'ENGAGE_ENGINE';
	onMoveLoopVideoSuccess?: () => void;
};

const Videos = ({
	videos,
	community,
	loop,
	pendingVideosCount,
	kind,
	onMoveLoopVideoSuccess,
}: VideosProps) => {
	const [modalInfo, setModalInfo] = useState<{ isOpen: boolean; videoDetails: VideoType | null }>(
		{ isOpen: false, videoDetails: null },
	);

	const { imageClass, overlay, imageDisabled } = useVideosStyle();
	const { selectedVideos, processingLoops, updateVideoDescription } = useBuildCommunitiesStore(
		(state) => ({
			selectedVideos: state.selectedVideos,
			processingLoops: state.processingLoops,
			updateVideoDescription: state.updateVideoDescription,
		}),
	);

	const currentIndex = videos.findIndex((el) => el?.id === modalInfo?.videoDetails?.id);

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
			videoDetails: videos[videoIndex],
		}));
	};

	return (
		<div
			className='d-flex flex-wrap gap-2'
			style={{ marginBottom: pendingVideosCount === 0 ? 0 : 16 }}>
			<VideoModal
				isOpen={modalInfo.isOpen}
				setIsOpen={() => {
					setModalInfo((old) => {
						old.isOpen = false;
						old.videoDetails = null;
						return { ...old };
					});
				}}
				videoDetails={modalInfo.videoDetails}
				community={community}
				loop={loop}
				navigationState={{
					atStart: currentIndex <= 0, // Meaning the user is at the first index, disable "prev" button
					atEnd: currentIndex + 1 >= videos.length, // Meaning the user is at the last index, disable "next" button
					handleNextPrevChange: handleController, // Function to handle next/prev actions
				}}
				onMoveVideoSuccess={() => {
					if (onMoveLoopVideoSuccess) {
						onMoveLoopVideoSuccess();
						setModalInfo({ isOpen: false, videoDetails: null });
					}
				}}
				updateVideoDescription={updateVideoDescription}
				kind={kind}
			/>
			{videos.map((item) => {
				return (
					// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
					<div
						key={item.id}
						style={{
							overflow: 'clip',
						}}
						className={classNames(
							'position-relative border-radius-8',
							imageClass,
							processingLoops.has(loop.id) && imageDisabled,
						)}
						onClick={() => {
							setModalInfo({
								isOpen: true,
								videoDetails: item,
							});
						}}>
						{/* OVERLAY FOR SELECTED VIDEOS STATE */}
						{selectedVideos[loop.id]?.has(item.id) && (
							<div
								className='position-absolute h-100 w-100'
								style={{
									backgroundColor: 'rgba(0, 0, 0, 0.3)',
								}}
							/>
						)}

						<img
							style={{
								height: 140,
								aspectRatio: 9 / 16,
							}}
							src={getWebpUrlForImage(item.thumbnail_s) || defaultImg('postCard')}
							onError={(e) => onImageError(e, 'postCard')}
							alt='text'
						/>

						{item.status === 'pending' || item.status === 'failed' ? (
							<>
								<div className={overlay} style={{ top: 0, left: 0 }}>
									<div className='w-100 d-flex justify-content-center h-100 align-items-end'>
										<Button
											color='light'
											isLight
											className='text-primary w-100 mx-1 py-1 border-radius-8 mb-1'
											shadow='none'>
											View
										</Button>
									</div>
								</div>

								<SelectionBox
									isSelected={false}
									loopId={loop.id}
									videoId={item.id}
								/>

								{selectedVideos &&
									selectedVideos[loop.id] &&
									selectedVideos[loop.id].has(item.id) && (
										<SelectionBox
											isSelected={selectedVideos[loop.id].has(item.id)}
											loopId={loop.id}
											videoId={item.id}
										/>
									)}
							</>
						) : (
							<div
								className={classNames(
									'position-absolute bottom-0 w-100 d-flex left-0',
									{
										'bg-l25-success': item.status === 'approved',
										'bg-l25-danger': item.status !== 'approved',
									},
								)}>
								{(item.status === 'approved' || item.status === 'rejected') && (
									<div className={overlay} style={{ top: -25, left: 0 }}>
										<div className='w-100 d-flex justify-content-center h-100 align-items-end'>
											<Button
												color='light'
												isLight
												className='text-primary w-100 mx-1 py-1 border-radius-8 mb-1'
												shadow='none'>
												View
											</Button>
										</div>
									</div>
								)}
								<div
									className='d-flex align-items-center w-100 justify-content-center text-black fs-10px border-radius-8 fw-medium'
									style={{
										margin: 2,
										padding: 2,
									}}>
									<Icon
										icon={
											item.status === 'rejected'
												? 'Close'
												: 'CustomCheckCircle'
										}
										color={item.status === 'rejected' ? 'danger' : 'success'}
										size='lg'
										className='me-1 flex-shrink-0'
									/>
									{item.status === 'rejected' ? 'Rejected' : 'Approved'}
								</div>
							</div>
						)}
						{item.status === 'failed' && (
							<span
								className='position-absolute'
								style={{
									top: 4,
									left: 4,
								}}>
								<Icon icon='InfoOutline' color='danger' className='w-20px h-20px' />
							</span>
						)}
					</div>
				);
			})}
		</div>
	);
};

type LoopCardProps = {
	id: string;
	name: string;
	nickname: string;
	description: string;
	slug: string;
	pendingVideos: VideoType[];
	approvedVideos: VideoType[];
	rejectedVideos: VideoType[];
	videoCount: number;
	pendingVideosCount: number;
	approvedVideoCount: number;
	rejectedVideoCount: number;
	community: CommunityTypeForProps;
	onLoopEdit: (args: string) => void;
	kind?: 'ENGAGE_ENGINE';
	isNew?: boolean;
	onMoveLoopVideoSuccess?: () => void;
};

const LoopCard = ({
	id,
	name,
	nickname,
	description,
	slug,
	videoCount,
	community,
	pendingVideos,
	approvedVideos,
	rejectedVideos,
	pendingVideosCount,
	approvedVideoCount,
	rejectedVideoCount,
	onLoopEdit,
	kind,
	isNew,
	onMoveLoopVideoSuccess,
}: LoopCardProps) => {
	const { track } = useRudderEvents();
	const {
		selectAllInState,
		isAllSelected,
		selectedVideos,
		addMoreVideos,
		processingLoops,
		freezedCommunities,
		reviewVideos,
	} = useBuildCommunitiesStore((state) => ({
		selectAllInState: state.selectAll,
		isAllSelected:
			(state.isAllVideosSelected && state.isAllVideosSelected[id]) ||
			(state.selectedVideos &&
				state.selectedVideos[id] &&
				state.selectedVideos[id].size === pendingVideos.length),
		selectedVideos: state.selectedVideos && state.selectedVideos[id],
		addMoreVideos: state.addMoreVideos,
		processingLoops: state.processingLoops,
		freezedCommunities: state.freezedCommunity,
		reviewVideos: state.reviewVideos,
	}));
	const { textSubtitle, textTitle, selectAllCheckbox } = useCommunityListStyles();
	const [isRejectModal, setIsRejectModal] = useState(false);
	const [isMoveLoopVideoModalOpen, setIsMoveLoopVideoModalOpen] = useState(false);
	const [isLoadingNewVideos, setIsLoadingNewVideos] = useState({
		pending: false,
		approved: false,
		rejected: false,
	});
	const showEditButton = !freezedCommunities[community.id]?.includes(id);
	const shouldPerformAction = typeof selectedVideos !== 'undefined' && selectedVideos.size !== 0;

	return (
		<div
			className='p-4 border rounded-4 position-relative bg-gray-100'
			style={{ overflow: 'clip' }}>
			<div className='d-flex justify-content-between align-items-center'>
				<div className='d-flex align-items-center gap-2'>
					<p className={classNames(textTitle, 'mb-0')}>{name}</p>
					{showEditButton && (
						<Button
							color='dark'
							rounded={1}
							isLink
							className='text-gray-600 px-1 bg-transparent'
							onClick={() => onLoopEdit(id)}
							isDisable={
								processingLoops.has(id) && !hasPermission('activity', 'edit')
							}>
							<Edit width={20} height={20} className='flex-shrink-0' />
						</Button>
					)}
					{isNew && (
						<CustomClips
							type='suggested'
							tooltipText='This new group has been suggested by AI and will be created once you approve a video.'
						/>
					)}

					<CustomClips
						type='count'
						count={videoCount}
						tooltipText={`${videoCount} videos have been imported.`}
					/>

					{!showEditButton && (
						<ClipboardCopyIcon content={generateShareUrl('loop', slug)} type='button' />
					)}
				</div>

				<CustomClips type='acm' />
			</div>
			{description && (
				<p className={classNames(textSubtitle, 'mb-0 padding-top-8 padding-bottom-8')}>
					{description}
				</p>
			)}

			{/* PENDING VIDEOS LIST */}
			<div
				className='d-flex flex-column'
				style={{
					paddingTop: pendingVideos.length !== 0 ? 16 : 0,
					paddingBottom: pendingVideos.length !== 0 ? 16 : 0,
				}}>
				<div className='d-flex justify-content-between align-items-center'>
					{pendingVideos.length !== 0 && (
						<Checks
							id={`video_select_all_${id}`}
							name={`video_select_all_${id}`}
							type='checkbox'
							label='Select All'
							className={selectAllCheckbox}
							checked={isAllSelected}
							onChange={() => {
								selectAllInState(
									id,
									pendingVideos.map((item) => item.id),
								);
							}}
							disabled={
								processingLoops.has(id) ||
								!hasPermission('activity', ['create', 'edit'], true)
							}
						/>
					)}
					{pendingVideos.length - pendingVideosCount !== 0 &&
						(!isLoadingNewVideos.pending ? (
							<Button
								type='button'
								color='primary'
								isLink
								className='px-3 fs-12px'
								onClick={() => {
									setIsLoadingNewVideos((x) => {
										x.pending = true;
										return { ...x };
									});
									getMoreVideosAPI({
										communityId: community.id,
										limit: 16,
										loopId: id,
										skip: pendingVideos.length,
										status: 'pending',
									}).then((res) => {
										if (res) addMoreVideos(id, 'pending', res);
										setIsLoadingNewVideos((x) => {
											x.pending = false;
											return { ...x };
										});
									});
								}}
								isDisable={processingLoops.has(id)}>
								View more
							</Button>
						) : (
							<Button type='button' color='primary' isLink className='px-3'>
								<Spinner color='primary' isSmall className='me-2' />
								Loading..
							</Button>
						))}
				</div>
			</div>
			<Videos
				videos={pendingVideos}
				community={community}
				loop={{ description, name, id, nickname }}
				pendingVideosCount={pendingVideosCount}
				onMoveLoopVideoSuccess={onMoveLoopVideoSuccess}
				kind={kind}
			/>

			{/* ACTIONS BUTTONS */}
			<div
				className={classNames('d-flex gap-2', {
					'mb-3': (approvedVideoCount || rejectedVideoCount) > 0,
				})}>
				{processingLoops.has(id) && (
					<div className='d-flex gap-2 align-items-center text-primary'>
						<Spinner isSmall color='primary' />
						Processing...
					</div>
				)}
				{pendingVideosCount !== 0 && !processingLoops.has(id) && (
					<>
						<Button
							isDisable={
								!shouldPerformAction ||
								!hasPermission('activity', ['create', 'edit'], true)
							}
							color='primary'
							onClick={() => {
								reviewVideos(
									community.id,
									{
										loopId: id,
										status: 'approve',
										videos: Array.from(selectedVideos),
									},
									kind,
									community?.handle,
								);
								track('PostApproved', {
									approved_post_count: selectedVideos.size,
									post_community: community?.name,
									post_loop: name,
								});
							}}>
							Approve
						</Button>
						{kind === 'ENGAGE_ENGINE' && (
							<Button
								isDisable={
									!shouldPerformAction ||
									!hasPermission('activity', ['create', 'edit']) ||
									selectedVideos?.size === 0
								}
								color='primary'
								isLight
								onClick={() => setIsMoveLoopVideoModalOpen(true)}>
								Move
							</Button>
						)}

						<Button
							isDisable={
								!shouldPerformAction &&
								!hasPermission('activity', ['create', 'edit'])
							}
							isLink
							color='danger'
							onClick={() => setIsRejectModal(true)}>
							Reject
						</Button>
					</>
				)}
			</div>

			{/* APPROVED VIDEOS LIST */}
			{approvedVideoCount !== 0 && (
				<>
					<div className='d-flex align-items-center justify-content-between'>
						{approvedVideos.length > 0 && (
							<Alert
								isLight
								color='success'
								className='px-3 py-2 border-radius-8 width-fit-content'>
								<Icon
									icon='CheckCircle'
									color='success'
									size='lg'
									className='flex-shrink-0 me-2'
								/>
								<p className='fw-semibold mb-0 small text-gray-900'>
									{approvedVideoCount} videos{' '}
									<span className='fw-medium text-gray-700'>
										have been posted.
									</span>
								</p>
							</Alert>
						)}
						{approvedVideoCount - approvedVideos.length !== 0 &&
							(isLoadingNewVideos.approved ? (
								<Spinner color='primary' size={18} />
							) : (
								<Button
									className='text-primary mb-0 p-0 fw-normal fs-12px'
									onClick={() => {
										setIsLoadingNewVideos((x) => {
											x.approved = true;
											return { ...x };
										});
										getMoreVideosAPI({
											communityId: community.id,
											limit: 16,
											loopId: id,
											skip: approvedVideos.length,
											status: 'approved',
										}).then((res) => {
											if (res) addMoreVideos(id, 'approved', res);
											setIsLoadingNewVideos((x) => {
												x.approved = false;
												return { ...x };
											});
										});
									}}>
									View more
								</Button>
							))}
					</div>
					<Videos
						videos={approvedVideos}
						community={community}
						loop={{ description, name, id, nickname }}
						pendingVideosCount={approvedVideoCount}
						kind={kind}
					/>
				</>
			)}

			{/* REJECTED VIDEOS LSIT */}
			{rejectedVideoCount !== 0 && (
				<>
					<div className='d-flex justify-content-between align-items-baseline'>
						<Alert
							isLight
							color='danger'
							className='px-3 py-2 border-radius-8 width-fit-content'>
							<span className='fw-semibold mb-0 small text-gray-900'>
								{rejectedVideoCount} videos{' '}
								<span className='fw-medium text-gray-700'>have been rejected.</span>
							</span>
						</Alert>
						{rejectedVideoCount - rejectedVideos.length !== 0 &&
							(isLoadingNewVideos.rejected ? (
								<Spinner color='primary' size={18} />
							) : (
								<Button
									className='text-primary mb-0 p-0 fw-normal fs-12px'
									onClick={() => {
										setIsLoadingNewVideos((x) => {
											x.rejected = true;
											return { ...x };
										});
										getMoreVideosAPI({
											communityId: community.id,
											limit: 16,
											loopId: id,
											skip: rejectedVideos.length,
											status: 'rejected',
										}).then((res) => {
											if (res) addMoreVideos(id, 'rejected', res);
											setIsLoadingNewVideos((x) => {
												x.rejected = false;
												return { ...x };
											});
										});
									}}>
									View more
								</Button>
							))}
					</div>
					<Videos
						videos={rejectedVideos}
						community={community}
						loop={{ description, name, id, nickname }}
						pendingVideosCount={rejectedVideoCount}
						kind={kind}
					/>
				</>
			)}

			<RejectLoopModal
				communityName={community?.name}
				loopName={name}
				communityId={community.id}
				loopId={id}
				kind={kind}
				isOpen={isRejectModal}
				setIsOpen={setIsRejectModal}
			/>

			<MoveLoopVideoModal
				videoId={Array.from(new Set(selectedVideos))}
				modalStatus={isMoveLoopVideoModalOpen}
				setModalStatus={setIsMoveLoopVideoModalOpen}
				onSuccess={() => onMoveLoopVideoSuccess && onMoveLoopVideoSuccess()}
			/>
		</div>
	);
};

const CommunityListHeader = ({ currentCommunityId }: { currentCommunityId: string }) => {
	const { communityList, setCurrentCommunityId, moveCurrentCommunity } = useBuildCommunitiesStore(
		(state) => ({
			communityList: state.communityList,
			setCurrentCommunityId: state.setCurrentCommunityId,
			moveCurrentCommunity: state.moveCurrentCommunity,
		}),
	);
	const { dropdownToggleIconUp, dropdownToggleIconDown } = useCommunityListStyles();

	const [isDropdownOpen, setIsDropdownOpen] = useState(false);

	const activeCommunityIndex = communityList.findIndex((i) => i.id === currentCommunityId);

	const handleForwardBackward = (kind: 'backward' | 'forward') => {
		moveCurrentCommunity(kind);
	};

	return (
		<div className='align-items-center bg-white d-flex justify-content-between py-3 position-sticky top-0 z-1'>
			<Dropdown isOpen={isDropdownOpen} setIsOpen={setIsDropdownOpen}>
				<DropdownToggle hasIcon={false}>
					<div role='button' className='d-flex align-items-center gap-1'>
						<CardLabel>
							<CardSubTitle className='fw-semibold' tag='h6'>
								Communities
							</CardSubTitle>
						</CardLabel>
						<Button
							className={
								isDropdownOpen ? dropdownToggleIconUp : dropdownToggleIconDown
							}
							icon='ArrowBackIos'
							color='dark'
							isLink
							onClick={() => setIsDropdownOpen(!isDropdownOpen)}
						/>
					</div>
				</DropdownToggle>
				<DropdownMenu className='scrollbar-hidden overflow-auto' style={{ maxHeight: 300 }}>
					{communityList.map((com) => (
						<DropdownItem
							key={com.id}
							className='mb-3'
							onClick={() => {
								setCurrentCommunityId(com.id);
								setIsDropdownOpen(false);
							}}>
							<div
								className={classNames(' d-flex align-items-start p-2', {
									'bg-l10-info': com.id === currentCommunityId,
								})}>
								<Avatar
									className='flex-shrink-1'
									size={24}
									src={
										getWebpUrlForImage(com.profile_image) ||
										defaultImg('community')
									}
									onError={(e) => onImageError(e, 'community')}
								/>
								<div className='d-flex flex-column ms-2'>
									<p className='fw-medium fs-6 m-0 text-black'>{com.name}</p>
									<p className='fw-medium fs-normal m-0 text-black-50'>
										@{com.handle}
									</p>
								</div>
							</div>
						</DropdownItem>
					))}
				</DropdownMenu>
			</Dropdown>

			<div className='d-flex align-items-center gap-3'>
				<p className='m-0 fw-medium text-gray-600'>
					Showing {activeCommunityIndex + 1} of {communityList.length} communities
				</p>
				<Button
					icon='ArrowBackFilled'
					color='light'
					className='bg-gray-100'
					isLight
					isDisable={activeCommunityIndex === 0}
					onClick={() => handleForwardBackward('backward')}
				/>
				<Button
					icon='ArrowForwardFilled'
					color='light'
					className='bg-gray-100'
					isLight
					isDisable={activeCommunityIndex === communityList.length - 1}
					onClick={() => handleForwardBackward('forward')}
				/>
			</div>
		</div>
	);
};

const SocialLinksIcons = ({ socialLinks }: TSocialLinksIconsProps) => {
	const { socialLinksIcon } = useCommunityListStyles();
	return (
		<div
			className={classNames('d-flex gap-3', {
				'me-4 mt-2': Object.values(socialLinks).some((value) => value),
			})}>
			{socialLinks?.reddit && <Icon icon='CustomReddit' className={socialLinksIcon} />}
			{socialLinks?.discord && (
				<Icon icon='CustomDiscord' className={`h-26px w-25px ${socialLinksIcon}`} />
			)}
			{socialLinks?.linkedin && <Icon icon='CustomLinkedIn' className={socialLinksIcon} />}
			{socialLinks?.instagram && (
				<Icon icon='CustomInstagram' className={`h-22px w-21px ${socialLinksIcon}`} />
			)}

			{socialLinks?.custom_url && (
				<Icon icon='CustomUrl' className={`h-20px w-20px ${socialLinksIcon}`} />
			)}
		</div>
	);
};

type TCommunityList = {
	importDetails: { handle: string };
	kind?: 'ENGAGE_ENGINE';
	filterBy?: TFilterBy;
};

export const CommunityList = ({ importDetails, kind, filterBy }: TCommunityList) => {
	const { textBody, textSubtitle } = useCommunityListStyles();
	const { track } = useRudderEvents();

	const {
		currentCommunityId,
		communityDetails,
		setCommunityDetails,
		freezedCommunity,
		communityList,
		isCommunityCreateError,
		setCommunityListForSearch,
	} = useBuildCommunitiesStore((state) => ({
		currentCommunityId: state.currentCommunityId,
		communityDetails: state.currentCommunityDetails,
		setCommunityDetails: state.setCurrentCommunityDetails,
		freezedCommunity: state.freezedCommunity,
		communityList: state.communityList,
		isCommunityCreateError: state.isCommunityCreateError,
		setCommunityListForSearch: state.setCommunityListForSearch,
	}));

	useEffect(() => {
		track('SocialMediaImport', {
			communities: communityDetails,
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [communityDetails]);

	const [isSocialLinkModalOpen, setIsSocialLinkModal] = useState(false);
	const [isEditLoopOpen, setIsEditLoopOpen] = useState(false);
	const [isEditCommunityOpen, setIsEditCommunityOpen] = useState(false);
	const [loopToEdit, setLoopToEdit] = useState<LoopType | null>(null);

	const getDetails = () => {
		const payload = {
			community_id: currentCommunityId,
			...(kind === 'ENGAGE_ENGINE'
				? {
						app_filter: filterBy?.appFilter === 'all' ? null : filterBy?.appFilter,
						status_filter: filterBy?.statusFilter,
					}
				: { app_filter: 'social_import', status_filter: 'all' }),
		};
		getCommunityDetailsAPI(payload).then((res) => {
			if (res) {
				setCommunityDetails(res);
			}
		});
	};

	const getCommunityListForSearch = () => {
		eeGetCommunitySearchAPI()
			.then((data) => {
				if (data.code === 200) {
					setCommunityListForSearch(data.data);
				} else {
					logErrorToSentry(`Unexpected response code: ${data.code}`, data?.data);
				}
			})
			.catch(() => setCommunityListForSearch([]));
	};

	useEffect(() => {
		getCommunityListForSearch();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		if (!currentCommunityId) return;
		getDetails();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [currentCommunityId, kind, filterBy]);

	const handleLoopEdit = (id: string) => {
		const loop = communityDetails?.loops?.find((el) => el?.id === id) || null;
		setLoopToEdit(loop);
		setIsEditLoopOpen(true);
	};

	if (communityDetails) {
		const showEditButton = !Object.hasOwn(freezedCommunity, communityDetails?.id ?? '');
		const showSocialLinkEditButton = Object.values(communityDetails?.social_links).some(
			(value) => value,
		);

		return (
			<>
				{kind !== 'ENGAGE_ENGINE' && (
					<BuildCommunitiesAlert
						kind={
							communityList.some((com) => com.status === true)
								? 'approved'
								: 'fetched'
						}
						fetchedDetails={{
							no_of_communities:
								useBuildCommunitiesStore?.getState()?.communityList?.length,
							handle: importDetails.handle,
						}}
					/>
				)}

				<CommunityListHeader currentCommunityId={currentCommunityId} />
				<div className='d-flex justify-content-between align-items-center px-4'>
					<div className='d-flex align-items-center gap-2'>
						<Avatar
							rounded='circle'
							size={44}
							className='overflow-hidden'
							src={
								communityDetails?.profile_image
									? getWebpUrlForImage(communityDetails?.profile_image)
									: defaultImg('community')
							}
							onError={(e) => onImageError(e, 'community')}
						/>
						<h4 className='fw-semibold text-black mb-0'>{communityDetails.name}</h4>
						{showEditButton && (
							<Button
								color='dark'
								rounded={1}
								isLink
								className='text-gray-600 px-1 bg-transparent'
								isDisable={!hasPermission('activity', 'edit')}
								onClick={() => setIsEditCommunityOpen(true)}>
								<Edit width={20} height={20} className='flex-shrink-0' />
							</Button>
						)}

						{communityDetails?.is_new && (
							<CustomClips
								type='suggested'
								tooltipText='This new community has been suggested by AI and will be created once you approve a video.'
							/>
						)}

						{!showEditButton && (
							<ClipboardCopyIcon
								type='button'
								content={generateShareUrl('community', communityDetails.slug)}
							/>
						)}
					</div>
					<CustomClips type='public' />
				</div>
				<DecorativeList curvatureMarginFromTop={0.3}>
					<div className='margin-left-20 margin-bottom-16'>
						<div className='d-flex align-items-center gap-2'>
							<p className={classNames('fw-medium mb-0 text-black', textBody)}>
								@{communityDetails.handle}
							</p>
						</div>
						{communityDetails.description && (
							<p
								className={classNames(
									'mb-0 text-gray-700 padding-top-8 padding-bottom-8',
									textSubtitle,
								)}>
								{communityDetails.description}
							</p>
						)}
						{isCommunityCreateError && (
							<Alert
								color='danger'
								className='bg-l10-danger py-1 px-2 border-danger-subtle align-items-center border-radius-8 w-50'
								isLight
								borderWidth={1}>
								<div>
									<Icon
										className='flex-shrink-0 me-2 h-20px w-20px'
										icon='Info'
										color='danger'
									/>
									<small className='text-gray-700 fw-medium'>
										This community handle already exists. Please choose a
										different handle.
									</small>
								</div>
							</Alert>
						)}
						{kind !== 'ENGAGE_ENGINE' && (
							<div className='border rounded-4 p-3'>
								<div className='d-flex align-items-start justify-content-between'>
									<div>
										<span>
											<p
												className={classNames(
													'mb-0 fw-medium text-black',
													textBody,
												)}>
												Social Links
											</p>
											<p
												className={classNames(
													'text-gray-700 m-0',
													textSubtitle,
												)}>
												Boost up your community by integrating social links.
											</p>
										</span>

										<SocialLinksIcons
											socialLinks={communityDetails?.social_links}
										/>
									</div>

									<Button
										color='primary'
										isLight={!showSocialLinkEditButton}
										isLink={showSocialLinkEditButton}
										icon={showSocialLinkEditButton ? 'Edit' : 'Add'}
										title='Add Social Link'
										isDisable={
											showSocialLinkEditButton
												? !hasPermission('activity', 'edit')
												: !hasPermission('activity', 'create')
										}
										onClick={() => setIsSocialLinkModal(true)}>
										{showSocialLinkEditButton
											? 'Edit Social Link'
											: 'Add Social Link'}
									</Button>
								</div>
							</div>
						)}
					</div>
					{communityDetails.loops.map((item) => {
						return (
							<li
								key={item.id}
								className='margin-left-20 margin-top-24 margin-bottom-24'>
								<LoopCard
									description={item.description}
									name={item.name}
									nickname={item.nickname}
									slug={item.slug}
									community={{
										description: communityDetails.description,
										dp: communityDetails.profile_image,
										handle: communityDetails.handle,
										id: communityDetails.id,
										name: communityDetails.name,
									}}
									id={item.id}
									pendingVideos={item.videos.pending}
									approvedVideos={item.videos.approved}
									rejectedVideos={item.videos.rejected}
									videoCount={item.no_of_videos.pending}
									pendingVideosCount={item.no_of_videos.pending}
									approvedVideoCount={item.no_of_videos.approved}
									rejectedVideoCount={item.no_of_videos.rejected}
									onLoopEdit={(loopId: string) => handleLoopEdit(loopId)}
									kind={kind}
									isNew={item.is_new}
									onMoveLoopVideoSuccess={getDetails}
								/>
							</li>
						);
					})}
				</DecorativeList>

				{/* SOCIAL LINKS ADD OR EDIT OFFCANVAS */}
				<SocialLinksOffCanvas
					isDrawerOpen={isSocialLinkModalOpen}
					setIsDrawerOpen={setIsSocialLinkModal}
					socialLinks={{
						customURL: communityDetails.social_links.custom_url,
						discord: communityDetails.social_links.discord,
						instagram: communityDetails.social_links.instagram,
						linkedin: communityDetails.social_links.linkedin,
						reddit: communityDetails.social_links.reddit,
					}}
					isEdit={Object.values(communityDetails?.social_links).some((value) => value)}
					communityID={currentCommunityId}
				/>

				{/* TODO: Handle on removed functionality */}
				<EditLoopOffCanvas
					isDrawerOpen={isEditLoopOpen}
					setIsDrawerOpen={setIsEditLoopOpen}
					details={{
						id: loopToEdit?.id || '',
						name: loopToEdit?.name || '',
						description: loopToEdit?.description || '',
					}}
				/>

				<EditCommunityOffCanvas
					isDrawerOpen={isEditCommunityOpen}
					setIsDrawerOpen={setIsEditCommunityOpen}
					details={{
						id: communityDetails.id,
						name: communityDetails.name,
						handle: communityDetails.handle,
						description: communityDetails.description,
						profile_image: communityDetails.profile_image,
					}}
				/>
			</>
		);
	}

	return (
		<div className='d-flex align-items-center justify-content-center w-100 h-100'>
			<Spinner color='primary' />
		</div>
	);
};
