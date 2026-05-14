import React, { FC, useEffect, useState } from 'react';
import { useClipboard } from 'use-clipboard-copy';
import classNames from 'classnames';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import Card, { CardLabel, CardTitle } from '@components/bootstrap/Card';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import showNotification from '@components/extras/showNotification';
import Avatar from '@components/Avatar';
import { useManagePostsStore } from '@providers/stores/Manage/posts';
import PostDeleteModal from '@common/partial/Manage/Groups/PostDeleteModal';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import { formatDate } from '@common/function/dateAndTimeFormatter';
import Tooltips from '@components/bootstrap/Tooltips';
import { getPostStateByIdAPI } from '@lib/api/post';
import Skeleton from '@common/partial/AdCreative/Skeleton';
import { hasPermission } from '@common/function/permissionUtils';
import { CommunityGroupInfoCard } from '@common/partial/CommunityGroupInfoCard';
import Icon from '@components/icon/Icon';
import { dashboardPagesMenu } from '../../../../../menu';

interface IPostInfoProps {
	postId: string;
	viewType: string;
}

type TAnalyticsMatrix = { label: string; count: number; isLoading?: boolean };

const PostInfo: FC<IPostInfoProps> = ({ postId, viewType }) => {
	const clipboard = useClipboard();
	const router = useBrandRouter();
	const { post, deletePost } = useManagePostsStore();
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [analyticsMatrix, setAnalyticsMatrix] = useState<TAnalyticsMatrix[] | []>([]);

	const getPostStatistic = async () => {
		try {
			const { data } = await getPostStateByIdAPI(postId);

			setAnalyticsMatrix([
				{ label: 'Views', count: data?.no_of_views ?? 0 },
				{ label: 'Sparks', count: data?.no_of_sparks ?? 0 },
				{ label: 'Comments', count: data?.no_of_comments ?? 0 },
				{ label: 'Share', count: data?.no_of_shares ?? 0 },
				{ label: 'Repost', count: post?.no_of_reposts ?? 0 },
				{ label: 'Clickthroughs', count: data?.no_of_linkouts ?? 0 },
			]);
		} catch (error) {
			setAnalyticsMatrix([
				{ label: 'Views', count: post?.no_of_views ?? 0 },
				{ label: 'Sparks', count: post?.no_of_sparks ?? 0 },
				{ label: 'Comments', count: post?.no_of_comments ?? 0 },
				{ label: 'Share', count: 0 },
				{ label: 'Repost', count: post?.no_of_reposts ?? 0 },
				{ label: 'Clickthroughs', count: 0 },
			]);
		}
	};

	useEffect(() => {
		getPostStatistic();
		setAnalyticsMatrix([
			{ label: 'Views', count: 0, isLoading: true },
			{ label: 'Sparks', count: 0, isLoading: true },
			{ label: 'Comments', count: 0, isLoading: true },
			{ label: 'Share', count: 0, isLoading: true },
			{ label: 'Repost', count: post?.no_of_reposts ?? 0 },
			{ label: 'Clickthroughs', count: 0, isLoading: true },
		]);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<>
			<PostDeleteModal
				isOpen={isModalOpen}
				setIsOpen={setIsModalOpen}
				onSuccess={() => {
					deletePost(postId ?? '');
					showNotification('Success!', 'Post deleted successfully.');
					setIsModalOpen(false);
					router.replace(dashboardPagesMenu.manage.subMenu.posts.path);
				}}
				groupId={post?.loop?.chat_id ?? ''}
				postId={postId ?? ''}
			/>

			<div className='row'>
				<div className='col-12'>
					<Card className='rounded-1 p-4'>
						<div className='d-flex flex-column gap-2'>
							<div className='d-flex align-items-center justify-content-between mb-2'>
								<CardLabel title='About'>
									<CardTitle tag='h5' className='fw-semibold'>
										About
									</CardTitle>
									<small className='text-gray-600'>
										Created on{' '}
										{formatDate(post?.created_at ?? '', 'DD MMM, YYYY')}
									</small>
								</CardLabel>
								<div className='d-flex gap-3 justify-content-end'>
									<Button
										icon='Share'
										color='primary'
										isOutline
										className='hover'
										rounded={1}
										onClick={() => {
											clipboard.copy(post?.share_url);
											showNotification('Link Copied!', '');
										}}
									/>
									<Dropdown>
										<DropdownToggle hasIcon={false}>
											<Button
												icon='MoreHoriz'
												color='dark'
												isLight
												rounded={1}
											/>
										</DropdownToggle>
										<DropdownMenu>
											<DropdownItem>
												<Button
													icon='Delete'
													rounded={1}
													isDisable={!hasPermission('posts', 'delete')}
													onClick={() => setIsModalOpen(true)}>
													Delete Post
												</Button>
											</DropdownItem>
										</DropdownMenu>
									</Dropdown>
								</div>
							</div>

							<div className='mb-2'>
								<small className='text-gray-600 fw-semibold'>
									Video ID: <br />
								</small>

								<span className='text-gray-600'>
									{post?.post_id}{' '}
									<Icon
										icon='ContentCopy'
										onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
											e.stopPropagation();
											clipboard.copy(post?.post_id ?? '');
											showNotification('Video ID copied to clipboard', '');
										}}
									/>
								</span>
							</div>

							<div className='d-flex flex-column gap-2 mb-2'>
								<small className='text-gray-600 fw-semibold'>Posted by</small>
								<div className='d-flex align-items-center'>
									<Avatar
										src={validateAvatar(
											post?.owner?.is_avatar ?? true,
											post?.owner.profile_image ?? '',
										)}
										size={40}
									/>
									<div className='d-flex flex-column ms-2'>
										<Tooltips
											title={post?.owner.nickname}
											placement='top'
											className={classNames('mb-2', {
												'd-none': post && post?.owner.nickname?.length < 20,
											})}>
											<CardTitle className='h6 fw-semibold m-0'>
												@{post?.owner.nickname}
												{post?.owner.is_brand_system_user && (
													<span className='ms-1 fs-10px text-primary fw-light'>
														<Icon
															color='primary'
															className='fs-15px'
															icon='Verified'
														/>
														Brand
													</span>
												)}
											</CardTitle>
										</Tooltips>
										<small className='text-gray-600'>{post?.owner.name}</small>
									</div>
								</div>
							</div>

							<div>
								<p className='text-gray-600 fw-semibold mb-2'>
									<small>Posted in</small>
								</p>
								<CommunityGroupInfoCard
									community={{
										dp: post?.community?.dp ?? '',
										handle: post?.community?.handle ?? '',
										name: post?.community?.name ?? '',
										type: post?.community?.type ?? 5,
									}}
									group={{
										actions: post?.loop?.access_setting ?? [],
										name: post?.loop?.name ?? '',
									}}
									style={{ minHeight: '128px' }}
								/>
							</div>
						</div>
					</Card>
				</div>
				<div className='col-12'>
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
											to={router.generatePath(
												`${dashboardPagesMenu.manage.subMenu.posts.path}/${postId}/advanced-analytics`,
												{ view: viewType },
											)}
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
				</div>
			</div>
		</>
	);
};

export default PostInfo;
