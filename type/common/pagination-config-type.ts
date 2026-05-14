import { ICommunity, IGroup, IOwner, IBrand } from '@common/partial/Manage/type';
import { TDateRange } from '@common/partial/Moderators/type';

export type TPaginationConfig = {
	pageNo: number;
	limit: number;
	// Todo: Change this defined each keys to string
	sortBy:
		| 'loop'
		| 'community'
		| 'leader'
		| 'date_created'
		| 'members'
		| 'subscribers'
		| 'posts'
		| null;
	sortDir: 'asc' | 'desc' | null;
	queryString: string;
	startDate?: TDateRange['startDate'];
	endDate?: TDateRange['endDate'];
	filters?: {
		communities?: ICommunity[];
		groups?: IGroup[];
		owners?: IOwner[];
		brands?: IBrand[];
		monetizations: string[];
		[key: string]: any;
	};
};
