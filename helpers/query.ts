import { sortByKeyRegex, stringRegex } from '@lib/regex';

/**
 * Parses a string into a boolean value.
 *
 * Only the exact string `"true"` is treated as `true`.
 * Any other value (including `"false"`, empty string, or undefined)
 * will return the provided default value, or `false` if no default is given.
 *
 * @param value - The string value to parse.
 * @param defaultValue - Optional fallback boolean value.
 * @returns A boolean result based on the input or default.
 */
export function booleanParser(value: string, defaultValue?: boolean) {
	if (!value || value !== 'true') {
		return defaultValue ?? false;
	}
	return Boolean(value);
}

/**
 * Parses a string into a number.
 *
 * If the string cannot be converted to a valid number (`NaN`),
 * the provided default value is returned instead.
 *
 * @param value - The string value to parse.
 * @param defaultValue - Fallback value returned when parsing fails.
 * @returns A number if parsing succeeds, otherwise the default value.
 */
export function numberParser(value: string, defaultValue: number | undefined | null) {
	const parsed = Number(value);

	if (Number.isNaN(parsed)) {
		return defaultValue;
	}
	return parsed;
}

/**
 * Extracts a brand ID from a URL path.
 *
 * The function supports paths with or without a leading slash.
 * It takes the first non-empty segment of the path and checks
 * whether it represents a valid number. If so, the segment is
 * returned as a string; otherwise, `null` is returned.
 *
 * @param path - The URL path containing the brand ID.
 * @returns The extracted brand ID as a string, or `null` if invalid.
 */
export function extractBrandId(path: string): string | null {
	const [first, second] = path.split('/');
	const brandId = first || second; // If start with slash or without slash brand-id
	return numberParser(brandId, undefined) ? brandId : null;
}

/**
 * Validates a sort-by parameter.
 *
 * Ensures the provided value exists and matches the allowed format.
 * Returns the original value when valid, otherwise `null`.
 *
 * @param sortBy - The sort-by parameter to validate.
 * @returns The validated sort-by value, or `null` if invalid.
 */
export function validateSortBy(sortBy: string, defaultValue?: string | null) {
	if (!sortBy || !sortByKeyRegex.test(sortBy)) {
		return defaultValue ?? null;
	}
	return sortBy;
}

/**
 * Validates a sort direction value.
 *
 * Allows only "asc" or "desc" as valid inputs.
 * Returns the value when valid, otherwise `null`.
 *
 * @param sortDir - The sort direction to validate.
 * @returns The validated sort direction or `null` if invalid.
 */
export function validateSortDir(sortDir: string, defaultValue?: 'asc' | 'desc' | null) {
	if (!sortDir || !stringRegex.test(sortDir)) {
		return defaultValue ?? null;
	}

	if (sortDir !== 'asc' && sortDir !== 'desc') {
		return defaultValue ?? null;
	}

	return sortDir;
}
