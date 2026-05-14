// eslint-disable-next-line eslint-comments/disable-enable-pair
/* eslint-disable @next/next/no-img-element */
import React, { FC, useState } from 'react';
import classNames from 'classnames';
import Link from 'next/link';
import { generatePath } from '@hooks/useBrandRouter';
import SvgCustomSort from '@components/icon/svg-icons/CustomSort';
import Avatar from '@components/Avatar';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Icon from '@components/icon/Icon';
import { AudioPlayer } from '@components/AudioPlayer';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import Button from '@components/bootstrap/Button';
import CommentVideoModal from '@common/partial/Manage/Comments/CommentVideoModal';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { CommentData, TPagination } from '@common/partial/Manage/Comments/type';
import { hasPermission } from '@common/function/permissionUtils';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { deleteCommentAPI } from '@lib/api/comment';
import showNotification from '@components/extras/showNotification';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import TableCellWithAvatar from '@common/partial/TableCellWithAvatar';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import ExpandableText from '@common/partial/ExpandableText';
import { generateShareUrl } from '@common/function/generateShareUrl';
import { dashboardPagesMenu } from '../../../../menu';

interface ICommentsTableProps {
	paginationConfig: TPagination;
	setPaginationConfig: (config: TPagination) => void;
	commentData: CommentData[];
	setCommentData: any;
}

const CommentsTable: FC<ICommentsTableProps> = ({
	commentData,
	setCommentData,
	paginationConfig,
	setPaginationConfig,
}) => {
	const { track } = useRudderEvents();
	const [deleteModal, setDeleteModal] = useState<boolean>(false);
	const [videoModal, setVideoModal] = useState<boolean>(false);
	const [playingId, setPlayingId] = useState<string | null>(null);
	const [selectedComment, setSelectedComment] = useState<CommentData | null>(null);

	const handlePlay = (id: string) => {
		setPlayingId((prevId) => (prevId === id ? null : id));
	};

	const columns = [
		{ key: 'comments', label: 'Comments', isSort: true, style: { width: '35%' } },
		{ key: 'Posted In', label: 'Posted In', isSort: true, style: { width: '15%' } },
		{ key: 'Loops', label: 'Groups', isSort: true, style: { width: '15%' } },
		{ key: 'Communities', label: 'Communities', isSort: true, style: { width: '15%' } },
		{
			key: 'brands',
			label: 'Brand Destination',
			isSort: true,
			style: { width: '15%' },
		},
		{ key: 'action', label: '', action: true, style: { width: '5%' } },
	];

	// eslint-disable-next-line react/no-unstable-nested-components
	const CommentType = ({ comment }: { comment: CommentData }) => {
		if (comment.comment.type === 3) {
			return <ExpandableText text={comment.comment.comment_text} />;
		}

		if (comment.comment.type === 2) {
			return (
				<AudioPlayer
					comment={comment}
					key={comment.comment.id}
					url={comment.comment.url}
					audioId={comment.comment.id}
					onPlay={handlePlay}
					isPlaying={playingId === comment.comment.id}
				/>
			);
		}

		if (comment.comment.type === 1) {
			return (
				// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
				<div
					className='position-relative align-items-center border-radius-4 d-flex justify-content-center h-40px w-40px'
					onClick={() => {
						setVideoModal(true);
						setPlayingId(null);
						setSelectedComment(comment);
					}}>
					<img
						src={comment.comment.thumbnail ?? ''}
						alt='thumbnail'
						className='border-radius-4 h-40px w-40px'
					/>
					<Icon
						icon='PlayCircleOutline'
						color='light'
						className='position-absolute h-20px w-20px'
					/>
				</div>
			);
		}
		return null;
	};

	function formatDate(timestamp: any) {
		const date = new Date(timestamp);

		const options: any = {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
		};

		return date.toLocaleDateString('en-GB', options);
	}

	const headerToSortKeyMap: Record<string, string | null> = {
		'Brand Destination': 'brands',
		Comments: 'comments',
		'Posted In': 'posted_in',
		Loops: 'loops',
		Communities: 'communities',
		'': null,
	};

	const handleSortClick = (header: string) => {
		let newSortBy = headerToSortKeyMap[header];
		let newSortDir: 'asc' | 'desc' | null;

		switch (paginationConfig.sortDir) {
			case null:
				newSortDir = 'asc';
				break;
			case 'asc':
				newSortDir = 'desc';
				break;
			case 'desc':
				newSortBy = null;
				newSortDir = null;
				break;
			default:
				newSortDir = null;
				break;
		}

		// Todo: Resolve this error once change sortBy type to string
		// @ts-ignore
		setPaginationConfig({ sortBy: newSortBy, sortDir: newSortDir });
	};

	const [isLoading, setIsLoading] = useState(false);
	const handleDelete = (id: any) => {
		const payload = {
			comment_id: id,
		};
		setIsLoading(true);
		deleteCommentAPI(payload)
			.then((res) => {
				if (res) {
					setDeleteModal(false);
					setCommentData((prev: CommentData[]) => ({
						...prev,
						comments: commentData?.filter(
							// eslint-disable-next-line react/prop-types
							(comment) => comment?.comment?.id !== selectedComment?.comment.id,
						),
					}));

					showNotification(
						'Comment deleted',
						`You deleted the comment of ${
							selectedComment?.comment_owner.name ||
							selectedComment?.comment_owner.nickname
						}.`,
					);
					track('CommentDeleted', {
						Comment_id: selectedComment?.comment.id,
					});
				}
			})
			.catch((err) => {
				console.log('err', err);
			})
			.finally(() => {
				setIsLoading(false);
			});
	};

	const validateCommentOwnerAvatar = (rowData: CommentData) => {
		if (rowData?.comment_owner?.is_avatar) {
			return validateAvatar(
				rowData.comment_owner.is_avatar,
				rowData.comment_owner.profile_image,
			);
		}
		return (
			getWebpUrlForImage(
				rowData?.comment_owner?.profile_image_s || rowData?.comment_owner?.profile_image,
			) ?? defaultImg('user')
		);
	};

	return (
		<div className='border border-radius-12'>
			<GenericModal
				isOpen={deleteModal}
				config={modalConfigs.deleteComment}
				items={{
					id: selectedComment?.comment.id,
				}}
				isLoading={isLoading}
				onClose={() => setDeleteModal(false)}
				onProceed={(id: any) => handleDelete(id)}
			/>
			<CommentVideoModal
				isOpen={videoModal}
				setIsOpen={setVideoModal}
				selectedComment={selectedComment}
			/>
			<table className='table table-custom'>
				<thead>
					<tr>
						{columns.map((column) => (
							<th
								key={column.key}
								style={{ ...column.style, minWidth: '8px' }}
								aria-label={column.action ? 'action-col' : `${column.key}-col`}
								className={classNames('bg-gray-200 py-3 px-3 text-gray-800', {
									'cursor-pointer': column.isSort,
								})}
								scope='col'
								onClick={() => {
									handleSortClick(column.label);
								}}>
								<div className='d-flex gap-1 align-items-center'>
									{column.label}
									{column.label !== '' &&
										(paginationConfig?.sortBy ===
										headerToSortKeyMap[column.label] ? (
											<SvgCustomSort
												sortDir={paginationConfig.sortDir ?? ''}
											/>
										) : (
											<SvgCustomSort />
										))}
								</div>
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{commentData &&
						commentData.map((item, index) => (
							// eslint-disable-next-line react/no-array-index-key
							<tr key={index} className='cursor-pointer'>
								<td>
									<div className='d-flex gap-2'>
										<Avatar
											src={validateCommentOwnerAvatar(item)}
											size={40}
											placeholder={defaultImg('user')}
											onError={(e) => onImageError(e, 'user')}
										/>
										<div className='d-flex flex-column gap-2'>
											<div>
												<span className='text-gray-900 fw-semibold'>
													{item.comment_owner.name
														? item.comment_owner.name
														: item.comment_owner.nickname}
												</span>{' '}
												<small className='text-gray-600 fw-medium'>
													{formatDate(item.comment.created_at)}
												</small>
											</div>

											{CommentType({ comment: item })}

											<div>
												<Icon
													icon='Lightbulb1'
													className='text-gray-600'
													size='lg'
												/>{' '}
												<span className='text-gray-600 fw-normal'>
													{item.comment.no_of_sparks} Sparks
												</span>
											</div>
										</div>
									</div>
								</td>
								<td>
									<div className='d-flex align-items-center gap-3'>
										{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
										<Link
											href={generatePath(
												`${dashboardPagesMenu.manage.subMenu.posts.path}/${item.conversation_video.id}`,
											)}>
											<img
												src={getWebpUrlForImage(
													item.conversation_video.thumbnail_url_s,
												)}
												alt='thumbnail'
												className='border-radius-4 object-fit-cover'
												style={{
													height: '72px',
													objectPosition: 'top',
												}}
											/>
										</Link>
										<div className='d-flex flex-column'>
											<span className='fw-normal text-gray-900 text-overflow-clamp-1'>
												{item.conversation_video.description_text}
											</span>
											<small className='text-gray-600 fw-normal'>
												{formatDate(item.conversation_video.created_at)}
											</small>{' '}
										</div>
									</div>
								</td>
								<td>
									<div className='d-flex flex-column'>
										<span className='fw-normal text-gray-900'>
											{item.group.name}
										</span>
										<small className='text-gray-600 fw-normal text-overflow-clamp-1'>
											{item.group.description}
										</small>
									</div>
								</td>
								<td aria-label={item.community.name}>
									<TableCellWithAvatar
										avatarImage={{
											url: item.community.dp_s ?? '',
											fallback: 'community',
										}}
										title={item.community.name}
										subTitlePrefix='@'
										subTitle={item.community.handle}
									/>
								</td>
								<td aria-label='brand-destination'>
									<TableCellWithAvatar
										avatarImage={{
											url: validateAvatar(
												typeof item?.brand?.logo !== 'string',
												item?.brand?.logo,
											),
											fallback: 'user',
										}}
										title={item?.brand?.name}
										subTitle={item?.brand?.nickname}
										subTitlePrefix='@'
										redirectTo={generateShareUrl(
											'profile',
											item?.brand?.nickname,
										)}
										toolTipText='Open brand profile in new tab'
										hasTextTruncate
									/>
								</td>
								<td aria-label='action-col' onClick={(e) => e.stopPropagation()}>
									<Dropdown>
										<DropdownToggle hasIcon={false}>
											<Button
												icon='MoreHoriz'
												color='dark'
												isLight
												rounded={1}
											/>
										</DropdownToggle>
										<DropdownMenu size='md' isAlignmentEnd>
											<DropdownItem>
												<Button
													isLight
													icon='Delete'
													isDisable={!hasPermission('comments', 'delete')}
													onClick={() => {
														setDeleteModal(true);
														setSelectedComment(item);
														// track('DeleteCommentClicked', {});
													}}>
													Delete Comment
												</Button>
											</DropdownItem>
										</DropdownMenu>
									</Dropdown>
								</td>{' '}
							</tr>
						))}
				</tbody>
			</table>
		</div>
	);
};

export default CommentsTable;
