import React, { FC, useEffect, useState } from 'react';
import classNames from 'classnames';
import { useClipboard } from 'use-clipboard-copy';
import Link from 'next/link';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import Icon from '@components/icon/Icon';
import Tooltips from '@components/bootstrap/Tooltips';
import SvgCustomSort from '@components/icon/svg-icons/CustomSort';
import showNotification from '@components/extras/showNotification';
import { TPaginationConfig } from '@type/common/pagination-config-type';
import { defaultImg, onImageError } from '@common/function/onImageError';
import { formatDate } from '@common/function/dateAndTimeFormatter';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { pinUnpinVideoAPI } from '@lib/api/loop';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { hasPermission } from '@common/function/permissionUtils';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import useSortableData from '@hooks/useSortableData';
import TableCellWithAvatar from '@common/partial/TableCellWithAvatar';
import { generateShareUrl } from '@common/function/generateShareUrl';
import PostDeleteModal from './PostDeleteModal';
import { IGroupPost } from './type';
import { DEFAULT_PAGINATION_CONFIG, POSTS_TABLE_COLUMNS } from './helpers';
import { dashboardPagesMenu } from '../../../../menu';
// import PostPinLimitReachedModal from './PostPinLimitReachedModal';

interface IGroupPostsTableProps {
	data: IGroupPost[];
	setPosts: React.Dispatch<React.SetStateAction<IGroupPost[]>>;
	groupId: string;
	pinnedPosts: IGroupPost[];
	setPinnedPosts: React.Dispatch<React.SetStateAction<IGroupPost[]>>;
	paginationConfig: TPaginationConfig;
	setPaginationConfig: (arg: TPaginationConfig) => void;
	decreasePostsCount: () => void;
}

const GroupPostsTable: FC<IGroupPostsTableProps> = ({
	data,
	setPosts,
	groupId,
	pinnedPosts,
	setPinnedPosts,
	paginationConfig,
	setPaginationConfig,
	decreasePostsCount,
}) => {
	const router = useBrandRouter();
	const { track } = useRudderEvents();
	const clipboard = useClipboard();
	const { requestSort, sortConfig } = useSortableData(data);

	const [isModalOpen, setIsModalOpen] = useState(false);
	const [pinModalOpen, setPinModalOpen] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [itemIntoAction, setItemIntoAction] = useState<IGroupPost | null>(null);
	const [hoveredRowId, setHoveredRowId] = useState<string | null>(null);

	const handleOnRemove = (item: any) => {
		setItemIntoAction(item);
		setIsModalOpen(true);
	};

	const handlePinUnpinPost = (item: IGroupPost, index: number) => {
		if (pinnedPosts?.length >= 2 && !item.is_pinned) {
			setItemIntoAction(item);
			setPinModalOpen(true);
		} else {
			const payload = {
				chat_id: groupId,
				conversation_id: item.post_id,
				pin: !item.is_pinned,
			};
			pinUnpinVideoAPI(payload).then(({ code }) => {
				if (code === 200) {
					showNotification(
						'Success!',
						`The group video has been successfully ${
							item.is_pinned ? 'unpinned' : 'pinned'
						}.`,
					);
					const updatedItem = { ...item, is_pinned: !item.is_pinned };
					// Flip is_pinned for post at index and update state
					const updatedPosts = [...data];
					updatedPosts[index] = updatedItem;
					setPosts(updatedPosts);
					setPinnedPosts((prev) =>
						updatedItem.is_pinned
							? [...prev, updatedItem]
							: prev.filter((post) => post.post_id !== updatedItem.post_id),
					);
				}
			});
		}
	};

	const handleRowClick = (e: React.MouseEvent, postId: string) => {
		e.preventDefault();
		const groupPostPath = `${dashboardPagesMenu.manage.subMenu.posts.path}/${postId}?view=list`;

		if (e.ctrlKey || e.metaKey) {
			window.open(router.generatePath(groupPostPath), '_blank');
		} else {
			router.push(groupPostPath);
		}
	};

	useEffect(() => {
		if (sortConfig) {
			setPaginationConfig({
				...paginationConfig,
				sortBy: sortConfig?.key,
				sortDir: sortConfig?.direction,
			});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [sortConfig]);

	return (
		<div className='border border-radius-12'>
			<PostDeleteModal
				isOpen={isModalOpen}
				setIsOpen={setIsModalOpen}
				onSuccess={() => {
					setPosts(data.filter((post) => post.post_id !== itemIntoAction?.post_id));
					decreasePostsCount();
					showNotification('Success!', 'Post deleted successfully.');
					setIsModalOpen(false);
				}}
				groupId={groupId}
				postName={itemIntoAction?.slug ?? ''}
				postId={itemIntoAction?.post_id ?? ''}
			/>

			{/* <PostPinLimitReachedModal
        isOpen={pinModalOpen}
        setIsOpen={setPinModalOpen}
        loopId={loopId}
        postId={itemIntoAction?.post_id ?? ''}
        onSuccess={() => {
          if (itemIntoAction) {
            setPaginationConfig({
              pageNo: 1,
              limit: 10,
              sortBy: null,
              sortDir: null,
              queryString: '',
            });
            setPinModalOpen(false);
          }
        }}
      /> */}

			<GenericModal
				isOpen={pinModalOpen}
				config={modalConfigs.pinPostLimit}
				isLoading={isLoading}
				onClose={() => setPinModalOpen(false)}
				onProceed={() => {
					const payload = {
						chat_id: groupId,
						conversation_id: itemIntoAction?.post_id ?? '',
						pin: true,
						is_pin_limit_error_bypass: true,
					};
					setIsLoading(true);
					pinUnpinVideoAPI(payload)
						.then((res: any) => {
							if (res.code === 200) {
								if (itemIntoAction) {
									setPaginationConfig(DEFAULT_PAGINATION_CONFIG);
									setPinModalOpen(false);
								}
							}
						})
						.finally(() => setIsLoading(false));
				}}
			/>

			<table className='table table-custom'>
				<thead>
					<tr>
						{POSTS_TABLE_COLUMNS.map((column: any, index: number) => (
							<th
								// eslint-disable-next-line react/no-array-index-key
								key={`${column.key}-${index}`}
								onClick={() => {
									if (column.isSort) {
										requestSort(column.key);
									}
								}}
								style={{ ...column.style, minWidth: '8px' }}
								aria-label={column.action ? 'action-col' : `${column.key}-col`}
								className={classNames('bg-gray-200 py-3 px-3 text-gray-800', {
									'cursor-pointer': column.isSort,
									'cursor-default': !column.isSort,
								})}
								scope='col'>
								{column.icon ? (
									<Icon icon={column.icon} size='2x' className='h-20px w-20px' />
								) : (
									column.label
								)}
								{column.isSort && (
									// eslint-disable-next-line react/jsx-no-useless-fragment
									<>
										{sortConfig && sortConfig.key === column.key ? (
											<SvgCustomSort sortDir={sortConfig.direction ?? ''} />
										) : (
											<SvgCustomSort />
										)}
									</>
								)}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{data.map((post: IGroupPost, index: number) => (
						<tr
							key={post.post_id}
							onClick={(e) => handleRowClick(e, post.post_id)}
							onMouseEnter={() => setHoveredRowId(post.post_id)}
							onMouseLeave={() => setHoveredRowId(null)}>
							<td>{index + 1}</td>
							<td className='py-0'>
								<div className='d-flex align-items-center'>
									{/* eslint-disable-next-line @next/next/no-img-element */}
									<img
										src={
											post.thumbnail_url_s
												? getWebpUrlForImage(post.thumbnail_url_s)
												: defaultImg('communityBanner')
										}
										alt='pt'
										className='h-48px w-35px border-radius-8 object-fit-cover flex-shrink-0'
										onError={(e) => onImageError(e, 'communityBanner')}
									/>

									<div className='d-flex flex-column ms-2 flex-grow-1'>
										<Tooltips
											title={post?.description_text || ''}
											placement='top'
											className={classNames('mb-3', {
												'd-none':
													post?.description_text?.length < 20 ||
													!post?.description_text,
											})}>
											<Link
												rel='noreferrer'
												target='_blank'
												className='hover-blue-text fw-normal text-gray-900 text-decoration-none wb-break-all text-overflow-clamp-1'
												href={post.share_url}
												onClick={(e: React.MouseEvent) =>
													e.stopPropagation()
												}>
												{post?.description_text || '--'}
											</Link>
										</Tooltips>
										<small className='text-gray-600'>
											{post?.meta_data?.duration}s
										</small>
									</div>
									{hoveredRowId === post.post_id && (
										<Button
											icon='ContentCopy'
											color='primary'
											isLink
											onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
												e.stopPropagation();
												clipboard.copy(post.post_id);
												showNotification(
													'Video ID copied to clipboard',
													'',
												);
											}}
											style={{ minWidth: '105px' }}>
											Copy ID
										</Button>
									)}
								</div>
							</td>
							<td aria-label={post.owner.nickname}>
								<TableCellWithAvatar
									avatarImage={{
										url: validateAvatar(
											post.owner.is_avatar,
											post.owner.profile_image,
										),
										fallback: 'user',
									}}
									title={post.owner.nickname}
									titlePrefix='@'
									subTitle={formatDate(post.created_at, 'DD MMM, YYYY')}
									redirectTo={generateShareUrl('profile', post.owner.nickname)}
									toolTipText='Open user profile in new tab'
									hasTextTruncate
								/>
							</td>

							<td>{post.no_of_views}</td>
							<td>{post.no_of_comments}</td>
							<td>{post.no_of_sparks}</td>
							<td>{post.no_of_shares}</td>
							<td>{post.no_of_reposts}</td>

							<td
								className='text-end'
								aria-label='action-col'
								onClick={(e) => e.stopPropagation()}>
								<div className='d-inline-flex'>
									<Tooltips
										title={post.is_pinned ? 'Unpin Post' : 'Pin Post'}
										placement='top'
										className='mb-3'>
										<Button
											className='pin-button'
											color={post.is_pinned ? 'info' : 'light'}
											isLink
											icon={post.is_pinned ? 'PushPin1Filled' : 'PushPin1'}
											isDisable={!hasPermission('posts', 'edit')}
											onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
												e.stopPropagation();
												handlePinUnpinPost(post, index);
												if (post.is_pinned) {
													track('PostUnpinned', {
														post_name: post.slug,
														post_id: post.post_id,
													});
												} else {
													track('PostPinned', {
														post_name: post.slug,
														post_id: post.post_id,
													});
												}
											}}
										/>
									</Tooltips>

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
													isLight
													rounded={1}
													icon='Edit'
													tag='a'
													to={router.generatePath(
														`${dashboardPagesMenu.manage.subMenu.posts.path}/${post.post_id}`,
														{ view: 'list' },
													)}
													// to={`../posts/${post.post_id}?view=list`}
												>
													Edit Post
												</Button>
											</DropdownItem>
											<DropdownItem>
												<Button
													isLight
													rounded={1}
													icon='Share'
													onClick={() => {
														clipboard.copy(post.share_url);
														showNotification('Link copied!', '');
														track('PostShared', {
															post_name: post.slug,
															post_id: post.post_id,
														});
													}}>
													Share
												</Button>
											</DropdownItem>
											<DropdownItem>
												<Button
													isLight
													rounded={1}
													icon='ContentCopy'
													onClick={(
														e: React.MouseEvent<HTMLButtonElement>,
													) => {
														e.stopPropagation();
														clipboard.copy(post.post_id);
														showNotification(
															'Video ID copied to clipboard',
															'',
														);
													}}>
													Copy Video ID
												</Button>
											</DropdownItem>
											<DropdownItem isDivider />
											<DropdownItem>
												<Button
													isLight
													rounded={1}
													icon='Delete'
													isDisable={!hasPermission('posts', 'delete')}
													onClick={() => {
														handleOnRemove(post);
														// track('DeletePostClicked', {});
													}}>
													Delete Post
												</Button>
											</DropdownItem>
										</DropdownMenu>
									</Dropdown>
								</div>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};

export default GroupPostsTable;
