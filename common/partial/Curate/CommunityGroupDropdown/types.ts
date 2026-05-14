export type Community = {
	value: string;
	label: string;
	children: Group[];
	handle: string;
	isNew: boolean;
	dp: string;
	type: number;
	destinationBrand?: {
		id: number;
		name: string;
		logo: string;
	};
};

export type Group = {
	value: string;
	label: string;
	isNew: boolean;
};

export type TChildItem = { value: string; label: string };
export type TSelectedItems = { [key: string]: TChildItem[] };
export type TPillSelections = { communities: TChildItem[]; groups: TChildItem[] };

export type TDropdownProps = {
	defaultCommunityId?: string;
	defaultGroupId?: string;
	defaultSelectedItems?: TSelectedItems;
	hasPermission: boolean;
	handleSelectCommunity: (items: TChildItem[]) => void;
	handleSelectGroup: (items: TChildItem[]) => void;
	isValid?: boolean;
	options?: {
		hiddenCountSuffix?: string;
		menu?: {
			showCTAButton?: boolean; // To show cta button on bottom
			showSearchBar?: boolean; // To show searchbar
			showItemCountWithLabel?: boolean; // To show below searchbar items count with label
		};
		showConnectorIcon?: boolean; // To show arrow icon between two fields
	};
};

export type TDropdownMenuProps = {
	items: Community[];
	selectedItems: TSelectedItems;
	open: boolean;
	isListScrollable?: boolean;
	isFetchingChildren?: boolean;
	onSelectParent: (value: Community, selectToAllChildren: boolean) => void;
	onParentCtaClick: () => void;
	onChildCtaClick: (community?: Community) => void;
	updateSelection: (items: TSelectedItems) => void;
	options?: {
		showItemCountWithLabel?: boolean;
		showSearchBar?: boolean;
		showCTAButton?: boolean;
	};
	handleGroupParams?: (parentId: string, page: number, search: string) => void;
	isOpenOption?: 'top' | 'bottom';
};
