export type TInviteBrandDetails = {
	brand: {
		brand_id: number;
		logo: string;
		name: string;
		no_of_community: number;
		subdomain: string;
		integrations: Tntegrations;
		api_key: string;
		test_api_key: string;
		terms_detail: {
			terms_accept_at: string;
			terms_accept_by: string;
		};
	};
	role: {
		_id: string;
		role: string;
		description: string;
		permissions: {};
	};
	user: {
		email: string;
		id: string;
		is_mobile_number_set: boolean;
		is_password_set: boolean;
	};
};

export type Tntegrations = {
	sdk: Sdk;
	white_label: WhiteLabel;
};

export interface Sdk {
	web: Web;
	android: Android;
	ios: Ios;
}

export interface Web {
	enable: boolean;
	hide_navbar: boolean;
}

export interface Android {
	enable: boolean;
	playstore_link: string;
}

export interface Ios {
	appstore_link: string;
	enable: boolean;
}

export interface WhiteLabel {
	enable: boolean;
	allowed_domains: string[];
	test_allowed_domains: string[];
}
