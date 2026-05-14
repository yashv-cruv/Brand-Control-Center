import React, { useEffect, useState } from 'react';
import classNames from 'classnames';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Avatar from '@components/Avatar';
import { CommunityIcon } from '@assets/icons/CommunityIcon';
import Button from '@components/bootstrap/Button';
import SelectWithSearch from '@components/forms/SelectWithSearch';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import { IcEarth } from '@assets/icons/ic-earth';
import { TLoop } from '@type/common/generated-videos-type';
import { CommunityTypeForProps, LoopTypeForProps, VideoType } from './types';
import { useCommunityListStyles } from './styles';
import { DecorativeList } from './DecorativeList';
import { useBuildCommunitiesStore } from './store';
import { eeGetLoopSearchAPI, moveVideoAPI } from './api';

type TPostToDetailsProps = {
	community: CommunityTypeForProps;
	loop: LoopTypeForProps;
	videoDetails: VideoType;
	isEditEnable: boolean;
	setIsEditEnable: (arg: boolean) => void;
	onSuccess: () => void;
};

const PostToDetails = ({
	community,
	loop,
	videoDetails,
	isEditEnable,
	setIsEditEnable,
	onSuccess,
}: TPostToDetailsProps) => {
	const { textBody, textSubtitle } = useCommunityListStyles();
	const { currentCommunityDetails, communityListForSearch } = useBuildCommunitiesStore(
		(state) => ({
			currentCommunityDetails: state.currentCommunityDetails,
			communityListForSearch: state.communityListForSearch,
		}),
	);

	const [selectedItems, setSelectedItems] = useState({
		community: community.id,
		loop: loop.id,
		communityName: community.name,
		loopName: loop.name,
	});
	const [loopListForSearch, setLoopListForSearch] = useState<TLoop[]>([]);
	const [isMoving, setIsMoving] = useState(false);
	const [isFetching, setIsFetching] = useState(false);
	const [openLoopList, setOpenLoopList] = useState(false);

	const moveVideo = () => {
		setIsMoving(true);
		moveVideoAPI({
			videoId: [videoDetails.id],
			loopId: selectedItems?.loop ?? '',
			communityId: selectedItems?.community ?? '',
		})
			.then((data) => {
				if (data.code === 200) {
					setIsEditEnable(false);
					onSuccess();
					const community =
						communityListForSearch.find((c) => c.id === selectedItems.community)
							?.name || '';
					const loop =
						loopListForSearch.find((l) => l.id === selectedItems.loop)?.name || '';

					showNotification(
						'Video has been moved!',
						`Your video has been moved successfully to ${loop} in ${community}`,
					);
				} else {
					showNotification(
						'Video could not be moved!',
						'Action could not be performed, please try again.',
					);
				}
			})
			.finally(() => setIsMoving(false));
	};

	const getLoopListForSearch = (community_id: string) => {
		setIsFetching(true);
		setOpenLoopList(false);
		eeGetLoopSearchAPI(community_id)
			.then((res) => {
				if (res.code === 200) {
					setLoopListForSearch(res.data);
					setSelectedItems((prev) => ({ ...prev, loop: res?.data[0]?.id ?? '' }));
					setOpenLoopList(true);
				} else {
					setLoopListForSearch([]);
				}
			})
			.catch(() => setLoopListForSearch([]))
			.finally(() => setIsFetching(false));
	};

	const handleCommunitySelect = (e: any) => {
		getLoopListForSearch(e.value);
		setSelectedItems({ community: e.value, loop: '', communityName: '', loopName: '' });
	};

	useEffect(() => {
		setLoopListForSearch((currentCommunityDetails?.loops as [] | null) || []);
	}, [currentCommunityDetails]);

	const disabledCheckBtn =
		selectedItems.community === community.id && selectedItems.loop === loop.id;

	return (
		<>
			{/* TITLE SECTION */}
			<div className='d-flex align-items-center justify-content-between mt-3 mb-3'>
				<span className='h5 fw-semibold'>{isEditEnable ? 'Move to' : 'Post to'}</span>
				{isEditEnable ? (
					<span className='d-flex gap-2'>
						<Button
							color='primary'
							icon='Close'
							isLight
							rounded={1}
							onClick={() => {
								setIsEditEnable(false);
								setSelectedItems({
									community: community.id ?? '',
									loop: loop.id ?? '',
									communityName: community.name ?? '',
									loopName: loop.name ?? '',
								});
								setLoopListForSearch([]);
								setOpenLoopList(false);
							}}
						/>
						<Button
							color='primary'
							icon={isMoving ? '' : 'Check'}
							isLight
							rounded={1}
							onClick={moveVideo}
							isDisable={
								!selectedItems?.loop ||
								!selectedItems?.community ||
								isMoving ||
								disabledCheckBtn
							}>
							{isMoving && <Spinner isSmall color='primary' />}
						</Button>
					</span>
				) : (
					<span>
						<span className='mb-0 small text-gray-800 me-2 fw-medium'>
							Will be posted by
							<span className='bg-gray-200 py-1 px-2 border-radius-12 ms-2'>
								@{videoDetails.nickname}
							</span>
						</span>
						{(videoDetails.status === 'pending' ||
							videoDetails.status === 'failed') && (
							<Button color='primary' isLight onClick={() => setIsEditEnable(true)}>
								Move
							</Button>
						)}
					</span>
				)}
			</div>

			{/* NESTED COMMUNITY & LOOP VIEW */}
			{isEditEnable ? (
				<>
					<div>
						<SelectWithSearch
							label=''
							onSelect={handleCommunitySelect}
							name='custom-select'
							searchInputPlaceholder='Search Community'
							value={selectedItems.community}
							list={
								communityListForSearch?.map(({ id, name, ...props }) => ({
									value: id,
									label: name,
									...props,
								})) || []
							}
							isItemLoading={isFetching}
							itemHasArrowIcon
							isSubmenuOpen={openLoopList}
						/>
					</div>
					<DecorativeList curvatureMarginFromTop={0.4}>
						<span className='mb-0 padding-top-12 padding-bottom-12 margin-left-20' />
						<li className='margin-left-20'>
							<SelectWithSearch
								label=''
								onSelect={(e: any) =>
									setSelectedItems((prev) => ({ ...prev, loop: e.value }))
								}
								name='custom-select'
								searchInputPlaceholder='Search Group'
								value={selectedItems.loop}
								list={
									loopListForSearch?.map(({ id, name, ...props }: any) => ({
										value: id,
										label: name,
										...props,
									})) ?? []
								}
								isMenuOpen={openLoopList}
							/>
						</li>
					</DecorativeList>
				</>
			) : (
				<>
					<div className='d-flex justify-content-between'>
						<span className='d-flex gap-2'>
							<Avatar
								rounded='circle'
								size={44}
								className='overflow-hidden'
								src={community.dp || defaultImg('community')}
								onError={(e) => onImageError(e, 'community')}
							/>
							<span>
								<p className={classNames('mb-0 fw-semibold text-black', textBody)}>
									{community.name}
								</p>
								<p className={classNames('mb-0 text-gray-600', textSubtitle)}>
									@{community.handle}
								</p>
							</span>
						</span>
						<span className='d-flex gap-2 align-items-center px-2 py-1 rounded bg-gray-200 width-fit-content height-fit-content flex-shrink-0'>
							<IcEarth width={14} height={14} />
						</span>
					</div>
					<DecorativeList curvatureMarginFromTop={0.4}>
						<p
							className={classNames(
								'mb-0 padding-top-12 padding-bottom-12 margin-left-20',
								textSubtitle,
							)}>
							{community.description}
						</p>
						<li className='margin-left-20'>
							<div
								className='bg-gray-100 border-gray-300 border-radius-12'
								style={{
									padding: 12,
								}}>
								<span className='d-flex justify-content-between align-items-center gap-1 padding-bottom-12'>
									<p
										className={classNames(
											'mb-0 fw-medium text-overflow-clamp-2 wb-break-all',
											textBody,
										)}>
										{loop.name}
									</p>
									<span className='d-flex gap-2 align-items-center px-2 py-1 rounded bg-gray-200 width-fit-content height-fit-content flex-shrink-0'>
										<CommunityIcon />
									</span>
								</span>
								<p className={classNames('mb-0', textSubtitle)}>
									{loop.description}
								</p>
							</div>
						</li>
					</DecorativeList>
				</>
			)}
		</>
	);
};

export default PostToDetails;
