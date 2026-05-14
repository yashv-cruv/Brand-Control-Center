import { TPaginationConfig } from '@type/common/pagination-config-type';
import { IBrand, ICommunity, IGroup, IOwner } from '../type';

export type TPagination = Omit<
	TPaginationConfig,
	'startDate' | 'endDate' | 'sortBy' | 'sortDir'
> & {
	startDate: string | undefined;
	endDate: string | undefined;
	sortBy: string | null;
	sortDir: 'asc' | 'desc' | null;
	view: 'list' | 'grid';
} & Required<{
		filters: {
			communities: ICommunity[];
			groups: IGroup[];
			owners: IOwner[];
			brands: IBrand[];
			monetizations: string[];
		};
	}>;

export type TFetchPostsPayload = {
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
	group_ids?: string[];
	monetizations?: string[];
	// query_link?: string
};
