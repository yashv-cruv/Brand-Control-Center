export type QueryFilter<T> = {
	default: T;
	parse: (value: string | string[] | undefined) => T;
	serialize: (value: T) => string | undefined;
};

export type QueryFilterSchema = Record<string, QueryFilter<any>>;

export type ParsedFilters<S extends QueryFilterSchema> = {
	[K in keyof S]: S[K]['default'];
};
