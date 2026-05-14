export type TStorageData = {
	type: number;
	bucket_name: string;
	bucket_id: string;
	access_key_id: string;
	secret_access_key: string;
	sync_frequency?: string;
	file_format?: string;
	region?: string;
	path?: string;
};

export type TMixPanelData = {
	auth_type: number;
	project_token: string;
	project_id: string;
	user_name: string;
	password: string;
	sync_frequency: string;
};

export type TBigQueryDetails = {
	auth_type: number;
	service_account: string;
	service_account_id: any;
	email: string;
	dataset: string;
	is_table_created: {
		type: boolean;
		default: boolean;
	};
	token_data: {
		access_token: string;
		refresh_token: string;
	};
	sync_frequency: string;
};
