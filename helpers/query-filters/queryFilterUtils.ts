export const parseQueryBySchema = <S extends Record<string, any>>(
	query: Record<string, any>,
	schema: S,
) => {
	const result: Record<string, any> = {};

	Object.keys(schema).forEach((key) => {
		result[key] = schema[key].parse(query[key]);
	});

	return result;
};

export const serializeBySchema = <S extends Record<string, any>>(
	filters: Partial<Record<keyof S, any>>,
	schema: S,
) => {
	const query: Record<string, string> = {};

	Object.keys(filters).forEach((key) => {
		const serialized = schema[key].serialize(filters[key]);
		if (serialized !== undefined) {
			query[key as string] = serialized;
		}
	});

	return query;
};
