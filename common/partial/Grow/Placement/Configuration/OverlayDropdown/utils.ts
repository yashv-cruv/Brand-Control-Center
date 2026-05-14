/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable no-restricted-syntax */
/* eslint-disable guard-for-in */
/* eslint-disable no-continue */
type Data = {
	onTop: Record<string, any>;
	onBottom: Record<string, any>;
	outsideBottom: Record<string, any>;
};

type Result = {
	onTop: Record<string, any>;
	onBottom: Record<string, any>;
	outsideBottom: Record<string, any>;
};

// Function to check and process nested objects
const processNestedObject = (nestedObject: Record<string, any>): Record<string, any> => {
	const result: Record<string, any> = {};
	let hasTrueValue = false;

	// Iterate through the nested object
	for (const key in nestedObject) {
		const value = nestedObject[key];

		// Skip the key if the value is null or false
		if (value === null || value === false) {
			continue;
		}

		// If the value is true, add it to the result
		if (value === true) {
			result[key] = value;
			hasTrueValue = true;
		} else if (typeof value === 'object' && value !== null) {
			// If the value is an object, recurse and process it
			const nestedResult = processNestedObject(value);
			if (Object.keys(nestedResult).length > 0) {
				result[key] = nestedResult;
				hasTrueValue = true;
			}
		} else {
			// If the value is neither false nor null, keep it
			result[key] = value;
		}
	}

	// If no true values were found, return an empty object
	return hasTrueValue ? result : {};
};

// Function to process sections like onTop, onBottom, outsideBottom
export const processSection = (section: Record<string, any>): Record<string, any> => {
	const result: Record<string, any> = {};

	// Iterate through the section
	for (const key in section) {
		const value = section[key];

		// Skip keys that have null or false values
		if (value === null || value === false) {
			continue;
		}

		// If the value is an object, process it (check for socialInteractionCounts-like objects)
		if (typeof value === 'object' && value !== null) {
			// Check if the object has at least one `true` value, if so, keep it
			const hasTrueValue = Object.values(value).some((val) => val === true);

			if (hasTrueValue) {
				// Keep the entire object if it has at least one `true` value
				result[key] = value;
			}
			// If the object has no `true` values, it will be excluded automatically
			continue;
		}

		// Process other values if not a nested object
		if (typeof value === 'object' && value !== null) {
			const processedObject = processNestedObject(value);
			if (Object.keys(processedObject).length > 0) {
				result[key] = processedObject; // Keep the object if it has valid values
			}
		} else {
			// Keep non-false, non-null values
			result[key] = value;
		}
	}

	return result;
};

// Function to process data and return sections
export const processData = (data: Data): Result => {
	// Process each section separately
	const processedOnTop = processSection(data.onTop);
	const processedOnBottom = processSection(data.onBottom);
	const processedOutsideBottom = processSection(data.outsideBottom);

	// Return the result as separate sections
	return {
		onTop: processedOnTop,
		onBottom: processedOnBottom,
		outsideBottom: processedOutsideBottom,
	};
};

export const getValidKeys = (obj: { [key: string]: any }): string[] => {
	const validKeys: string[] = [];

	Object.keys(obj).forEach((key) => {
		const value = obj[key];

		if (typeof value === 'boolean' && value === true) {
			validKeys.push(key);
		}

		if (typeof value === 'string') {
			validKeys.push(key);
		}

		if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
			const allFalseOrNull = Object.values(value).every((v) => v === false || v === null);

			if (!allFalseOrNull) {
				validKeys.push(key);
			}
		}
	});

	return validKeys;
};
