import api from '@lib/axios-middleware';
import routes from '@lib/constants';

export async function sponsoredPostsAPI(payload: {
	brand_id: number;
	user_uuid?: string[]; // consumer brand user uuid
	community_uuid?: string[];
	chat_uuid?: string[];
	duration?: number[];
	category_ids?: string[];
	topic_ids?: string[];
	query_string?: string;
	page_no: number;
	limit: number;
	sponsored_id?: string; // For selected posts show on top
	first_video_id?: string;
}) {
	return api
		.post(routes.sponsoredVideos, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.log('Failed to fetch sponsored videos::', error);
			throw error;
		});
}
