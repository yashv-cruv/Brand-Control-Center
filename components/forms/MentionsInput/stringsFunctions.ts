type ParsedObject = {
	id: string;
	display: string;
};

// Updated version of the newParseString function which commented below now this function supports [Mention, URL]
export function newParseString(inputString: string): (string | ParsedObject)[] {
	const objectPattern = /{id:\s*([^,]+),\s*display:\s*([^}]+)}/g;
	// eslint-disable-next-line no-useless-escape
	const urlPattern = /(https?:\/\/[a-zA-Z0-9-._~:\/?#[\]@!$&'()*+,;=]+)/g;

	// Initialize an array to store the parsed results
	// eslint-disable-next-line prefer-const
	let parsedResults: (string | ParsedObject)[] = [];

	// Track the current position in the input string
	let currentIndex = 0;

	// Match objects within the input string
	let objectMatch: RegExpExecArray | null;
	// eslint-disable-next-line no-cond-assign
	while ((objectMatch = objectPattern.exec(inputString)) !== null) {
		// Extract and push the substring before the current match
		if (objectMatch.index > currentIndex) {
			const precedingSubstring = inputString.substring(currentIndex, objectMatch.index);
			let urlMatch: RegExpExecArray | null;
			let substringIndex = 0;

			// Check for URLs within the substring
			// eslint-disable-next-line no-cond-assign
			while ((urlMatch = urlPattern.exec(precedingSubstring)) !== null) {
				if (urlMatch.index > substringIndex) {
					parsedResults.push(
						precedingSubstring.substring(substringIndex, urlMatch.index),
					);
				}
				// @ts-ignore
				parsedResults.push({ url: urlMatch[0], text: urlMatch[0] });
				substringIndex = urlPattern.lastIndex;
			}
			if (substringIndex < precedingSubstring.length) {
				parsedResults.push(precedingSubstring.substring(substringIndex));
			}
		}

		// Identify key type and adjust text if needed
		let identifierKey = 'id';
		let displayText = objectMatch[2];
		if (objectMatch[1].endsWith('-member')) {
			identifierKey = 'member_id';
		} else if (objectMatch[1].endsWith('-community')) {
			identifierKey = 'community_id';
			displayText = displayText.replace(/^@/, ''); // Remove "@" if key is community_id
		}

		// Push the parsed object into the results array
		parsedResults.push({
			[identifierKey]: objectMatch[1].replace(/-member|-community$/, ''),
			// @ts-ignore
			text: displayText,
		});

		// Update currentIndex to the end of the current match
		currentIndex = objectPattern.lastIndex;
	}

	// Add any remaining string after the last matched object
	if (currentIndex < inputString.length) {
		const remainingSubstring = inputString.substring(currentIndex).trim();
		let urlMatch: RegExpExecArray | null;
		let remainingIndex = 0;

		// Check for URLs in the remaining string
		// eslint-disable-next-line no-cond-assign
		while ((urlMatch = urlPattern.exec(remainingSubstring)) !== null) {
			if (urlMatch.index > remainingIndex) {
				parsedResults.push(remainingSubstring.substring(remainingIndex, urlMatch.index));
			}
			// @ts-ignore
			parsedResults.push({ url: urlMatch[0], text: urlMatch[0] });
			remainingIndex = urlPattern.lastIndex;
		}
		if (remainingIndex < remainingSubstring.length) {
			parsedResults.push(remainingSubstring.substring(remainingIndex));
		}
	}

	return parsedResults;
}

function isValidUrl(str: string): boolean {
	return str.startsWith('http://') || str.startsWith('https://') || str.startsWith('www.');
}

function isValidJson(str: string): boolean {
	try {
		JSON.parse(str);
		return true;
	} catch {
		console.error('Error JSON for post description details', str);
		return false;
	}
}

export function arrayOfStringToString(inputArray: any) {
	// validate to JSON
	if (!isValidJson(inputArray)) return '';

	return JSON.parse(inputArray)
		.map((item: any) => {
			if (typeof item === 'string') {
				return item; // Return the string as is
				// Check is url if url it should return only string
				// eslint-disable-next-line no-else-return
			} else if (item !== null && typeof item === 'object' && isValidUrl(item?.text)) {
				return item.text;
			} else if (typeof item === 'object' && item !== null) {
				const idKey = item.member_id ? 'member_id' : 'community_id'; // Determine the key type
				const idValue = item[idKey]; // Get the corresponding ID value
				const newId = `${idValue}-${idKey.split('_')[0]}`; // Create new ID format
				return `{id: ${newId}, display: ${
					!item.text?.startsWith('@') ? `@${item.text}` : item.text
				}}`; // Return in desired format
			}
			return ''; // Return an empty string for any other type
		})
		.join(''); // Join all elements into a single string
}

// PASS JSON STRING IN ARGUMENT IT WILL RETURN SIMPLE STRING WITH SOME MODIFICATION
export function convertToSimpleString(inputArray: any) {
	try {
		// If it's already an array
		if (Array.isArray(inputArray)) {
			return inputArray
				.map((item: any) => (typeof item === 'string' ? item : item?.text || ''))
				.join('');
		}

		// Try to parse JSON string
		const parsed = JSON.parse(inputArray);
		if (Array.isArray(parsed)) {
			return parsed
				.map((item: any) => (typeof item === 'string' ? item : item?.text || ''))
				.join('');
		}

		// If parsing doesn’t yield an array, return the raw string
		if (typeof inputArray === 'string') {
			return inputArray;
		}

		return '';
	} catch {
		// Not a JSON string, return as-is
		return typeof inputArray === 'string' ? inputArray : '';
	}
}

// Identify and replace URLs in the input string with anchor tags for clickable links
export function wrapUrlsInAnchorTag(text: string) {
	if (!text) return '';

	const regexForUrls = /(?:https?:\/\/)?(?:www\.)?[\w-]+(\.[\w-]+)+(\/[^\s]*)?/g;
	return text.replace(
		regexForUrls,
		(url: string) => `<a href="${url}" class="text-decoration-none" target="_blank">${url}</a>`,
	);
}
