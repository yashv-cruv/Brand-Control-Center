/* eslint-disable no-plusplus */

import { IManageFilter } from '@common/partial/Manage/type';

const getAppliedFiltersCount = (filters: IManageFilter) => {
	let count = 0;

	// Count each category as 1 filter if any items are selected
	if (filters?.brands?.length > 0) count++;
	if (filters?.communities?.length > 0) count++;
	if ((filters?.groups ?? [])?.length > 0) count++;
	if ((filters?.owners ?? [])?.length > 0) count++;
	if ((filters?.modules ?? [])?.length > 0) count++;
	if ((filters?.durations ?? [])?.length > 0) count++;
	if ((filters?.categories ?? [])?.length > 0) count++;
	if ((filters?.topics ?? [])?.length > 0) count++;
	if ((filters?.monetizations ?? [])?.length > 0) count++;

	return count;
};

export const getFilterButtonText = (filters: IManageFilter) => {
	const count = getAppliedFiltersCount(filters);
	if (count === 0) return 'Filter';
	return `${count} ${count === 1 ? 'Filter' : 'Filters'} applied`;
};
