import api from '@lib/axios-middleware';
import routes from '@lib/constants';

export async function getCommunityByIdAPI(community_id: string) {
	return api
		.get(routes.community, { params: { community_id } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function createCommunityAPI(payload: any) {
	return api
		.post(routes.createCommunity, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function updateCommunityAPI(payload: any) {
	return api
		.patch(routes.community, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function generateCommunityHandleAPI(name: string) {
	return api
		.get(routes.generateCommunityHandle, { params: { name } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getCommunityMembersAPI(payload: any) {
	return api
		.get(routes.getCommunityMembers, { params: payload })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function addCommunityMembersAPI(payload: any) {
	return api
		.post(routes.bccCbMemberInvite, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function addCommunityModeratorsAPI(payload: any) {
	return api
		.post(routes.addCommunityModerators, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function deleteCommunityAPI(community_id: string) {
	return api
		.delete(routes.community, { params: { community_id } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('DELETE COMMUNITY ERROR::', error);
			throw error;
		});
}

/**
 * * MULTIPURPOSE USE OF THIS BELOW API
 * * IF USE FOR REMOVE AS MODERATOR USER SO IT WILL CONVERT TO MEMBER
 * * IF USE FOR REMOVE MEMBER SO MEMBER IS REMOVED FORM COMMUNITY
 */

export async function leaveCommunityAPI(payload: any) {
	return api
		.delete(routes.communityLeave, { params: { ...payload } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function validateCommunityHandleAPI(handle: string) {
	return api
		.get(routes.validateCommunityHandle, { params: { handle } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getCommunityLoopsAPI(payload: any) {
	return api
		.get(routes.getCommunityLoops, { params: { ...payload } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}
