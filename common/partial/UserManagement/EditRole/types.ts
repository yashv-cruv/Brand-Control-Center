export type TPaginationConfig = {
	pageNo: number;
	limit: number;
	sortBy: string | null;
	sortDir: 'asc' | 'desc' | null;
	query: string | null;
};
