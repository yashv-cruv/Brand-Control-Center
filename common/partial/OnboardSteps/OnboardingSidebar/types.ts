export type TTab = {
	title: string;
	id: string;
	tabs: TChildTab[];
};

export type TChildTab = {
	title: string;
	id: string;
	tabID: string;
	groupID: string;
	permissionId?: string | string[];
};
