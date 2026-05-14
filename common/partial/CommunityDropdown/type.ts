export type Group = {
	id: string;
	name: string;
	is_checked?: boolean;
};

export type Community = {
	id: string;
	name: string;
	handle?: string;
	dp_s?: string | null;
	dp_m?: string | null;
	dp_l?: string | null;
	destination_brand?: {
		brand_id: number;
		name: string;
		subdomain: string;
		logo: string;
	};
	groups?: Group[];
	is_checked?: boolean;
};

export type CommunityQueryConfig = {
	page_no: number;
	limit: number;
	source_id?: string;
	source_type?: 'List' | 'Embed' | 'Placement';
	query_string?: string;
};

/**
 * Final payload structure
 * [
 *   {
 *     community_id: string;
 *     groups: string[];
 *   }
 * ]
 */
export type CommunityGroupMap = {
	community_id: string;
	group_id: string[];
};

export type BrandDestinationPillProps = {
	logo: string;
	name: string;
};

export type HoverSelectedListItem = {
	id: string;
	name: string;
};

export type SelectionDisplay = {
	name: string;
	moreCount?: number;
};
