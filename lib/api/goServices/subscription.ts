import api from '@lib/axios-middleware';
import routes from '@lib/constants';
import { debounce } from '../../../helpers/helpers';

export async function validatePlanNameAPI(name: string) {
	return api
		.get(routes.validatePlanName, { params: { name } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function createPlanAPI(payload: any) {
	return api
		.post(routes.planSubscription, { ...payload })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getPlanAccessConfigJson(props: {
	isCommunityExclusive: boolean;
	isGroupExclusive: boolean;
}) {
	return api
		.get(routes.planAccessConfig, {
			params: {
				is_community_exclusive: props.isCommunityExclusive,
				is_group_exclusive: props.isGroupExclusive,
			},
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in validate plan name go-service api::', error);
		});
}

export async function getPlanCommunitiesAPI(payload?: {
	query: string;
	page: number;
	limit: number;
	signal?: AbortSignal;
}) {
	return api
		.get(routes.planCommunities, {
			params: { query_string: payload?.query, page_no: payload?.page },
			signal: payload?.signal,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in get plan communities go-service api::', error);
		});
}

export async function getPlanGroupsAPI(payload: {
	query?: string;
	signal?: AbortSignal;
	parentIds?: string[];
}) {
	return api
		.get(routes.planGroups, {
			params: {
				query_string: payload.query,
				community_uuids: payload.parentIds ? JSON.stringify(payload.parentIds) : [],
			},
			signal: payload.signal,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in get plan groups go-service api::', error);
		});
}

type TDebounceProps = {
	val: string;
	setIsValidating: (arg: boolean) => void;
	setIsValid: (isValid: boolean) => void;
};

export const debouncedHandleValidate = debounce(
	({ val, setIsValidating, setIsValid }: TDebounceProps) => {
		setIsValidating(true);
		validatePlanNameAPI(val.trim())
			.then(({ code }) => {
				if (code === 200) {
					setIsValid(true);
				}
			})
			.catch((error) => {
				if (error.response.data.code === '400') {
					setIsValid(false);
				}
			})
			.finally(() => setIsValidating(false));
	},
	400,
);

export async function getPlanAvailableAccessAPI(payload: any) {
	return api
		.get(routes.planAvailableAccess, { params: payload })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET PLAN AVAILABLE ACCESS ERROR::', error);
			throw error;
		});
}

export async function getPlanDetailsAPI(id: string, signal?: AbortSignal) {
	return api
		.get(`${routes.planSubscription}/${id}`, { signal })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET PLAN DETAILS ERROR::', error);
			throw error;
		});
}

export async function getPlanSubscribersAPI(payload: {
	plan_id?: string;
	username?: string;
	page?: number;
	pagesize?: number;
	sort_by?: string;
	sort_dir?: string;
}) {
	return api
		.get(routes.planSubscribers, { params: payload })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET PLAN SUBSCRIBERS ERROR::', error);
			throw error;
		});
}

export async function getPlanListAPI(payload?: {
	query_string?: string;
	page?: number;
	limit?: number;
	signal?: AbortSignal;
}) {
	return api
		.get(routes.plans, {
			params: {
				query_string: payload?.query_string,
				page: payload?.page,
				limit: payload?.limit,
			},
			signal: payload?.signal,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET PLAN LIST ERROR::', error);
			throw error;
		});
}

export async function planDeactivateAPI(id: string) {
	return api
		.put(`${routes.planSubscription}/${id}/deactivate`)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}
