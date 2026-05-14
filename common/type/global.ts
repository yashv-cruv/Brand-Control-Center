export type TBrand = {
	brand_id: number;
	name: string;
	subdomain: string;
	logo: string;
	integrations: {
		white_label: {
			enable: boolean;
			allowed_domains: string[] | [];
			test_allowed_domains: string[] | [];
		};
	};
	api_key: string;
	test_api_key: string;
	terms_detail: {
		terms_accept_at: string;
		terms_accept_by: string;
	};
	// brand_type?: number;
	// permissions?: any;
};

export type TUser = {
	user_id: string;
	email: string;
	is_email_verified: boolean;
	access_token: string;
};

export type TPermission = {
	create: boolean;
	edit: boolean;
	delete: boolean;
	view: boolean;
	label: string;
	resource: string;
};

export type TPermissions = {
	[key: string]: TPermission;
};

export type TRole = {
	created_at: string;
	description: string;
	is_default: boolean;
	permissions: TPermissions;
	role: string;
	updated_at: string;
	_id: string;
};
