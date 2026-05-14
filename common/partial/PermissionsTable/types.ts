export type TPermission = {
	create: boolean;
	edit: boolean;
	delete: boolean;
	view: boolean;
	label: string;
	resource: string;
};

export type TGroupedPermissions = {
	[group: string]: {
		[key: string]: {
			label: string;
			create: boolean;
			edit: boolean;
			delete: boolean;
			view: boolean;
		};
	};
};

export type TPermissionRes = {
	[key: string]: TPermission;
};

export type TPermissionKey = 'create' | 'edit' | 'delete' | 'view';

export interface IPermissionData {
	[key: string]: Record<TPermissionKey, boolean> & Record<'label' | 'resource', string>;
}

export interface IGroupedPermissions {
	[group: string]: IPermissionData;
}

export type TModule =
	| 'Build'
	| 'Manage'
	| 'Curate'
	| 'Grow'
	| 'Moderate'
	| 'Monetize'
	| 'Report'
	| 'Settings';

export type TSubMenu = {
	[key: string]: {
		id: string;
		text: string;
		path: string;
		icon?: string;
		permissionId?: string;
		hide?: boolean;
		createSteps?: any;
	};
};

export type TMenuItem = {
	id: string;
	text: string;
	path: string;
	icon: string;
	trackId?: string;
	subMenu?: Record<string, TMenuItem> | null;
	permissionId?: string;
};

export type TMenu = Record<string, TMenuItem>;
