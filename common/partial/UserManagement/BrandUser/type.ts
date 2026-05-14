export type TBrandUser = {
	user_id: string;
	email: string;
	role_key: string;
	role_id: string;
	status: number; // 1: Active, 2: Pending
	contact: string;
	joined_at?: string;
	is_ownership_transfer_initiated: string;
};

export type TRole = {
	role: string;
	description: string;
	is_default: boolean;
	_id: string;
	created_at: string;
	updated_at: string;
	no_of_users: number;
};

export type TPaginationConfig = {
	pageNo: number;
	limit: number;
	sortBy: string | null;
	sortDir: 'asc' | 'desc' | null;
	query: string | null;
};
