import { TBrand, TRole, TUser } from '@type/common/global';

export type Login = {
	user: TUser;
	brand: TBrand;
	redirectTo?: string;
};

export type Logout = {
	redirectTo?: string;
	skipApiCall?: boolean;
};

export type SwitchBrand = {
	user: TUser;
	brand: TBrand;
	role?: TRole;
	hasRedirect?: boolean;
};

export type AutoBrandSwitch = {
	targetBrandId: string | number;
	userToken: string;
	callback: (status: 'success' | 'failed') => void;
	redirectTo?: string;
};
