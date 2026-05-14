type NestedObject = Record<string, any>;
type FlattenObject = Record<string, any>;
type DefaultValues = Record<string, any>;

/**
 * Flattens a nested object into a single-level object with double-underscore(__) keys.
 *
 * Example:
 * Default values (optional):
 * { "abc__xyz": 1, "abc__def": "default" }
 *
 * Input (nested object):
 * { "abc": { "xyz": 9, "def": "value" } }
 *
 * Output (flattened object):
 * { "abc__xyz": 9, "abc__def": "value" }
 *
 * If a key is missing in the nested object, the function assigns a default value
 * from the provided defaultValues object if available.
 *
 * @param nestedObj - The nested object to flatten.
 * @param parentKey - The parent key used for recursion (default is an empty string).
 * @param defaultValues - An optional object containing default values.
 * @returns A flattened object with double-underscores(__) keys.
 */

const flattenObject = (
	nestedObj: NestedObject,
	parentKey = '',
	defaultValues: DefaultValues = {},
): FlattenObject => {
	return Object.entries(nestedObj).reduce((acc, [key, value]) => {
		const newKey = parentKey ? `${parentKey}__${key}` : key;
		if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
			Object.assign(acc, flattenObject(value, newKey, defaultValues));
		} else {
			acc[newKey] = value ?? defaultValues[newKey] ?? { [newKey]: {} };
		}
		return acc;
	}, {} as FlattenObject);
};

/**
 * Converts a flattened object with double-underscores(__) keys back into a nested object.
 *
 * Example:
 * Input (flattened object):
 * { "abc__xyz": 9, "abc__def": "value" }
 *
 * Output (nested object):
 * { "abc": { "xyz": 9, "def": "value" } }
 *
 * @param flatObj - The flattened object to unflatten.
 * @returns A nested object reconstructed from the flattened structure.
 */

const unflattenObject = (flatObj: FlattenObject): NestedObject => {
	return Object.entries(flatObj).reduce((acc, [key, value]) => {
		const keys = key.split('__');
		keys.reduce((nested, part, index) => {
			if (index === keys.length - 1) {
				nested[part] = value;
			} else if (!nested[part]) nested[part] = {};
			return nested[part];
		}, acc);
		return acc;
	}, {} as NestedObject);
};

export { flattenObject, unflattenObject };
