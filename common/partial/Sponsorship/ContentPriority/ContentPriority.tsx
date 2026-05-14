import { useEffect, useState } from 'react';

import { getSponsoredDetailsAPI, getSponsoredPostsAPI } from '@lib/api/v2/sponsorship';
import Spinner from '@components/bootstrap/Spinner';
import { ContentPriorityTable } from './ContentPriorityTable';

interface ContentPriorityProps {
	sponsorshipId: string;
	getStatus: (status: string) => void;
}

const ContentPriority = ({ sponsorshipId, getStatus }: ContentPriorityProps) => {
	const [isLoading, setIsLoading] = useState(true);
	const [posts, setPosts] = useState([]);

	const fetchPosts = () => {
		try {
			Promise.all([
				getSponsoredDetailsAPI(sponsorshipId),
				getSponsoredPostsAPI(sponsorshipId),
			])
				.then(([detailsRes, postsRes]) => {
					if (detailsRes.code !== 200) {
						console.log('Failed to fetch sponsorship details::');
						return;
					}

					if (postsRes.code !== 200) {
						setPosts([]);
						return;
					}

					const modifiedPostsRes = (postsRes?.data?.videos || []).map(
						(video: any, idx: number) => ({
							...video,
							activeStatus: Boolean(video?.linkouts?.[0]?.cta_link),
							id: idx.toString(),
						}),
					);
					setPosts(modifiedPostsRes);
					getStatus(detailsRes?.data?.status);
				})
				.catch(() => {
					setPosts([]);
				})
				.finally(() => {
					setIsLoading(false);
				});
		} catch (error) {
			console.error('Error fetching sponsorship details or posts:', error);
			setIsLoading(false);
			setPosts([]);
		}
	};

	useEffect(() => {
		fetchPosts();

		// Reset posts when the component unmounts
		return () => {
			setPosts([]);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	if (isLoading) {
		return (
			<div className='w-100 h-100 d-flex align-items-center justify-content-center'>
				<Spinner color='primary' />
			</div>
		);
	}

	return <ContentPriorityTable sponsorshipId={sponsorshipId} data={posts} />;
};

export { ContentPriority };
