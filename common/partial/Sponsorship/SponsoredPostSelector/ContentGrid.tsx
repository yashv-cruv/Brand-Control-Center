import React, { useMemo } from 'react';

import { PostTileWrapper, SponsoredPostOverlay } from '@common/partial/PostTile';

import { InfiniteScroll } from '@components/InfiniteScroll';

interface IContentGrid {
	posts: Record<string, any>[];
	hasMore: boolean;
	loading: boolean;
	getNextPage: () => void;
	selectedPostIds: string[];
	setSelectedPostIds: React.Dispatch<React.SetStateAction<string[]>>;
	canCreateOrEdit?: boolean;
}

const MAX_SELECTION_LIMIT = process.env.NEXT_PUBLIC_SPONSORSHIP_POST_SELECTION_LIMIT || 20;

const ContentGrid: React.FC<IContentGrid> = ({
	posts,
	hasMore,
	loading,
	getNextPage,
	selectedPostIds,
	setSelectedPostIds,
	canCreateOrEdit,
}) => {
	const togglePostSelect = (id: string) => {
		if (selectedPostIds.includes(id)) {
			setSelectedPostIds((previousPostIds) => {
				return previousPostIds.filter((post) => post !== id);
			});
		} else {
			setSelectedPostIds((previousPostIds) => [...previousPostIds, id]);
		}
	};

	const disabledCheckbox = useMemo(
		() => selectedPostIds.length >= MAX_SELECTION_LIMIT,
		[selectedPostIds.length],
	);

	return (
		<div className='d-flex gap-3 flex-wrap'>
			<InfiniteScroll
				getNextPage={() => getNextPage()}
				hasNextPage={hasMore}
				isLoadingNextPage={loading}>
				{posts.map((post) => {
					return (
						<PostTileWrapper
							key={post.post_id}
							thumbnail={post.thumbnail_url}
							variant='SponsoredPost'>
							<SponsoredPostOverlay
								checkbox={{
									id: post.post_id,
									checked: selectedPostIds.includes(post.post_id),
									onChange: () => togglePostSelect(post.post_id),
									disabled:
										!canCreateOrEdit ||
										(!selectedPostIds.includes(post.post_id) &&
											disabledCheckbox),
								}}
								postDetails={{ metadata: { description: post.description_text } }}
							/>
						</PostTileWrapper>
					);
				})}
			</InfiniteScroll>
		</div>
	);
};

export { ContentGrid };
