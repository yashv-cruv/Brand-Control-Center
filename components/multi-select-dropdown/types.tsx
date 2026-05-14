export type SubOption = {
	community_id: string;
	description: string;
	is_new: boolean;
	value: string;
	name: string;
};

export type Option = {
	value: string;
	label: string;
	handle: string;
	submenu?: SubOption[];
};
