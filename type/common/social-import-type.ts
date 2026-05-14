type Brand = {
	brand_id: number;
	name: string;
	type: string;
};

type User = {
	dp: string;
	user_uuid: string;
	nickname: string;
	username: string;
};

export type SocialData = {
	handle: string;
	limit: number;
	platform: string;
	status: string;
	error: string | null;
	social_id: string;
	editable: boolean;
};

type BrandSocials = {
	brand: Brand;
	user: User;
	social_data: SocialData[];
};

export type RootObject = {
	brand_socials: BrandSocials;
	consumer_brand_socials: BrandSocials[];
};

export type IStatusDataType = {
	code?: number;
	message?: string;
	data: {
		message?: string;
		status?: 'processing' | 'failed' | 'completed';
	};
};

export type SelectedBrands = {
	[brandId: number]: {
		selectedSocialHandle: string;
		selectedPlatform: string;
		isSelected: boolean;
	};
};
