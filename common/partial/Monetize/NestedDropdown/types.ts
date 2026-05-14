export type SelectionItem = {
	id: string;
	name: string;
	avatarImage: string;
	parentId: string;
};

export type Parent = Omit<SelectionItem, 'parentId'>;
export type Child = Omit<SelectionItem, 'avatarImage'>;

export type SelectionState = {
	selectedParents: Parent[];
	selectedChildren: Child[];
	childrenByParent: { [parentId: string]: Child[] };
};

export type FetchDataParams = {
	page: number;
	query: string;
	signal: AbortSignal;
	parentIds: string[];
};

export type NestedDropdownProps = {
	label: string;
	state: SelectionState;
	setState: React.Dispatch<React.SetStateAction<SelectionState>>;
	fetchItems: (arg: Partial<Omit<FetchDataParams, 'parentIds'>>) => Promise<Parent[]>;
	fetchChildren?: (arg: Partial<FetchDataParams>) => Promise<Child[]>;
	triggerApiOnOpen?: boolean;
	hasNestedDropdown?: boolean;
	apiSupportsPagination?: boolean;
	fetchDataOnMount?: boolean;
	options?: { childMenuPlacement: 'right' | 'bottom' };
};

export type DropdownProps = {
	title: string;
	selectedItems: Parent[];
	onClick: () => void;
};

export type ListItemProps = {
	id: string;
	title: string;
	checked: boolean;
	avatarImage?: { url: string; alt: string };
	onChange: (checked: boolean) => void;
	handleOpenChild?: () => void;
	hasNestedDropdown?: boolean;
	isLoading?: boolean;
};

type RequiredKeys = Pick<SelectionItem, 'id' | 'name'>;
type OptionalKeys = Partial<Pick<SelectionItem, 'avatarImage' | 'parentId'>>;

export type ParsedDropdownKeys = RequiredKeys & OptionalKeys;
