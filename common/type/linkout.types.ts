export type TLinkMetadata = {
	is_suggested: boolean;
	suggestion_percentage: number;
};

export type TLink = {
	id: string;
	image: string;
	link: string;
	position: number;
	title: string;
	metadata?: TLinkMetadata;
};

export type TLinkout = {
	cta_text: string;
	cta_link: string;
	style: number;
	links: TLink[];
	cta_metadata?: TLinkMetadata;
};
