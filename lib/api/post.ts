import showNotification from '@components/extras/showNotification';
import api from '@lib/axios-middleware';
import routes from '@lib/constants';
import { putImage } from './onbordingstep';

export async function getPostsAPI(payload: any, signal?: AbortSignal) {
	return api
		.get(routes.paginatedLoopPosts, { params: payload, signal })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET PAGINATED POSTS ERROR::', error);
			throw error;
		});
}

/**
 * Fetch post details by conversation video ID
 * @param id - Post ID (post_id)
 * @returns Post details
 */
export async function getPostByIdAPI(id: any) {
	return api
		.get(routes.loopVideoDetails, { params: { conversation_video_id: id } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET POST DETAILS ERROR::', error);
			throw error;
		});
}

/**
 * Fetch statistics/state of a post by ID
 * @param id - Post ID (post_id)
 * @returns Post statistics data
 */
export async function getPostStateByIdAPI(id: string) {
	return api
		.get(routes.loopVideoState, { params: { conversation_video_id: id } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in get loop video statistis api');
			throw new Error('Error in get loop video statistic', error);
		});
}

/**
 * Update post details
 * @param payload - Updated post data
 * @returns Updated post response
 */
export async function updatePostAPI(payload: any) {
	return api
		.patch(routes.editPost, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			if (error?.response?.data?.code === '5273') {
				showNotification('Alert!', 'This post cannot be edited as it has been reposted');
			} else {
				showNotification('Error', 'Oops! Something went wrong. Please try again later');
			}
			console.error('UPDATE POST DETAILS ERROR::', error);
			throw error;
		});
}

/**
 * Upload thumbnail image using signed URL
 * @param path - Upload path
 * @param file - Image file to upload
 * @param timeStampName - Optional timestamp for file name
 * @param setCancelTokenSources - Axios cancel token setter
 * @param updateFileStatus - Upload progress handler
 * @param from - Upload source (post | curate)
 * @returns Upload response
 */
export async function uploadThumbnailAPI(
	path: string,
	file: any,
	timeStampName?: string,
	setCancelTokenSources?: any,
	updateFileStatus?: any,
	from?: 'post' | 'curate',
): Promise<any> {
	// eslint-disable-next-line no-useless-catch
	try {
		const params = {
			content_type: file.type,
			path,
		};
		const { data } = await api.get(
			from === 'curate' ? routes.curateSignedURL : routes.signedUrl,
			{ params },
		);
		const uploadLink = data.data.uploadURL;

		if (uploadLink && file) {
			const putImageResponse = await putImage(
				file,
				uploadLink,
				timeStampName,
				setCancelTokenSources,
				updateFileStatus,
			);
			return putImageResponse; // Return the response from putImage
			// eslint-disable-next-line no-else-return
		} else {
			throw new Error('File or link not available.');
		}
	} catch (error) {
		throw error;
	}
}

/**
 * Fetch mentions list for tagging
 * @param communityId - Community ID
 * @param chatId - Chat ID (post_id)
 * @param query - Search query
 * @returns Mentions list
 */
export async function getMentionsAPI({
	communityId,
	chatId,
	query,
}: {
	communityId?: string;
	chatId?: string;
	query?: string;
}) {
	const payload = {
		...(communityId && { community_id: communityId }),
		...(chatId && { chat_id: chatId }),
		...(query && { query_string: query }),
	};
	return api
		.get(routes.mentions, { params: { ...payload } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET MENTIONS LIST ERROR::', error);
			throw error;
		});
}

/**
 * Fetch category and topic for a video
 * @param id - Video UUID
 * @param brand_id - Brand ID
 * @returns Category & topic details
 */
// export async function getCatTopicById(id: string, brand_id: string) {
// 	return api
// 		.get(routes.getVideoCatTopic, { params: { video_uuid: id, brand_id } })
// 		.then(({ data }) => {
// 			return data.data;
// 		})
// 		.catch(() => {
// 			console.log('Error in get video Category topics');
// 			return {
// 				category_id: 'others',
// 				category: 'others',
// 				topic_id: 'others',
// 				topic: 'others',
// 			};
// 		});
// }

/**
 * Update category and topic for a video
 * @param payload - Video category/topic update payload
 * @returns Update response
 */
export async function updateVideoCatTopic(payload: {
	video_uuid: string;
	category_id: string;
	topic_id: string;
	brand_id: string;
}) {
	return api
		.patch(routes.updateVideoCatTopic, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in updating video Category ');
			throw new Error('Error in updating video Category', error);
		});
}

/**
 * Fetch statistics for multiple posts
 * @param payload - Array of post IDs (post_id)
 * @returns Posts statistics data
 */
export async function getPostsStatsAPI(payload: { post_ids: string[] }) {
	return api
		.post(routes.postsStats, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Failed to fetch posts table stats:', error);
			throw error;
		});
}

/**
 * Fetches conversation video data as a CSV file
 * @param payload - Query parameters containing video UUIDs as (post_id)
 * @returns CSV file content as a string
 */
export async function getConversationVideoCSVAPI(payload: { video_uuids: string[] }) {
	return api
		.post(routes.conversationVideoCSV, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET CONVERSATION VIDEO CSV ERROR::', error);
			throw error;
		});
}

export async function getConversationVideoDeleteAPI(payload: any) {
	return api
		.delete(routes.conversationVideo, { data: payload })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('DELETE CONVERSATION VIDEO ERROR::', error);
			throw error;
		});
}
