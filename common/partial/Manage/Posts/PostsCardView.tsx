import { useCallback, useRef, useState } from 'react';
import dayjs from 'dayjs';
import classNames from 'classnames';
import Spinner from '@components/bootstrap/Spinner';
import { TPost, useManagePostsStore } from '@providers/stores/Manage/posts';
import PostDeleteModal from '@common/partial/Manage/Groups/PostDeleteModal';
import showNotification from '@components/extras/showNotification';
import Checks from '@components/bootstrap/forms/Checks';
import { ManagePostOverlay, PostTileWrapper } from '@common/partial/PostTile';
import { generatePath } from '@hooks/useBrandRouter';
import { TPagination } from './types';
import { dashboardPagesMenu } from '../../../../menu';

interface IPostCardViewProps {
	data: TPost[] | [];
	hasMore: boolean;
	isLoading: boolean;
	paginationConfig: TPagination;
	setPaginationConfig: (config: TPagination) => void;
	deletePost: (id: string) => void;
}

const PostsCardView = ({
	data,
	hasMore,
	isLoading,
	paginationConfig,
	setPaginationConfig,
	deletePost,
}: IPostCardViewProps) => {
	const { selectedPostIds, toggleSelectedPostId, setSelectedPostIds } = useManagePostsStore();
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [itemIntoAction, setItemIntoAction] = useState<TPost | null>(null);
	const observer = useRef<IntersectionObserver | null>(null);

	const lastCommunityElementRef = useCallback(
		(node: HTMLDivElement) => {
			if (isLoading) return;
			if (observer.current) observer.current.disconnect();
			observer.current = new IntersectionObserver((entries) => {
				if (entries[0].isIntersecting && hasMore) {
					setPaginationConfig({
						...paginationConfig,
						pageNo: paginationConfig.pageNo + 1,
					});
				}
			});
			if (node) observer.current.observe(node);
		},
		[isLoading, hasMore, paginationConfig, setPaginationConfig],
	);

	// Extract all post IDs from the current page data
	const currentPageIds = data.map((p) => p.post_id);

	// Check if ALL posts on the current page are selected
	const isAllSelected =
		currentPageIds.length > 0 && currentPageIds.every((id) => selectedPostIds.includes(id));

	// Check if selection is partial (some selected, but not all on current page)
	const isIndeterminate = selectedPostIds.length > 0 && !isAllSelected;

	/**
	 * Handle "Select All" checkbox toggle for the current page
	 */
	const handleSelectAll = () => {
		if (isAllSelected) {
			// ❌ Unselect only the posts from the current page
			setSelectedPostIds(selectedPostIds.filter((id) => !currentPageIds.includes(id)));
		} else {
			// ✅ Add all current page posts to selected list (avoid duplicates)
			setSelectedPostIds(Array.from(new Set([...selectedPostIds, ...currentPageIds])));
		}
	};

	return (
		<>
			<PostDeleteModal
				isOpen={isModalOpen}
				setIsOpen={setIsModalOpen}
				onSuccess={() => {
					deletePost(itemIntoAction?.post_id ?? '');
					showNotification('Success!', 'Video(s) deleted successfully.');
					setIsModalOpen(false);
				}}
				groupId={itemIntoAction?.loop.chat_id ?? ''}
				postId={itemIntoAction?.post_id ?? ''}
			/>
			{data.length > 0 && (
				// Render "Select all" checkbox only when there is data on the page
				<div className='d-flex align-items-center gap-2 mb-3'>
					<Checks
						className='cursor-pointer w-16px h-16px'
						// Checkbox is checked when all current page items are selected
						checked={isAllSelected}
						// Set indeterminate state when selection is partial
						ref={(el) => {
							if (el) el.indeterminate = isIndeterminate;
						}}
						// Toggle selection of all items on current page
						onChange={handleSelectAll}
					/>
					<span className='fw-medium text-gray-900'>Select all</span>
				</div>
			)}

			<div className='d-flex flex-wrap justify-content-start gap-4'>
				{data.map((post: TPost, index: number) => {
					const editPostPath = generatePath(
						`${dashboardPagesMenu.manage.subMenu.posts.path}/${post.post_id}?view=grid`,
					);
					return (
						<div
							ref={data.length === index + 1 ? lastCommunityElementRef : null}
							key={post.post_id}>
							<PostTileWrapper
								thumbnail={post?.thumbnail_url}
								variant='ManagePost'
								key={post.post_id}>
								<ManagePostOverlay
									paths={{ editPost: editPostPath }}
									checkbox={{
										id: post.post_id,
										checked: selectedPostIds.includes(post.post_id),
										onChange: () => toggleSelectedPostId(post.post_id),
									}}
									deleteAction={() => {
										setItemIntoAction(post);
										setIsModalOpen(true);
									}}
									postDetails={{
										id: post.post_id,
										shareUrl: post.share_url,
										community: {
											dp: post.community.dp_s || post.community.dp,
											handle: post.community.handle,
											name: post.community.name,
											type: post.community.type,
										},
										group: {
											name: post.loop.name,
											actions: post.loop.actions,
										},
										metadata: {
											description: post.description_text,
											avatar: post.owner.profile_image,
											isAvatar: post.owner.is_avatar,
											title: post.owner.nickname,
											subtitle: dayjs(post.created_at).format('DD MMM, YYYY'),
										},
									}}
								/>
							</PostTileWrapper>
						</div>
					);
				})}
			</div>

			{isLoading && (
				<div
					className={classNames('d-flex justify-content-center align-items-center mt-3', {
						'w-100 h-100': paginationConfig.pageNo === 1,
					})}>
					<Spinner color='primary' />
				</div>
			)}
		</>
	);
};

export default PostsCardView;
