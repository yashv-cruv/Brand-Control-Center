import React, { FC, useEffect, useState } from 'react';
import { createUseStyles } from 'react-jss';
import { useClipboard } from 'use-clipboard-copy';
import Card, { CardBody, CardHeader, CardLabel, CardTitle } from '@components/bootstrap/Card';
import Skeleton from '@common/partial/AdCreative/Skeleton';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { defaultImg, onImageError } from '@common/function/onImageError';
import { IcEarth } from '@assets/icons/ic-earth';
import Avatar from '@components/Avatar';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import classNames from 'classnames';
import {
	eeGetCommunitySearchAPI,
	eeGetLoopSearchAPI,
	moveVideoAPI,
} from '@common/partial/OnboardSteps/BuildCommunities/api';
import showNotification from '@components/extras/showNotification';
import { logErrorToSentry } from '@common/function/logToSentry';
import Spinner from '@components/bootstrap/Spinner';
import { DecorativeList } from '@common/partial/OnboardSteps/BuildCommunities/DecorativeList';
import { TCommunity, TLoop } from '@type/common/generated-videos-type';
import SelectWithSearch from '@components/forms/SelectWithSearch';
import { formatDate } from '@common/function/dateAndTimeFormatter';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import { hasPermission } from '@common/function/permissionUtils';
import PostDeleteModal from '@common/partial/Manage/Groups/PostDeleteModal';
import { getPostStateByIdAPI } from '@lib/api/post';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import UpdateCommunityDrawer from './UpdateCommunityDrawer';
import UpdateGroupDrawer from './UpdateGroupDrawer';
import { useModal } from '../../../../context/modalHandlerContext';
import { useCuratePostStore } from '../Context';
import { genericTrackingEvent } from './helpers';

const useStyles = createUseStyles({
	boxContainer: {
		position: 'relative',
		'&::before': {
			content: '""',
			position: 'absolute',
			top: 40,
			left: 20,
			width: '1px',
			height: '30px',
			backgroundColor: '#DEE2E6',
		},
		'&::after': {
			position: 'absolute',
			content: '""',
			bottom: 34,
			left: 20,
			width: '32px',
			height: '30px',
			background: 'transparent',
			borderLeft: '1px solid #DEE2E6',
			borderBottom: '1px solid #DEE2E6',
			borderBottomLeftRadius: '12px',
		},
	},
});

const LoopPrivacyInfo = ({
	actionId,
	accessTypeId,
}: {
	actionId: number;
	accessTypeId: number;
}) => {
	let icon;
	let text;

	if (actionId === 3 && accessTypeId === 5) {
		icon = (
			<IcEarth
				style={{
					height: '16px',
				}}
			/>
		);
		text = 'Everyone';
	} else if (actionId === 4 && accessTypeId === 7) {
		icon = <Icon icon='Groups' size='lg' className='text-gray-600' />;
		text = 'Visible to community members only';
	} else {
		icon = <Icon icon='Moderators' size='lg' className='text-gray-600' />;
		text = 'Visible to Group Members only';
	}

	return (
		<div className='d-flex align-items-center gap-1'>
			{icon}
			<small className='text-gray-600 fs-10px'>{text}</small>
		</div>
	);
};

type TAnalyticsMatrix = { label: string; count: number; isLoading?: boolean };

interface IAboutProps {
	postId: string;
}

const About: FC<IAboutProps> = ({ postId }) => {
	const classes = useStyles();
	const clipboard = useClipboard();
	const { track } = useRudderEvents();
	const { openModal } = useModal();
	const { postDetails, setPostDetails, postPaginationConfig, setPostPaginationConfig } =
		useCuratePostStore();
	const [move, setMove] = useState(false);

	const [selectedItems, setSelectedItems] = useState({
		community: postDetails?.community.id,
		loop: postDetails?.loop.id,
		communityName: postDetails?.community.name,
		loopName: postDetails?.loop.name,
	});
	const [communityListForSearch, setCommunityListForSearch] = useState<TCommunity[]>([]);
	const [loopList, setLoopList] = useState<TLoop[]>([]);
	const [isMoving, setIsMoving] = useState(false);
	const [isFetching, setIsFetching] = useState(false);
	const [openLoopList, setOpenLoopList] = useState(false);
	const [isModalOpen, setIsModalOpen] = useState(false);

	const [analyticsMatrix, setAnalyticsMatrix] = useState<TAnalyticsMatrix[] | []>([]);

	const getPostStatistic = async () => {
		try {
			const { data } = await getPostStateByIdAPI(postId);

			setAnalyticsMatrix([
				{ label: 'Views', count: data?.no_of_views ?? 0 },
				{ label: 'Sparks', count: postDetails?.no_of_sparks ?? 0 },
				{ label: 'Comments', count: postDetails?.no_of_comments ?? 0 },
				{ label: 'Share', count: data?.no_of_share ?? 0 },
				{ label: 'Repost', count: postDetails?.no_of_reposts ?? 0 },
				{ label: 'Clickthroughs', count: data?.no_of_linkouts ?? 0 },
			]);
		} catch (error) {
			setAnalyticsMatrix([
				{ label: 'Views', count: postDetails?.no_of_views ?? 0 },
				{ label: 'Sparks', count: postDetails?.no_of_sparks ?? 0 },
				{ label: 'Comments', count: postDetails?.no_of_comments ?? 0 },
				{ label: 'Share', count: 0 },
				{ label: 'Repost', count: postDetails?.no_of_reposts ?? 0 },
				{ label: 'Clickthroughs', count: 0 },
			]);
		}
	};

	useEffect(() => {
		getPostStatistic();
		setAnalyticsMatrix([
			{ label: 'Views', count: 0, isLoading: true },
			{ label: 'Sparks', count: postDetails?.no_of_sparks ?? 0 },
			{ label: 'Comments', count: postDetails?.no_of_comments ?? 0 },
			{ label: 'Share', count: 0, isLoading: true },
			{ label: 'Repost', count: postDetails?.no_of_reposts ?? 0 },
			{ label: 'Clickthroughs', count: 0, isLoading: true },
		]);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const getCommunityListForSearch = () => {
		eeGetCommunitySearchAPI()
			.then((res) => {
				if (res.code === 200) {
					setCommunityListForSearch(res.data);
				} else {
					logErrorToSentry(`Unexpected response code: ${res.code}`, res?.data);
				}
			})
			.catch(() => setCommunityListForSearch([]));
	};

	const moveVideo = () => {
		setIsMoving(true);
		moveVideoAPI({
			videoId: postDetails?.post_id ? [postDetails.post_id] : [],
			loopId: selectedItems?.loop ?? '',
			communityId: selectedItems?.community ?? '',
		})
			.then((data) => {
				if (data.code === 200) {
					track(
						'VideoMoved',
						genericTrackingEvent({
							postId: postDetails?.id ?? '',
							statusFilter: postPaginationConfig?.status_filter ?? '',
							sourceType: postDetails?.source ?? '',
							moved_to: selectedItems?.loop ?? '',
						}),
					);

					setMove(false);
					const selectedCommunity = communityListForSearch.find(
						(c) => c.id === selectedItems.community,
					);
					const selectedLoop = loopList.find((l) => l.id === selectedItems.loop);

					// Update post details with new community and loop
					if (postDetails && selectedCommunity && selectedLoop) {
						setPostDetails({
							...postDetails,
							community: {
								...selectedCommunity,
								name: selectedCommunity.name,
								handle: selectedCommunity.handle,
								profile_image: selectedCommunity.profile_image,
								banner_image: '',
								action_id: null,
								access_type_id: null,
								reviewer_email: null,
								destination_brand: {
									brand_id: 0,
									name: '',
									subdomain: '',
									logo: '',
								},
							},
							loop: {
								...selectedLoop,
								name: selectedLoop.name,
								action_id: null,
								access_type_id: null,
								reviewer_email: null,
							},
						});
					}

					showNotification(
						'Video has been moved!',
						`Your video has been moved successfully to ${selectedLoop?.name} in ${selectedCommunity?.name}`,
					);
				} else {
					track(
						'MoveVideoFailed',
						genericTrackingEvent({
							postId: postDetails?.id ?? '',
							statusFilter: postPaginationConfig?.status_filter ?? '',
							sourceType: postDetails?.source ?? '',
							moved_to: selectedItems?.loop ?? '',
						}),
					);
					showNotification(
						'Video could not be moved!',
						'Action could not be performed, please try again.',
					);
				}
			})
			.catch((error) => {
				track(
					'MoveVideoFailed',
					genericTrackingEvent({
						postId: postDetails?.id ?? '',
						statusFilter: postPaginationConfig?.status_filter ?? '',
						sourceType: postDetails?.source ?? '',
						moved_to: selectedItems?.loop ?? '',
					}),
				);

				console.log('Failed to move video', error);
			})
			.finally(() => setIsMoving(false));
	};

	const getCommunityLoopList = (community_id: string, key?: 'selection') => {
		setIsFetching(true);
		setOpenLoopList(false);
		eeGetLoopSearchAPI(community_id)
			.then((res) => {
				if (res?.code === 200) {
					setLoopList(res?.data ?? []);
					setSelectedItems((prev) => ({
						...prev,
						loop: key ? res?.data[0]?.id : (postDetails?.loop?.id ?? ''),
					}));
					setOpenLoopList(key === 'selection');
				} else {
					setLoopList([]);
				}
			})
			.finally(() => setIsFetching(false));
	};

	const handleCommunitySelect = (e: any) => {
		setLoopList([]);
		getCommunityLoopList(e.value, 'selection');
		setSelectedItems({ community: e.value, loop: '', communityName: '', loopName: '' });
	};

	const handleMoveClick = () => {
		setMove(true);
		getCommunityListForSearch();
		if (postDetails?.community.id) {
			getCommunityLoopList(postDetails.community.id);
		}
	};

	const moveIntoSameCommunityGroup = postDetails?.loop.id === selectedItems?.loop;

	return (
		<>
			<PostDeleteModal
				isOpen={isModalOpen}
				setIsOpen={setIsModalOpen}
				onSuccess={() => {
					showNotification('Success!', 'Post deleted successfully.');
					setIsModalOpen(false);
					if (postDetails?.status === 'approved') {
						// @ts-ignore
						setPostPaginationConfig((prev: any) => ({
							...prev,
							next_page: true,
							prev_page: false,
						}));
					}
				}}
				groupId={postDetails?.loop?.id ?? ''}
				postId={postId ?? ''}
			/>
			<Card className='rounded-2'>
				<CardHeader className='pb-0'>
					<CardLabel title='About'>
						<CardTitle tag='h5' className='fw-semibold'>
							About
						</CardTitle>
						{postDetails?.status === 'approved' && (
							<small className='text-gray-600'>
								Created on{' '}
								{formatDate(postDetails?.created_at ?? '', 'DD MMM, YYYY')}
							</small>
						)}
					</CardLabel>
					{postDetails?.status === 'approved' && (
						<div className='d-flex gap-3 justify-content-end'>
							<Button
								icon='Share'
								color='primary'
								isOutline
								className='hover'
								rounded={1}
								onClick={() => {
									clipboard.copy(postDetails?.share_url);
									showNotification('Link Copied!', '');
								}}
							/>
							<Dropdown>
								<DropdownToggle hasIcon={false}>
									<Button icon='MoreHoriz' color='dark' isLight rounded={1} />
								</DropdownToggle>
								<DropdownMenu>
									<DropdownItem>
										<Button
											icon='Delete'
											rounded={1}
											isDisable={!hasPermission('posts', 'delete')}
											onClick={() => {
												setIsModalOpen(true);
											}}>
											Delete Post
										</Button>
									</DropdownItem>
								</DropdownMenu>
							</Dropdown>
						</div>
					)}
				</CardHeader>
				<CardBody>
					<UpdateCommunityDrawer
						communityId={postDetails?.community.id ?? ''}
						onUpdateSuccess={({ name, handle }) => {
							if (postDetails) {
								setPostDetails({
									...postDetails,
									community: {
										...postDetails.community,
										name,
										handle,
									},
								});
							}
						}}
					/>
					<UpdateGroupDrawer
						groupId={postDetails?.loop.id ?? ''}
						// currentCommunityId={postDetails?.community.id ?? ''}
					/>
					<p className='text-gray-800 small mb-4'>
						Imported by{' '}
						<span className='bg-gray-200 px-2 py-1 text-gray-800 fw-medium border-radius-12 ms-2'>
							{postDetails?.source === 'Uploads'
								? 'Direct Import'
								: postDetails?.source}
						</span>
					</p>

					<div className='mb-4'>
						<small className='text-gray-800 small mb-4'>
							Video ID: <br />
						</small>

						<span className='text-gray-600'>
							{postDetails?.post_id}{' '}
							<Icon
								icon='ContentCopy'
								onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
									e.stopPropagation();
									clipboard.copy(postDetails?.post_id ?? '');
									showNotification('Video ID copied to clipboard', '');
								}}
							/>
						</span>
					</div>

					{postDetails?.status !== 'approved' ? (
						<p className='text-gray-800 small'>Will be posted by</p>
					) : (
						<p className='text-gray-600 fw-semibold small'>Posted by</p>
					)}
					<div className='d-flex gap-3'>
						<Avatar
							src={
								getWebpUrlForImage(postDetails?.source_brand.logo) ||
								defaultImg('community')
							}
							size={40}
							placeholder={defaultImg('community')}
							onError={(e) => onImageError(e, 'user')}
							// className='z-1'
						/>
						<div>
							<div className='mb-1'>
								<span className='text-gray-800 fs-16px fw-medium'>
									@
									{postDetails?.destination_brand?.nickname ||
										postDetails?.source_brand?.nickname}{' '}
								</span>
								<Icon icon='verified' color='primary' size='md' />
							</div>
							<p className='mb-0 small text-gray-600'>
								{postDetails?.destination_brand.name ||
									postDetails?.source_brand.name}
							</p>
						</div>
					</div>
					<div className='align-items-center d-flex justify-content-between my-3'>
						{postDetails?.status !== 'approved' ? (
							<p className='text-gray-800 small mb-0'>Will be posted in</p>
						) : (
							<p className='text-gray-600 fw-semibold small'>Posted in</p>
						)}
						{!move && postDetails?.status !== 'approved' && (
							<Button color='info' isLight onClick={handleMoveClick}>
								Move
							</Button>
						)}
						{move && (
							<div className='d-flex align-items-center gap-3'>
								<Button
									color='danger'
									icon='Close'
									isLight
									rounded={1}
									onClick={() => {
										setMove(false);
										setSelectedItems({
											community: postDetails?.community.id ?? '',
											loop: postDetails?.loop.id ?? '',
											communityName: postDetails?.community.name ?? '',
											loopName: postDetails?.loop.name ?? '',
										});
										setOpenLoopList(false);
									}}
								/>
								<Button
									color='info'
									icon={isMoving ? '' : 'Check'}
									isLight
									rounded={1}
									onClick={moveVideo}
									isDisable={
										!selectedItems?.loop ||
										!selectedItems?.community ||
										isMoving ||
										moveIntoSameCommunityGroup
									}>
									{isMoving && <Spinner isSmall color='info' />}
								</Button>
							</div>
						)}
					</div>
					{!move && (
						<div className={classNames(classes.boxContainer)}>
							<div className='d-flex align-items-center justify-content-between gap-2'>
								<div className='d-flex gap-3 overflow-hidden w-100'>
									<Avatar
										src={
											getWebpUrlForImage(
												postDetails?.community.profile_image,
											) || defaultImg('community')
										}
										size={40}
										placeholder={defaultImg('community')}
										onError={(e) => onImageError(e, 'user')}
										// className='z-1'
									/>
									<div className='w-100 d-grid'>
										<div className='mb-1 text-truncate'>
											<span className='text-gray-000 fs-14px fw-medium'>
												@{postDetails?.community.handle}{' '}
											</span>

											{postDetails?.community.is_new && (
												<Icon
													icon='AutoFixHigh'
													className='text-gray-600'
													size='lg'
													color='info'
												/>
											)}
											{/* TODO CHECK AND UPDATE WITH TYPE */}
											{postDetails?.community.action_id === '2' && (
												<Icon
													icon='Lock'
													className='text-gray-600'
													size='lg'
												/>
											)}
										</div>
										<p className='mb-0 small text-gray-600'>
											{postDetails?.community.name}
										</p>
									</div>
								</div>
								{postDetails?.status !== 'approved' && (
									<Button
										icon='Edit'
										color='brand-two'
										className='flex-shrink-0'
										isLight
										onClick={() => openModal('update-community')}
									/>
								)}
							</div>
							<div
								className='border bg-gray-100 border-radius-12 p-3 mt-4'
								style={{ marginLeft: 50 }}>
								<div className='d-flex align-items-center justify-content-between w-100 gap-2'>
									<div className='text-truncate'>
										<div className='text-truncate'>
											<span className='text-gray-000 fs-14px fw-medium'>
												{postDetails?.loop.name}
											</span>
											{postDetails?.community.is_new && (
												<Icon
													icon='AutoFixHigh'
													className='text-gray-600'
													size='lg'
													color='info'
												/>
											)}
										</div>

										<LoopPrivacyInfo
											actionId={Number(postDetails?.loop.action_id) || 0}
											accessTypeId={
												Number(postDetails?.loop.access_type_id) || 0
											}
										/>
									</div>
									{postDetails?.status !== 'approved' && (
										<Button
											icon='Edit'
											color='brand-two'
											className='flex-shrink-0'
											isLight
											onClick={() => openModal('update-group')}
										/>
									)}
								</div>
							</div>
						</div>
					)}

					{move && (
						<>
							<div>
								<SelectWithSearch
									label=''
									onSelect={handleCommunitySelect}
									name='custom-select'
									searchInputPlaceholder='Search Community'
									value={selectedItems.community || ''}
									list={
										communityListForSearch?.map(
											({ id, name, ...props }: any) => ({
												value: id,
												label: name,
												...props,
											}),
										) || []
									}
									isItemLoading={isFetching}
									itemHasArrowIcon
									isSubmenuOpen={openLoopList}
								/>
							</div>
							<DecorativeList curvatureMarginFromTop={0.4}>
								<span
									className='mb-0'
									style={{
										paddingTop: 12,
										paddingBottom: 12,
										marginLeft: 20,
									}}
								/>
								<li
									style={{
										marginLeft: 20,
									}}>
									<SelectWithSearch
										label=''
										onSelect={(e: any) =>
											setSelectedItems((prev) => ({ ...prev, loop: e.value }))
										}
										name='custom-select'
										searchInputPlaceholder='Search Group'
										value={selectedItems.loop || ''}
										list={
											loopList?.map(
												({ id, name, actions, ...props }: TLoop) => ({
													value: id,
													label: name,
													...props,
												}),
											) ?? []
										}
										isMenuOpen={openLoopList}
									/>
								</li>
							</DecorativeList>
						</>
					)}
				</CardBody>
			</Card>
			<div className='col-12'>
				{postDetails?.status === 'approved' ? (
					<Card shadow='md' className='rounded-1 d-flex flex-wrap p-4'>
						<div className='row'>
							<div className='col-12 mb-3'>
								<div className='row align-items-center justify-content-between'>
									<span className='col-auto fw-semibold fs-5'>Analytics</span>
									<div className='col text-end'>
										<Button
											isOutline
											className='border-radius-12 hover'
											color='primary'
											tag='a'
											// to={`/manage/posts/${postId}/advanced-analytics?view=${viewType}`}
											icon='CustomAnalytics'
										/>
									</div>
								</div>
							</div>

							{analyticsMatrix?.map((item) => (
								<div className='col-4'>
									<p className='fw-medium mb-0 fs-5'>
										{item?.isLoading ? (
											<Skeleton type='text' styles={{ maxWidth: '30px' }} />
										) : (
											item.count
										)}
									</p>
									<p className='fw-medium text-gray-600 small'>{item.label}</p>
								</div>
							))}
						</div>
					</Card>
				) : (
					<Card shadow='md' className='rounded-1 d-flex flex-wrap p-4'>
						<div className='row'>
							<div className='col-12 mb-3'>
								<div className='row align-items-center justify-content-between'>
									<span className='col-auto fw-semibold fs-5'>Analytics</span>
								</div>
							</div>
							<div className='col-12'>
								<div className='text-center px-3 py-3'>
									<div className='align-items-center bg-primary-subtle d-flex h-40px justify-content-center m-auto rounded-5 w-40px'>
										<Icon
											icon='Insights'
											size='lg'
											color='primary'
											className='fs-19px'
										/>
									</div>
									<p className='small mb-0 text-gray-800 fw-medium mt-4'>
										Analytics will be available once
										<br /> video is posted.
									</p>
								</div>
							</div>
						</div>
					</Card>
				)}
			</div>
		</>
	);
};

export default About;
