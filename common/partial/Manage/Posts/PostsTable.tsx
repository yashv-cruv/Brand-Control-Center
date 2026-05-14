import React, { FC, useEffect, useState } from 'react';
import classNames from 'classnames';
import { useClipboard } from 'use-clipboard-copy';
import Link from 'next/link';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import Checks from '@components/bootstrap/forms/Checks';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Icon from '@components/icon/Icon';
import Tooltips from '@components/bootstrap/Tooltips';
import { TPost, useManagePostsStore } from '@providers/stores/Manage/posts';
import { formatDate } from '@common/function/dateAndTimeFormatter';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import showNotification from '@components/extras/showNotification';
import SvgCustomSort from '@components/icon/svg-icons/CustomSort';
import PostDeleteModal from '@common/partial/Manage/Groups/PostDeleteModal';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { START_DELAY } from '@lib/constants';
import { hasPermission } from '@common/function/permissionUtils';
import Skeleton from '@common/partial/AdCreative/Skeleton';
import { getPostsStatsAPI } from '@lib/api/post';
import { formatNumberCompact } from '@common/function/numberFormatter';
import TableCellWithAvatar from '@common/partial/TableCellWithAvatar';
import { dashboardPagesMenu } from '../../../../menu';
import { TPagination } from './types';

interface IPostsTableProps {
	data: TPost[] | [];
	paginationConfig: TPagination;
	setPaginationConfig: (arg: TPagination) => void;
}

const roundNumericString = (numericString: string) => {
	const number = parseFloat(numericString);
	if (!number) return '0';
	return Math.round(number).toString();
};

const showCatTopic = (category: string, topic: string, charLimit: number) => {
	const truncate = (str: string, length: number) =>
		str.length > length ? `${str.slice(0, length)}...` : str;

	const truncatedCategory = truncate(category, charLimit);
	const truncatedTopic = truncate(topic, charLimit);

	return `${truncatedCategory}, ${truncatedTopic}`;
};

const monetizationConfig: Record<string, { label: string; icon: string; className: string }> = {
	house_ad: { label: 'House Ad', icon: 'MonetizationOn', className: 'text-success' },
	sponsored: { label: 'Sponsored', icon: 'MonetizationOn', className: 'text-success' },
	organic: { label: 'Organic', icon: 'CustomMonetizationOff', className: 'text-danger' },
};

const MonetizationCell = ({ monetization }: { monetization: string }) => {
	const config = monetizationConfig[monetization];
	if (!config) return null;
	return (
		<div className='d-flex align-items-center gap-1'>
			<Icon icon={config.icon} size='lg' className={config.className} />
			<span className='text-gray-900'>{config.label}</span>
		</div>
	);
};

const PostsTable: FC<IPostsTableProps> = ({
	data: postData,
	paginationConfig,
	setPaginationConfig,
}) => {
	const clipboard = useClipboard();
	const router = useBrandRouter();
	const { deletePost, setSelectedPostIds, selectedPostIds, toggleSelectedPostId } =
		useManagePostsStore();
	const [localPostData, setLocalPostData] = useState(postData);

	const [isModalOpen, setIsModalOpen] = useState(false);
	const [itemIntoAction, setItemIntoAction] = useState<TPost | null>(null);
	const [isStatsFetched, setIsStatsFetched] = useState(false);
	const [hoveredRowId, setHoveredRowId] = useState<string | null>(null);

	const domain = process.env.NEXT_PUBLIC_BRAND_SUBDOMAIN;

	// IDs currently visible in table
	const visiblePostIds = localPostData.map((p) => p.post_id);

	// Selected IDs that still exist in visible rows
	const selectedVisibleIds = selectedPostIds.filter((id) => visiblePostIds.includes(id));

	// All rows selected
	const isAllSelected =
		visiblePostIds.length > 0 && selectedVisibleIds.length === visiblePostIds.length;

	// Check if selection is partial (some selected, but not all)
	const isIndeterminate = selectedVisibleIds.length > 0 && !isAllSelected;

	const columns = [
		{
			key: 'select',
			label: (
				<Checks
					className='cursor-pointer w-16px h-16px border border-gray-400'
					ref={(el) => {
						if (el) el.indeterminate = isIndeterminate;
					}}
					checked={isAllSelected}
					onChange={() => setSelectedPostIds(isAllSelected ? [] : visiblePostIds)}
					onClick={(e) => e.stopPropagation()}
				/>
			),
		},
		{ key: 'post', label: 'Posts', isSort: true, style: { width: '25%' } },
		{ key: 'loop', label: 'Groups', isSort: true, style: { width: '17%' } },
		{ key: 'community', label: 'Communities', isSort: true, style: { width: '16%' } },
		{ key: 'posted_by', label: 'Posted By', isSort: true, style: { width: '11%' } },
		{ key: 'brands', label: 'Brand Destination', isSort: true, style: { width: '11%' } },
		{ key: 'monetization', label: 'Monetization', style: { width: '8%' } },
		{ key: 'no_of_views', icon: 'PlayArrow1', style: { width: '3%' } },
		{ key: 'no_of_comments', icon: 'Comment1', style: { width: '3%' } },
		{ key: 'no_of_sparks', icon: 'Lightbulb1', style: { width: '3%' } },
		{ key: 'no_of_shares', icon: 'Share1', style: { width: '3%' } },
		{ key: 'no_of_reposts', icon: 'Repost', style: { width: '3%' } },
		{ key: 'action', label: '', action: true, style: { width: '5%' } },
	];

	const handleOnRemove = (item: any) => {
		setItemIntoAction(item);
		setIsModalOpen(true);
	};

	const handleRowClick = (e: React.MouseEvent, postId: string) => {
		e.preventDefault();
		const postPath = `${dashboardPagesMenu.manage.subMenu.posts.path}/${postId}?view=list`;
		if (e.ctrlKey || e.metaKey) {
			window.open(router.generatePath(postPath), '_blank');
		} else {
			router.push(postPath);
		}
	};

	const renderStatCell = (isFetched: boolean, value: number) => {
		if (!isFetched) return <Skeleton type='text' />;
		if (value != null) {
			return <span className='text-gray-900'>{formatNumberCompact(value)}</span>;
		}
		return '-';
	};

	useEffect(() => {
		// Initially set localPostData to match postData
		setLocalPostData(postData);

		if (postData.length > 0) {
			const fetchData = async () => {
				try {
					setIsStatsFetched(false);

					const postIds = postData.map((item) => item.post_id);

					const data = await getPostsStatsAPI({ post_ids: postIds });

					const updatedPostData = postData.map((post) => {
						const matchedPost = data.data[post.post_id];
						return {
							...post,
							no_of_views: matchedPost.no_of_views,
							no_of_comments: matchedPost.no_of_comments,
							no_of_sparks: matchedPost.no_of_sparks,
							no_of_shares: matchedPost.no_of_shares,
						};
					});

					// Set enhanced data
					setLocalPostData(updatedPostData);
					setIsStatsFetched(true);
				} catch (error) {
					console.error('Error fetching post stats:', error);
					setIsStatsFetched(true);
				}
			};

			fetchData();
		}
	}, [postData]);

	// Custom sort handler that works with the pagination config
	const customRequestSort = (key: string | null) => {
		if (paginationConfig.sortBy === key) {
			if (paginationConfig.sortDir === 'asc') {
				// Change from ascending to descending
				setPaginationConfig({ ...paginationConfig, sortBy: key, sortDir: 'desc' });
			} else {
				// Reset to no sorting if already descending
				setPaginationConfig({ ...paginationConfig, sortBy: null, sortDir: null });
			}
		} else {
			// New column, start with ascending
			setPaginationConfig({ ...paginationConfig, sortBy: key, sortDir: 'asc' });
		}
	};

	return (
		<div className='border border-radius-12'>
			<PostDeleteModal
				isOpen={isModalOpen}
				setIsOpen={setIsModalOpen}
				onSuccess={() => {
					setPaginationConfig({
						...paginationConfig,
						pageNo: paginationConfig.pageNo,
					});
					deletePost(itemIntoAction?.post_id ?? '');
					showNotification('Success!', 'Video(s) deleted successfully.');
					setIsModalOpen(false);
				}}
				groupId={itemIntoAction?.loop.chat_id ?? ''}
				postId={itemIntoAction?.post_id ?? ''}
			/>

			<table className='table table-custom'>
				<thead>
					<tr>
						{columns.map((column: any, index: number) => (
							<th
								// eslint-disable-next-line react/no-array-index-key
								key={`${column.key}-${index}`}
								onClick={() => {
									if (column.isSort) {
										customRequestSort(column.key);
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
										{paginationConfig.sortBy === column.key ? (
											<SvgCustomSort sortDir={paginationConfig.sortDir} />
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
					{localPostData.map((post: TPost) => (
						<tr
							key={post.post_id}
							onClick={(e) => handleRowClick(e, post.post_id)}
							onMouseEnter={() => setHoveredRowId(post.post_id)}
							onMouseLeave={() => setHoveredRowId(null)}>
							{/* eslint-disable-next-line jsx-a11y/control-has-associated-label */}
							<td
								onClick={(e) => e.stopPropagation()}
								className='padding-left-13 padding-right-13'>
								<Checks
									className='cursor-pointer w-16px h-16px border border-gray-400'
									checked={selectedPostIds.includes(post.post_id)}
									onChange={() => toggleSelectedPostId(post.post_id)}
								/>
							</td>
							<td className='py-0'>
								<div className='d-flex align-items-center gap-2'>
									{/* eslint-disable-next-line @next/next/no-img-element */}
									<img
										src={
											post?.thumbnail_url_s
												? getWebpUrlForImage(post?.thumbnail_url_s)
												: defaultImg('communityBanner')
										}
										alt='pt'
										className='h-48px border-radius-8 flex-shrink-0'
										onError={(e) => onImageError(e, 'communityBanner')}
									/>
									<div className='d-flex flex-column flex-grow-1'>
										<Tooltips
											title={post?.description_text || ''}
											placement='top'
											className={classNames('mb-3', {
												'd-none':
													post?.description_text?.length < 20 ||
													!post?.description_text,
											})}
											startDelay={START_DELAY}>
											<Link
												rel='noreferrer'
												target='_blank'
												className='hover-blue-text fw-normal text-gray-900 text-decoration-none wb-break-all text-overflow-clamp-1'
												href={post.share_url}
												onClick={(e: React.MouseEvent) =>
													e.stopPropagation()
												}>
												{post?.description_text
													? post?.description_text
													: '--'}
											</Link>
										</Tooltips>
										<small className='text-gray-600'>
											{showCatTopic(post?.category, post?.topic, 10)}
										</small>
										<small className='text-gray-600'>
											{roundNumericString(post?.meta_data?.duration ?? 0)}s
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

							<td aria-label={post.loop.name}>
								<TableCellWithAvatar
									title={post.loop.name}
									subTitle={post.loop.description || '--'}
									redirectTo={`https://${post.brand.subdomain}${domain}/group/${post.loop.slug}`}
									toolTipText='Open group in new tab'
									hasTextTruncate
								/>
							</td>

							<td aria-label={post.community.name}>
								<TableCellWithAvatar
									avatarImage={{
										url: getWebpUrlForImage(post.community.dp_s),
										fallback: 'community',
									}}
									title={post.community.name}
									subTitlePrefix='@'
									subTitle={post.community.handle}
									toolTipText='Open community in new tab'
									redirectTo={`https://${post.brand.subdomain}${domain}/community/${post.community.slug}`}
									hasTextTruncate
								/>
							</td>

							<td aria-label={post.owner.nickname}>
								<TableCellWithAvatar
									avatarImage={{
										url: validateAvatar(
											post.owner.is_avatar,
											post.owner.profile_image_s,
										),
										fallback: 'user',
									}}
									titlePrefix='@'
									title={post.owner.nickname}
									subTitle={formatDate(post.created_at, 'DD MMM, YYYY')}
									toolTipText=' Open user profile in new tab'
									redirectTo={`https://${post.brand.subdomain}${domain}/profile/${post.owner.nickname}`}
									hasTextTruncate
								/>
							</td>

							<td aria-label={post.brand.name}>
								<TableCellWithAvatar
									avatarImage={{
										url: validateAvatar(
											typeof post?.brand?.logo !== 'string',
											post?.brand?.logo,
										),
										fallback: 'user',
									}}
									title={post?.brand?.name}
									subTitle={post?.brand?.nickname}
									subTitlePrefix='@'
									redirectTo={`https://${post?.brand?.subdomain}${process.env.NEXT_PUBLIC_BRAND_SUBDOMAIN}/profile/${post?.brand?.nickname}`}
									toolTipText='Open brand profile in new tab'
									hasTextTruncate
								/>
							</td>
							<td>
								{post.monetization && (
									<MonetizationCell monetization={post.monetization} />
								)}
							</td>
							<td>{renderStatCell(isStatsFetched, post.no_of_views)}</td>
							<td>{renderStatCell(isStatsFetched, post.no_of_comments)}</td>
							<td>{renderStatCell(isStatsFetched, post.no_of_sparks)}</td>
							<td>{renderStatCell(isStatsFetched, post.no_of_shares)}</td>
							<td>{formatNumberCompact(post?.no_of_reposts)}</td>
							<td
								aria-label='action-col'
								className='text-end'
								onClick={(e) => e.stopPropagation()}>
								<Dropdown direction='start'>
									<DropdownToggle hasIcon={false}>
										<Button icon='MoreHoriz' color='dark' isLight rounded={1} />
									</DropdownToggle>
									<DropdownMenu>
										<DropdownItem>
											<Button
												isLight
												rounded={1}
												icon='Edit'
												isDisable={!hasPermission('posts', 'edit')}
												tag='a'
												to={router.generatePath(
													`${dashboardPagesMenu.manage.subMenu.posts.path}/${post.post_id}`,
													{ view: 'list' },
												)}>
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
												onClick={() => handleOnRemove(post)}>
												Delete Post
											</Button>
										</DropdownItem>
									</DropdownMenu>
								</Dropdown>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};

export default PostsTable;
