import dayjs from 'dayjs';
import {
	eeGetActivityStatsAPI,
	getCommunityDetailsAPI,
	getCommunityListAPI,
} from '@common/partial/OnboardSteps/BuildCommunities/api';
import { TFilterConfig } from './types';

type FetchCommunitiesProps = Pick<TFilterConfig, 'statusFilter' | 'appFilter'>;

export async function fetchStats(options?: { signal?: AbortSignal }) {
	try {
		const response = await eeGetActivityStatsAPI(options);

		if (response.code !== 200 || !response.data) {
			return null;
		}

		return response.data;
	} catch (error) {
		console.error('Failed to fetch activity stats', error);
		return null;
	}
}

export async function fetchCommunities(
	payload: FetchCommunitiesProps,
	options?: { signal?: AbortSignal },
) {
	const modifiedPayload = {
		statusFilter: payload.statusFilter,
		appFilter: payload.appFilter === 'all' ? null : payload.appFilter,
	};
	try {
		const response = await getCommunityListAPI(modifiedPayload, options);

		if (!response) {
			return [];
		}

		return response;
	} catch (error: any) {
		// Re-throw AbortError so it can be handled by abort controller logic
		if (error.name === 'AbortError' || error.name === 'CanceledError') {
			throw error;
		}
		console.error('Failed to fetch communities', error);
		return [];
	}
}

export async function fetchCommunityDetails(
	payload: TFilterConfig,
	options?: { signal?: AbortSignal },
) {
	const keysToUpdate = {
		community_id: payload.communityId,
		page: payload.page,
		limit: payload.limit,
		app_filter: payload.importSource,
		status_filter: payload.statusFilter,
		from_date: payload?.fromDate ? dayjs(payload?.fromDate).toISOString() : payload.fromDate,
		to_date: payload?.toDate
			? dayjs(payload?.toDate)
					.add(1, 'day')
					.subtract(1, 'second')
					.toISOString()
			: payload.toDate,
		keyword: payload.keyword,
		task_id: payload.task_id,
	};

	const modifiedPayload = {
		...Object.fromEntries(
			Object.entries(keysToUpdate).filter(([, value]) => {
				if (Array.isArray(value)) return value.length > 0;
				return value !== null && value !== '' && typeof value !== 'undefined';
			}),
		),
	};

	try {
		const response = await getCommunityDetailsAPI(modifiedPayload, options);

		if (!response || typeof response === 'undefined' || Object.keys(response).length === 0) {
			return null;
		}

		return response;
	} catch (error: any) {
		// Re-throw AbortError so it can be handled by abort controller logic
		if (error.name === 'AbortError' || error.name === 'CanceledError') {
			throw error;
		}
		console.error('Failed to fetch community details', error);
		return null;
	}
}
