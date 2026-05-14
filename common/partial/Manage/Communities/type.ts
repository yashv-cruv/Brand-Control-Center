import { TPaginationConfig } from '@type/common/pagination-config-type';
import { IBrand, ICommunity, IGroup, IOwner } from '../type';

export type TCommunityProps = {
	community_id: string;
	name: string;
	handle: string;
	description: string;
	no_of_loops: number;
	no_of_members: number;
	no_of_videos: number;
	dp_s: string;
	position: number;
};

export type TPagination = Omit<TPaginationConfig, 'startDate' | 'endDate'> & {
	startDate: string | undefined;
	endDate: string | undefined;
} & Required<{
		filters: {
			communities: ICommunity[];
			groups: IGroup[];
			owners: IOwner[];
			brands: IBrand[];
		};
	}>;

export type TFetchCommunitiesPayload = {
	page_no: number;
	limit: number;
	sort_by: string | null;
	sort_dir: string | null;
	query_string?: string;
	start_date?: string;
	end_date?: string;
	community_ids?: string[];
	owner_ids?: string[];
	brand_ids?: number[];
};

export const TableColumns = [
	{ key: 'community', label: 'Community', sort: true },
	{ key: 'leader', label: 'Owner', sort: true },
	{ key: 'brands', label: 'Brand Destination', sort: true },
	{ key: 'date_created', label: 'Date Created', sort: true },
	{ key: 'members', label: 'Members', sort: true },
	{ key: 'moderators', label: 'Admins', sort: true },
	{ key: 'loops', label: 'Groups', sort: true },
	{ key: 'posts', label: 'Posts', sort: true },
	{ key: 'action', label: '', action: true, sort: false },
];
