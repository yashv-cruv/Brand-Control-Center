type SocialLinks = {
	reddit: string;
	discord: string;
	linkedin: string;
	instagram: string;
	custom_url: string;
};

export type TLinkouts = {
	cta_link: string;
	cta_text: string;
	style: number;
	links: { image: string; link: string; position: number; title: string }[];
};

export type VideoType = {
	id: string;
	post_id: string;
	thumbnail: string;
	thumbnail_s?: string;
	status: 'pending' | 'rejected' | 'approved' | 'failed';
	video: string;
	description: string;
	description_data: string;
	link: string;
	linkouts: TLinkouts | null;
	nickname: string;
	reject_reason: string | null;
	reviewer_email: string | null;
};

export type LoopType = {
	id: string;
	name: string;
	nickname: string;
	description: string;
	slug: string;
	no_of_videos: {
		approved: number;
		pending: number;
		rejected: number;
	};
	videos: {
		approved: VideoType[];
		pending: VideoType[];
		rejected: VideoType[];
	};
	is_new: boolean;
};

export type CommunityType = {
	id: string;
	handle: string;
	name: string;
	description: string;
	slug: string;
	profile_image: string;
	social_links: SocialLinks;
	loops: LoopType[];
	is_new: boolean;
};

export type LoopTypeForProps = { name: string; description: string; id: string; nickname: string };

export type CommunityTypeForProps = {
	name: string;
	handle: string;
	dp: string;
	id: string;
	description: string;
};

export type TSocialLinksIconsProps = {
	socialLinks: {
		reddit: string;
		discord: string;
		linkedin: string;
		instagram: string;
		custom_url: string;
	};
};

export type TSocialData = {
	handle: string;
	limit: number;
	platform: string;
	social_id: string;
	status: string;
	error: string | null;
	editable: boolean;
};

export type TBrandSocials = {
	brand: { brand_id: number; name: string; type: string };
	user: { user_uuid: string; nickname: string; username: string; dp: string };
	social_data: TSocialData[];
};

export type TSocialDetails = {
	brand_socials: TBrandSocials;
	consumer_brand_socials: TBrandSocials[];
};

export type TActivityMatrix = { label: string; count: number };
