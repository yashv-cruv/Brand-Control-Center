import type { TGetListsRes, TGetListLinksRes } from '@lib/api/manage-links';
import { TPaginationConfig } from '@type/common/pagination-config-type';

export type TListVariant = 'all' | 'blocked' | 'blocked-domains' | 'custom';

export type TLinkAction =
	| 'delete'
	| 'block'
	| 'unblock'
	| 'bulk-delete'
	| 'bulk-block'
	| 'bulk-unblock'
	| 'unblock-domain'
	| 'bulk-unblock-domain'
	| 'edit'
	| 'cancel'
	| 'edit-link';

export type TListsItem = TGetListsRes[number];
export type TLists = TListsItem[];

export type TLink = TGetListLinksRes['links'][number];

export type TPagination = Omit<TPaginationConfig, 'startDate' | 'endDate' | 'filters'> & {
	filters: string[];
	selectedItem: TListsItem | null;
	sidebarQueryString: string;
	selectedBlockedTab: 'blocked-links' | 'blocked-domains' | null;
};
