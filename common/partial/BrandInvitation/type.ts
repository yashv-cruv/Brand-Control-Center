export type TUser = {
	id: string;
	email: string;
	is_password_set: boolean;
	is_mobile_number_set: boolean;
};

export type TBrand = {
	brand_id: number;
	name: string;
	communities_count: number;
	logo: string;
	favicon: string;
	subdomain: string;
	integrations: any;
	nickname: string;
	is_claimed: boolean;
	api_key: string;
	test_api_key: string;
	terms_detail: {
		terms_accept_at: string;
		terms_accept_by: string;
	};
};

export type TInvitations = {
	total_invitation_count: number;
	brands: TBrand[];
};

export type TInvitationDetail = {
	invitations: TInvitations;
	brand: TBrand;
	user: TUser;
	terms_detail?: {
		terms_accept_at: string;
		terms_accept_by: string;
	};
};

export type TBrandInvite = {
	brand_id: number;
	subdomain: string;
	logo: string;
	nickname: string;
};

export type TOtpStatus = 'VALID' | 'INVALID' | null;
