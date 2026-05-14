import type { TListsItem, TListVariant } from './types';

export function identifyVariant(item: TListsItem): TListVariant {
	if (!item) return 'custom';

	if (item.is_default && item.name === 'Global Block List') {
		return 'blocked';
	}
	if (item.is_default && item.name === 'Blocked Domains') {
		return 'blocked-domains';
	}
	if (item.is_default) {
		return 'all';
	}
	return 'custom';
}
