import api from '../axios-middleware';
import routes from '../constants';

export async function ksCbPendingRequestsAPI(payload: { [key: string]: unknown }) {
	return api
		.get(routes.ksCbPendingRequests, { params: { ...payload } })
		.then((res) => {
			return res?.data;
		})
		.catch((error) => {
			console.error('Error in get ks cb pending requests list api::', error);
			throw new Error('Error in get ks cb pending requests list api::', error);
		});
}

export async function ksCbRequestHistoryAPI(payload: { [key: string]: any }) {
	return api
		.get(routes.ksCbRequestHistory, { params: { ...payload } })
		.then((res) => {
			return res?.data;
		})
		.catch((error) => {
			console.error('Error in get ks cb requests history list api::', error);
			throw new Error('Error in get ks cb requests history list api::', error);
		});
}

export async function ksCbRequestActionAPI(payload: any) {
	return api
		.post(routes.ksCbRequestAction, payload)
		.then((res) => {
			return { data: res.data };
		})
		.catch((err) => {
			throw err;
		});
}

export async function getCommunityMemberRequestsAPI(payload: { [key: string]: unknown }) {
	return api
		.get(routes.communityMemberRequests, { params: { ...payload } })
		.then((res) => {
			return res?.data;
		})
		.catch((error) => {
			console.error('Error in get community member requests list api::', error);
			throw new Error('Error in get community member requests list api::', error);
		});
}

export async function communityMemberReqActionAPI(payload: any) {
	return api
		.post(routes.communityMemberReqAction, payload)
		.then((res) => {
			return { data: res.data };
		})
		.catch((err) => {
			throw err;
		});
}

export async function getGroupMemberRequestsAPI(payload: { [key: string]: unknown }) {
	return api
		.get(routes.groupMemberRequests, { params: { ...payload } })
		.then((res) => {
			return res?.data;
		})
		.catch((error) => {
			console.error('Error in get group member requests list api::', error);
			throw new Error('Error in get group member requests list api::', error);
		});
}

export async function groupMemberReqActionAPI(payload: any) {
	return api
		.post(routes.gorupMemberReqAction, payload)
		.then((res) => {
			return { data: res.data };
		})
		.catch((err) => {
			throw err;
		});
}

function isValidHTTPS(url: string): boolean {
	const protocol = url.split(':')[0]; // Extract protocol part of the URL
	return protocol === 'https'; // Check if the protocol is 'https'
}

export function getAvatarUrl(avatarUrl: any) {
	if (avatarUrl) {
		return isValidHTTPS(avatarUrl)
			? avatarUrl
			: `https://media.qa.begenuin.com/webapp_assets/assets/avatar/${avatarUrl}.gif`;
	}
	return null;
}

export async function reportedContentsAPI(payload: any) {
	return api
		.post(routes.reportedContents, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((err) => {
			throw err;
		});
}

export async function reportedContentsActionAPI(payload: any) {
	return api
		.post(routes.reportedContentsAction, payload)
		.then((res) => {
			return { data: res.data.data };
		})
		.catch((err) => {
			throw err;
		});
}

export async function reportedContentsHistoryAPI(payload: any) {
	return api
		.post(routes.reportedContentsHistory, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((err) => {
			throw err;
		});
}

export async function reportedContentsDataAPI(payload: any) {
	return api
		.post(routes.reportedContentsData, payload)
		.then((res) => {
			return { data: res.data.data };
		})
		.catch((err) => {
			throw err;
		});
}

export async function moderationVideoDetailsAPI(payload: any) {
	return api
		.get(routes.moderationVideoDetails, { params: { ...payload } })
		.then((res) => {
			return { data: res.data.data };
		})
		.catch((err) => {
			throw err;
		});
}

export async function moderationReportedCommentsAPI(payload: any) {
	return api
		.post(routes.moderationReportedComments, payload)
		.then((res) => {
			return { data: res.data.data };
		})
		.catch((err) => {
			throw err;
		});
}

export async function reportedCountsAPI(payload: any) {
	return api
		.get(routes.reportedCounts, { params: { ...payload } })
		.then((res) => {
			return { data: res.data.data };
		})
		.catch((err) => {
			throw err;
		});
}
