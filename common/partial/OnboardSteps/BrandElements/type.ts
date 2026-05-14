export type TBrandElements = {
	brand_colors: BrandColors;
	integrations: Integrations;
	brand_web_logo: string;
	web_cta: string;
	reaction_type: string;
	sdk_color_theme: string;
	favicon: string;
	logo: string;
	privacy_policy: any;
	slogan: Slogan;
	terms_and_condition: any;
	web_meta_data: WebMetaData;
	industry_type: string;
	website: string;
};

export type BrandColors = {
	primary: Primary;
	secondary: Secondary;
	tertiary: Tertiary;
};

export type Primary = {
	primary_100: string;
	primary_200: string;
	primary_300: string;
	primary_400: string;
	primary: string;
	primary_600: string;
	primary_700: string;
};

export type Secondary = {
	secondary_300: string;
	secondary_400: string;
	secondary: string;
	secondary_600: string;
};

export type Tertiary = {
	tertiary: string;
	tertiary_400: string;
	tertiary_300: string;
	tertiary_200: string;
	tertiary_100: string;
};

export type Integrations = {
	sdk: Sdk;
};

export type Sdk = {
	android: Android;
	ios: Ios;
};

export type Android = {
	playstore_link: any;
};

export type Ios = {
	appstore_link: any;
};

export type Slogan = {
	font: Font;
	image: any;
	text: any;
};

export type Font = {
	_id: any;
	style: any;
	weight: any;
};

export type WebMetaData = {
	description: string;
	preview_image: string;
	title: string;
};
