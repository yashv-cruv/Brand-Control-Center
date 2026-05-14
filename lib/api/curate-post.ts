import api from '@lib/axios-middleware';
import routes from '@lib/constants';
import { type CurateVideoPayload } from '@common/partial/Curate/Context';

export async function getCurateVideoDetails(payload: CurateVideoPayload) {
	try {
		const { data } = await api.get(routes.curateVideoView, {
			params: payload,
		});
		return data;
	} catch (error) {
		console.error('Error fetching curate video details:', error);
		throw error;
	}
}

export async function getCurateCommunityDetails(payload: { community_uuid: string }) {
	try {
		const { data } = await api.get(routes.curateGetCommunityInfo, {
			params: payload,
		});
		return data;
	} catch (error) {
		console.error('Error fetching curate community details:', error);
		throw error;
	}
}

interface CommunityUpdatePayload {
	id: string;
	dp?: string | null;
	banner?: string | null;
	name?: string;
	handle?: string;
	description?: string;
	type?: number;
	actions?: Array<{
		action_id: number;
		access_type_id: number;
	}>;
	tags?: string | null;
}

export async function updateCurateCommunityDetails(payload: CommunityUpdatePayload) {
	try {
		const { data } = await api.patch(routes.curateUpdateCommunityInfo, payload);
		return data;
	} catch (error) {
		console.error('Error updating curate community details:', error);
		throw error;
	}
}

interface GroupUpdatePayload {
	id: string;
	name: string;
	description: string;
	actions?: Array<{
		action_id: number;
		access_type_id: number;
	}>;
	type: number;
}

export async function updateCurateGroupDetails(payload: GroupUpdatePayload) {
	try {
		const { data } = await api.patch(routes.curateUpdateGroupInfo, payload);
		return data;
	} catch (error) {
		console.error('Error updating curate community details:', error);
		throw error;
	}
}

export async function getCurateGroupDetails(payload: { loop_uuid: string }) {
	try {
		const { data } = await api.get(routes.curateGetGroupInfo, {
			params: payload,
		});
		return data;
	} catch (error) {
		console.error('Error fetching curate community details:', error);
		throw error;
	}
}

// Used for update video description
export async function updateVideoDescriptionCurateAPI({
	payload,
	signal,
}: {
	payload: {
		videoId: string;
		description: string;
		descriptionData: string;
	};
	signal?: AbortSignal;
}) {
	try {
		const res = await api.patch(
			'/ds/ds-backend/api/v4/ee/video-description',
			{
				video_id: payload.videoId,
				description: payload.description,
				description_data: payload.descriptionData,
			},
			{ signal },
		);
		return res;
	} catch (e) {
		console.error('Error in video description update api:: ', e);
		return null;
	}
}

export async function postCurateLinkOutAPI(payload: any) {
	return api
		.post(routes.curateLinkOut, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET PAGINATED LOOP POSTS ERROR::', error);
			throw error;
		});
}

export async function updateCuratePostAPI(payload: any) {
	return api
		.patch(routes.curateEditPost, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('UPDATE POST DETAILS BEFORE A VIDEO NOT APPROVED::', error);
			throw error;
		});
}

export async function curateLinkoutSuggestionAPI(video_uuid: any, linkouts: any, refresh = false) {
	return api
		.post(routes.curateLinkoutSuggestion, { linkouts, video_uuid, refresh })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET LINKOUT SUGGESTION::', error);
			throw error;
		});
}

export async function getCurateSocialHandleAPI() {
	return api
		.get(routes.curateSocialHandle)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET LINKOUT SUGGESTION::', error);
			throw error;
		});
}

export async function patchCurateRetryTaskAPI(payload: any) {
	return api
		.patch(routes.curateRetryTask, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('UPDATE POST DETAILS BEFORE A VIDEO NOT APPROVED::', error);
			throw error;
		});
}

export async function updateCurateThumbnail(payload: { video_id: string; thumbnail_key: string }) {
	try {
		const { data } = await api.patch(routes.curateThumbnailUpdate, payload);
		return data;
	} catch (error) {
		console.error('Error updating curate thumbnail:', error);
		throw error;
	}
}
