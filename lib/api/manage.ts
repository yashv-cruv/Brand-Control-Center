/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable no-console */

import api from '@lib/axios-middleware';
import routes from '@lib/constants';

export async function getLoopsAPI(payload: any) {
	return api
		.get(routes.paginatedLoops, { params: payload })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET PAGINATED LOOPS ERROR::', error);
			throw error;
		});
}

export async function getLoopCollaboratorsAPI(payload: any) {
	return api
		.get(routes.paginatedLoopCollaborators, { params: payload })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET PAGINATED LOOP COLLABORATORS ERROR::', error);
			throw error;
		});
}

export async function getLoopSubscribersAPI(payload: any) {
	return api
		.get(routes.paginatedLoopSubscribers, { params: payload })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET PAGINATED LOOP SUBSCRIBERS ERROR::', error);
			throw error;
		});
}

export async function getLoopPostsAPI(payload: any) {
	return api
		.get(routes.paginatedLoopPosts, { params: payload })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET PAGINATED LOOP POSTS ERROR::', error);
			throw error;
		});
}

type TPayload = {
	page_no: number;
	limit: number;
	query_string?: string;
	type?: 'owner' | 'group' | 'community' | 'category' | 'topic';
	brand_id?: number;
};

type TOpenedFrom = 'community' | 'loop' | 'post' | 'curate' | 'sponsorship';

// ?brand_id=2031&page=1&page_size=10

const buildFilterRequest = (payload: TPayload, openedFrom: TOpenedFrom) => {
	const updatedPayload = { ...payload };
	let path = `/${openedFrom}/filters`;

	if (openedFrom === 'curate') {
		path = routes.curateFilterData;
	} else if (openedFrom === 'post') {
		if (payload.type === 'category') {
			delete updatedPayload.type;
			path = routes.brandCategoriesList;
		} else if (payload.type === 'topic') {
			delete updatedPayload.type;
			path = routes.brandTopicsList;
		}
	}

	// Remove brand_id for curate + default cases
	if (openedFrom !== 'post') {
		delete updatedPayload.brand_id;
	}

	return { path, payload: updatedPayload };
};

export async function getManageFilterAPI(payload: TPayload, openedFrom: TOpenedFrom) {
	const { path, payload: updatedPayload } = buildFilterRequest(payload, openedFrom);
	return api
		.post(path, updatedPayload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}
