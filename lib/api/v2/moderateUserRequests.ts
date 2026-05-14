import { apiV2 } from '@lib/axios-middleware';
import routes from '@lib/constants';

export async function getRequestsAutoAcceptAPI() {
	return apiV2
		.get(routes.userRequestsAutoAccept)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in get user requests auto accept v2 api::', error);
			throw error;
		});
}

export async function updateRequestsAutoAcceptAPI(payload: {
	auto_accept_community_member_request: boolean;
	auto_accept_group_member_request: boolean;
	auto_accept_ks_to_cb_request: boolean;
}) {
	return apiV2
		.patch(routes.userRequestsAutoAccept, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in update user requests auto accept v2 api::', error);
			throw error;
		});
}
