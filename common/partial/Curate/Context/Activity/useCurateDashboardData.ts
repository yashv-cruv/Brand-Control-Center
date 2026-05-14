import React from 'react';
import type { TFilterConfig } from './index';
import { useCurateActivity } from './index';

type UseCurateDashboardDataResult = {
	isInitialLoad: React.MutableRefObject<boolean>;
	loadDashboardData: (isDashboardRefetch?: boolean, initialTaskId?: string) => Promise<void>;
	cancelOngoingLoad: () => void;
	resetStore: () => void;
};

/**
 * Shared hook to load stats, communities and community details for the Curate dashboard.
 * Keeps the same behavior as the two pages but centralizes the logic.
 *
 * @param initialStatus - initial status to use on first load (e.g. 'pending')
 */
export default function useCurateDashboardData(
	initialStatus?: string,
): UseCurateDashboardDataResult {
	const isInitialLoad = React.useRef(true);
	const loadRequestIdRef = React.useRef(0);

	const {
		filterConfig,
		setFilterConfig,
		updateStats,
		updateCommunitiesList,
		updateCommunityDetails,
		resetStore,
	} = useCurateActivity();

	const getStats = async () => {
		try {
			await updateStats();
		} catch (error) {
			console.error('Error fetching stats:', error);
		}
	};

	const getCommunities = async () => {
		try {
			const statusToUse = isInitialLoad.current ? initialStatus : filterConfig.statusFilter;
			const response = await updateCommunitiesList({
				appFilter: filterConfig.appFilter,
				// use initialStatus only for the very first load
				// @ts-ignore - statusFilter may be a union in some contexts
				statusFilter: statusToUse,
			});
			return response;
		} catch (error) {
			return [] as any;
		}
	};

	const getCommunityDetails = async (
		communityId: string,
		taskId?: string,
		requestedStatus?: string,
		requestId?: number,
	) => {
		try {
			if (!communityId) {
				return;
			}

			// Always use the initialStatus on first load, regardless of isInitialLoad flag
			// because React strict mode may have already set isInitialLoad to false
			const statusToUse = requestedStatus || initialStatus || filterConfig.statusFilter;

			// IMPORTANT: Re-check current filterConfig.statusFilter before proceeding
			// If user has clicked on a different matrix status while this was loading,
			// abort this request to prevent race condition
			// Only check this if we're NOT using the requested status (which means it's a follow-up request)
			if (
				isInitialLoad.current &&
				!requestedStatus &&
				filterConfig.statusFilter !== statusToUse
			) {
				return;
			}

			// Check if this is still the latest request
			if (requestId !== undefined && requestId !== loadRequestIdRef.current) {
				return;
			}

			const updatedFilterConfig = {
				...filterConfig,
				statusFilter: statusToUse,
				communityId,
				...(taskId && { task_id: taskId }),
			} as TFilterConfig;

			// Remove keyword if task_id is present
			if (taskId) {
				// @ts-ignore
				delete updatedFilterConfig.keyword;
			}

			// Double-check before updating state - ensure request is still valid
			if (requestId !== undefined && requestId !== loadRequestIdRef.current) {
				return;
			}

			setFilterConfig({ ...updatedFilterConfig });

			await updateCommunityDetails({ ...updatedFilterConfig });
		} catch (error) {
			console.error('Error in getCommunityDetails:', error);
		}
	};

	const loadDashboardData = async (isDashboardRefetch?: boolean, initialTaskId?: string) => {
		// Increment request ID to track this as the latest load request
		loadRequestIdRef.current += 1;
		const currentRequestId = loadRequestIdRef.current;

		try {
			// Set the status in filterConfig FIRST before any data fetching
			// This ensures all subsequent operations use the correct status
			if (isInitialLoad.current && initialStatus) {
				setFilterConfig((previous) => ({
					...previous,
					statusFilter: initialStatus as any,
				}));
			}

			if (!isDashboardRefetch) await getStats();

			// Check if this request is still valid after async operation
			if (currentRequestId !== loadRequestIdRef.current) {
				return;
			}

			const res = await getCommunities();

			// Check again after async operation
			if (currentRequestId !== loadRequestIdRef.current) {
				return;
			}

			// If no communities returned, skip getting details (safe guard)
			if (!res || res.length === 0) return;

			// Pass the status we're using so getCommunityDetails can validate it's still current
			const statusToUse = isInitialLoad.current ? initialStatus : filterConfig.statusFilter;
			await getCommunityDetails(res[0].id, initialTaskId, statusToUse, currentRequestId);
		} catch (error) {
			// keep parity with previous pages (they logged error in callers)
			console.error('Error loading dashboard data:', error);
		} finally {
			// Only set isInitialLoad to false if this is still the latest request
			if (currentRequestId === loadRequestIdRef.current) {
				isInitialLoad.current = false;
			}
		}
	};

	const cancelOngoingLoad = React.useCallback(() => {
		// Increment the request ID to invalidate any ongoing load requests
		loadRequestIdRef.current += 1;
		isInitialLoad.current = false;
	}, []);

	return { isInitialLoad, loadDashboardData, cancelOngoingLoad, resetStore };
}
