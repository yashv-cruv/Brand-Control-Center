import { TFilterConfig } from '../Context/Activity';

export const isFilterApplied = (filterConfig: TFilterConfig) => {
	const filterKeys = ['importSource', 'fromDate', 'toDate', 'keyword'];

	const hasValue = (value: any) => (Array.isArray(value) ? value.length > 0 : Boolean(value));

	return filterKeys.some((key) => {
		const value = filterConfig[key as keyof typeof filterConfig];

		if (!hasValue(value)) {
			return false;
		}

		return true;
	});
};

export function getFilterStatusForEvent(status: string, isScheduled?: boolean) {
	if (status === 'pending') {
		return isScheduled ? 'Scheduled to post' : 'Awaiting to post';
	}
	const statusMap: Record<string, string> = {
		pending: 'Awaiting to post',
		processing: 'Processing',
		scheduled: 'Scheduled to post',
		approved: 'Approved',
		rejected: 'Rejected',
	};

	return statusMap[status] ?? null;
}
