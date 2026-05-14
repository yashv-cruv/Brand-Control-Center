export type TActionType =
	| 'transfer_ownership'
	| 'resend_transfer_ownership'
	| 'cancel_ownership'
	| 'remove'
	| 'role_deletion'
	| 'confirm_role_deletion'
	| 'confirm_role_change'
	| 'confirm_permission_change'
	| 'leave'
	| null;

export type TInviteFormValues = {
	emails: string[];
	role: string;
};

export type TNewRoleFormValues = {
	name: string;
	description: string;
};

export type TRole = {
	selected: string;
	label: string;
	value: string;
	description?: string;
	is_default?: boolean;
	_id: string;
	role: string;
	permissions: any;
};

export type TPaginationConfig = {
	page_no: number;
	limit: number;
	sort_by: 'email' | null;
	sort_dir: 'asc' | 'desc' | null;
	query_string: string;
};
