import { useMemo, useState } from 'react';

type SortConfig = {
	key: any;
	direction: 'asc' | 'desc' | null;
} | null;

const useSortableData = <T extends Record<string, any>>(items: T[], config: SortConfig = null) => {
	const [sortConfig, setSortConfig] = useState<SortConfig>(config);

	const sortedItems = useMemo(() => {
		if (!sortConfig) return items;
		const sortableItems = [...items];
		sortableItems.sort((a, b) => {
			if (a[sortConfig.key] < b[sortConfig.key]) {
				return sortConfig.direction === 'asc' ? -1 : 1;
			}
			if (a[sortConfig.key] > b[sortConfig.key]) {
				return sortConfig.direction === 'asc' ? 1 : -1;
			}
			return 0;
		});
		return sortableItems;
	}, [items, sortConfig]);

	const requestSort = (key: any) => {
		let direction: 'asc' | 'desc' | null = 'asc';
		if (sortConfig && sortConfig.key === key) {
			if (sortConfig.direction === 'asc') {
				direction = 'desc';
			} else if (sortConfig.direction === 'desc') {
				direction = null; // Reset to unsorted
			} else {
				direction = 'asc';
			}
		}
		setSortConfig(direction ? { key, direction } : null);
	};
	const getClassNamesFor = (key: any): string => {
		if (!sortConfig || sortConfig.key !== key) {
			return 'd-none';
		}
		return sortConfig.direction || 'd-none';
	};
	return { items: sortedItems, requestSort, getClassNamesFor, sortConfig };
};

export default useSortableData;
