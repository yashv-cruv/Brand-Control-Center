export type IActions = {
	action_id: number;
	access_type_id: number;
	access_to_everyone: boolean;
	roles: any[];
	selected_users: any[];
};

export type TGroupDetails = {
	name: string;
	communityName: string;
	actions: IActions[];
};

export type AccessType = {
	id: number;
	icon: string;
	title: string;
	description: string;
	is_default: boolean;
	disabled_access_types?: number[];
};

export type CommunityLoopConfig = {
	id: number;
	title: string;
	access_types: AccessType[];
};

export type Action = {
	action_id: number;
	access_type_id: number;
};

export type MappedAction = {
	action_id: number;
	access_type_id: number;
	title: string | null;
};
