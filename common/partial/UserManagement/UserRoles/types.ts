export type TPaginationConfig = {
	pageNo: number;
	limit: number;
	sortBy: string | null;
	sortDir: string | null;
};

export type TPermissionsRes = {
	[key: string]: {
		label: string;
		resource: string;
		create: boolean;
		edit: boolean;
		delete: boolean;
		view: boolean;
	};
};

export type TRole = {
	role: string;
	description: string;
	is_default: boolean;
	permissions: TPermissionsRes;
	_id: string;
	created_at: string;
	updated_at: string;
	no_of_users: number;
};

export interface IManageUserRolesTable {
	data: TRole[] | [];
	noOfRoles: number;
	paginationConfig: TPaginationConfig;
	updatePagination: (updater: (prev: TPaginationConfig) => TPaginationConfig) => void;
	onRoleDeleteSuccess: (id: string) => void;
}

export interface IActionButton {
	id: string;
	isDefault: boolean;
	onDelete: () => void;
	onViewDetails: () => void;
}
