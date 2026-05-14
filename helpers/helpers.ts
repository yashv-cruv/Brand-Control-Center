import { createCipheriv } from 'crypto';

export function test() {
	return null;
}

export function getOS() {
	// @ts-ignore
	const { userAgent } = typeof window !== 'undefined' && window.navigator;
	// @ts-ignore
	const { platform } = typeof window !== 'undefined' && window.navigator;
	const macosPlatforms = ['Macintosh', 'MacIntel', 'MacPPC', 'Mac68K'];
	const windowsPlatforms = ['Win32', 'Win64', 'Windows', 'WinCE'];
	const iosPlatforms = ['iPhone', 'iPad', 'iPod'];
	let os = null;

	if (macosPlatforms.indexOf(platform) !== -1) {
		os = 'MacOS';
	} else if (iosPlatforms.indexOf(platform) !== -1) {
		os = 'iOS';
	} else if (windowsPlatforms.indexOf(platform) !== -1) {
		os = 'Windows';
	} else if (/Android/.test(userAgent)) {
		os = 'Android';
	} else if (!os && /Linux/.test(platform)) {
		os = 'Linux';
	}

	// @ts-ignore
	if (typeof document !== 'undefined') {
		document.documentElement.setAttribute('os', os ?? '');
	}
	return os;
}

export const hasNotch = () => {
	/**
	 * For storybook test
	 */
	const storybook =
		typeof window !== 'undefined' ? window.location !== window.parent.location : '';
	// @ts-ignore
	const iPhone =
		typeof window !== 'undefined'
			? // @ts-ignore
				/iPhone/.test(navigator.userAgent) && !window?.MSStream
			: '';
	const aspect = typeof window !== 'undefined' ? window.screen.width / window.screen.height : 0;
	const aspectFrame = typeof window !== 'undefined' ? window.innerWidth / window.innerHeight : 0;
	return (
		(iPhone && aspect.toFixed(3) === '0.462') ||
		(storybook && aspectFrame.toFixed(3) === '0.462')
	);
};

export const mergeRefs = (refs: any[]) => {
	return (value: any) => {
		refs.forEach((ref) => {
			if (typeof ref === 'function') {
				ref(value);
			} else if (ref != null) {
				ref.current = value;
			}
		});
	};
};

export const randomColor = () => {
	const colors = ['primary', 'secondary', 'success', 'info', 'warning', 'danger'];

	const color = Math.floor(Math.random() * colors.length);

	return colors[color];
};

export const priceFormat = (price: number) => {
	return price?.toLocaleString('en-US', {
		style: 'currency',
		currency: 'USD',
	});
};

export const average = (array: any[]) => array.reduce((a, b) => a + b) / array.length;

export const percent = (value1: number, value2: number) =>
	Number(((value1 / value2 - 1) * 100).toFixed(2));

export const getFirstLetter = (text: string, letterCount = 2): string =>
	// @ts-ignore
	text
		.toUpperCase()
		.match(/\b(\w)/g)
		.join('')
		.substring(0, letterCount);

export const debounce = (func: (arg0: any) => void, wait = 1000) => {
	let timeout: string | number | NodeJS.Timeout | undefined;

	return function executedFunction(...args: any[]) {
		const later = () => {
			clearTimeout(timeout);
			// @ts-ignore
			func(...args);
		};

		clearTimeout(timeout);
		timeout = setTimeout(later, wait);
	};
};

export const pathRetouch = (path?: string): string => {
	if (path === '/') return '/';
	return `/${path}`;
};

export const pathToRoute = (path: string): string => {
	if (path === '/') return '/';
	if (path?.length > 1 && path?.substring(1, 0) === '/') return path?.substring(1, path?.length);
	return path;
};

export function encryptText(text: string, appendString: boolean) {
	// Extracting common variables
	const iv = Buffer.from(process.env.NEXT_PUBLIC_AES_IV);
	const key = Buffer.from(process.env.NEXT_PUBLIC_AES_KEY);

	// Appending secret string if needed
	const textToEncrypt = appendString ? text + process.env.NEXT_PUBLIC_SECRET_STRING : text;

	// Creating Cipher
	const cipher = createCipheriv('aes-256-cbc', key, iv);

	// Updating encrypted text
	let encrypted = cipher.update(Buffer.from(textToEncrypt));
	encrypted = Buffer.concat([encrypted, cipher.final()]);

	// Returning base64 encoded encrypted text
	return encrypted.toString('base64');
}

export function formatTime(seconds: number, unit?: boolean) {
	const hrs = Math.floor(seconds / 3600);
	const mins = Math.floor((seconds % 3600) / 60);
	const secs = seconds % 60;

	const formattedHours = hrs > 0 ? `${hrs}:` : '';
	const formattedMinutes = mins < 10 ? `0${mins}` : mins;
	const formattedSeconds = secs < 10 ? `0${secs}` : secs;

	let result = `${formattedHours}${formattedMinutes}:${formattedSeconds}`;

	if (unit) {
		if (hrs > 0) {
			result += ' hours';
		} else if (mins > 0) {
			result += ' minutes';
		} else {
			result += ' seconds';
		}
	}

	return result;
}

export function truncateEmail(email: string, maxLength: number): string {
	if (email.length <= maxLength) {
		return email;
	}

	const [localPart, domainPart] = email.split('@');
	if (!domainPart) {
		// In case the email doesn't have a valid format
		return email;
	}

	const truncatedLocalPart = localPart.slice(0, maxLength - domainPart.length - 3);
	return `${truncatedLocalPart}...@${domainPart}`;
}

export const bytesToKbMb = (bytes: number) => {
	const kb = bytes / 1024;
	const mb = kb / 1024;
	return mb >= 1 ? `${mb.toFixed(2)} MB` : `${kb.toFixed(2)} KB`;
};

/**
 * Format numbers for display with K, M, B abbreviations
 * @param num - The number to format
 * @param decimals - Number of decimal places (default: 1)
 * @returns Formatted string (e.g., 1.2K, 2.5M, 1.1B)
 */
export const formatLargeNumber = (num: number, decimals: number = 1): string => {
	if (num < 1000) {
		return num.toString();
	}

	const units = ['', 'K', 'M', 'B', 'T'];
	const unitIndex = Math.floor(Math.log10(Math.abs(num)) / 3);
	const scaledNum = num / 1000 ** unitIndex;

	// Remove unnecessary decimals (e.g., 1.0K becomes 1K)
	const formatted = scaledNum % 1 === 0 ? scaledNum.toString() : scaledNum.toFixed(decimals);

	return formatted + units[unitIndex];
};

/**
 * Formats a given number into USD currency format.
 */
export const USDformatCurrency = (amount: number): string => {
	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD',
		maximumFractionDigits: 2,
	}).format(amount);
};

/**
 * Extracts hashtags from a string and returns them as a comma-separated string.
 * Removes the '#' symbol from each tag.
 * @param str - The input string containing hashtags
 * @returns Comma-separated string of tags without '#', or empty string if no tags found
 * @example
 * splitStringByHash("Hello #world #test") // Returns "world,test"
 */
export const splitStringByHash = (str: string): string | null => {
	const tags = str
		.split(' ')
		.filter((subStr) => subStr.startsWith('#'))
		.map((subStr) => subStr.slice(1));

	if (tags.length > 0) {
		return tags.join(',');
	}

	return null;
};

/**
 * Formats a scheduled post date/time string for UI display
 * Shows both the local timezone date and the originally saved timezone date
 *
 * @param {string} dateTime - ISO 8601 date string in UTC (e.g., "2026-02-06T05:55:00.000Z")
 * @param {string} timeZone - Timezone string (e.g., "GMT+4:00, Dubai")
 * @returns {string} Formatted string for UI display
 *
 * Example:
 * formatScheduledPostDate("2026-02-06T05:55:00.000Z", "GMT+4:00, Dubai")
 * Returns: "This post is scheduled to publish on 06 Feb 2026 at 9:55 AM (06 Feb 2026 at 9:55 AM GMT+4:00, Dubai)"
 */
export function formatScheduledPostDate(dateTime: string, timeZone: string) {
	try {
		// Parse the UTC date
		const utcDate = new Date(dateTime);

		if (Number.isNaN(utcDate.getTime())) {
			throw new Error('Invalid date format');
		}

		// Extract timezone offset and location from timeZone string
		// Expected format: "GMT+4:00, Dubai" or "GMT-5:00, New York"
		const timezoneMatch = timeZone.match(/GMT([+-]\d{1,2}:\d{2}),\s*(.+)/);

		if (!timezoneMatch) {
			throw new Error('Invalid timezone format');
		}

		const [, gmtOffset] = timezoneMatch;

		// Convert GMT offset to minutes (e.g., "+4:00" -> 240, "-5:30" -> -330)
		const offsetMatch = gmtOffset.match(/([+-])(\d{1,2}):(\d{2})/);

		if (!offsetMatch) {
			throw new Error('Invalid GMT offset format');
		}

		const [, sign, offsetHours, offsetMinutes] = offsetMatch;
		const totalOffsetMinutes =
			(parseInt(offsetHours, 10) * 60 + parseInt(offsetMinutes, 10)) *
			(sign === '+' ? 1 : -1);

		// Calculate the saved timezone date
		const savedTimezoneDate = new Date(utcDate.getTime() + totalOffsetMinutes * 60 * 1000);

		// Format date as "DD MMM YYYY" using UTC values
		const formatDateUTC = (date: Date) => {
			const months = [
				'Jan',
				'Feb',
				'Mar',
				'Apr',
				'May',
				'Jun',
				'Jul',
				'Aug',
				'Sep',
				'Oct',
				'Nov',
				'Dec',
			];
			const day = date.getUTCDate().toString().padStart(2, '0');
			const month = months[date.getUTCMonth()];
			const year = date.getUTCFullYear();
			return `${day} ${month} ${year}`;
		};

		// Format time as "h:mm AM/PM" using UTC values
		const formatTimeUTC = (date: Date) => {
			let hours = date.getUTCHours();
			const minutes = date.getUTCMinutes().toString().padStart(2, '0');
			const ampm = hours >= 12 ? 'PM' : 'AM';
			hours = hours % 12 || 12;
			return `${hours}:${minutes} ${ampm}`;
		};

		// Format date as "DD MMM YYYY" using local timezone
		const formatDateLocal = (date: Date) => {
			const months = [
				'Jan',
				'Feb',
				'Mar',
				'Apr',
				'May',
				'Jun',
				'Jul',
				'Aug',
				'Sep',
				'Oct',
				'Nov',
				'Dec',
			];
			const day = date.getDate().toString().padStart(2, '0');
			const month = months[date.getMonth()];
			const year = date.getFullYear();
			return `${day} ${month} ${year}`;
		};

		// Format time as "h:mm AM/PM" using local timezone
		const formatTimeLocal = (date: Date) => {
			let hours = date.getHours();
			const minutes = date.getMinutes().toString().padStart(2, '0');
			const ampm = hours >= 12 ? 'PM' : 'AM';
			hours = hours % 12 || 12;
			return `${hours}:${minutes} ${ampm}`;
		};

		// Get local timezone date/time (viewer's timezone)
		const localDate = formatDateLocal(utcDate);
		const localTime = formatTimeLocal(utcDate);

		// Get saved timezone date/time (e.g., Dubai time)
		// savedTimezoneDate represents the UTC time + Dubai offset in UTC terms
		const savedDate = formatDateUTC(savedTimezoneDate);
		const savedTime = formatTimeUTC(savedTimezoneDate);

		// Build the final string
		return {
			local: { date: localDate, time: localTime },
			timeZone: { date: savedDate, time: savedTime, timeZone },
		};

		// `This post is scheduled to publish on ${localDate} at ${localTime} (${savedDate} at ${savedTime} ${timeZone})`;
	} catch (error) {
		console.error('Error formatting scheduled post date:', error);
		return 'Invalid date or timezone format';
	}
}

export function convertToUTCISOString(localDateTime: string, timeZone: string) {
	try {
		// Extract timezone offset from timeZone string
		// Expected format: "GMT+4:00, Dubai" or "GMT-5:00, New York"
		const timezoneMatch = timeZone.match(/GMT([+-]\d{1,2}:\d{2}),\s*(.+)/);

		if (!timezoneMatch) {
			throw new Error('Invalid timezone format');
		}

		const [, gmtOffset] = timezoneMatch;

		// Convert GMT offset to minutes (e.g., "+4:00" -> 240, "-5:30" -> -330)
		const offsetMatch = gmtOffset.match(/([+-])(\d{1,2}):(\d{2})/);

		if (!offsetMatch) {
			throw new Error('Invalid GMT offset format');
		}

		const [, sign, offsetHours, offsetMinutes] = offsetMatch;
		const totalOffsetMinutes =
			(parseInt(offsetHours, 10) * 60 + parseInt(offsetMinutes, 10)) *
			(sign === '+' ? 1 : -1);

		// Parse the local date/time string
		// Expected format: "YYYY-MM-DDTHH:mm" or "YYYY-MM-DDTHH:mm:ss"
		const dateMatch = localDateTime.match(
			/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/,
		);

		if (!dateMatch) {
			throw new Error(
				'Invalid date format. Expected format: YYYY-MM-DDTHH:mm or YYYY-MM-DDTHH:mm:ss',
			);
		}

		const [, year, month, day, hour, minute, second = '0'] = dateMatch;

		// Create a date object treating the input as if it were UTC
		// Then subtract the timezone offset to get the actual UTC time
		const localAsUTC = new Date(
			Date.UTC(
				parseInt(year, 10),
				parseInt(month, 10) - 1, // Month is 0-indexed
				parseInt(day, 10),
				parseInt(hour, 10),
				parseInt(minute, 10),
				parseInt(second, 10),
			),
		);

		// Subtract the timezone offset to convert from local time to UTC
		// If timezone is GMT+4:00, we subtract 4 hours (240 minutes)
		// If timezone is GMT-5:00, we add 5 hours (subtract -300 minutes)
		const utcDate = new Date(localAsUTC.getTime() - totalOffsetMinutes * 60 * 1000);

		// Return as ISO string
		return utcDate.toISOString();
	} catch (error) {
		console.error('Error converting to UTC ISO string:', error);
		return null;
	}
}

/**
 * Formats a Date object into 'YYYY-MM-DDTHH:mm' format.
 *
 * @param {Date} date The date object to format. Defaults to the current date/time if not provided.
 * @returns {string} The formatted date and time string.
 */
export function formatDateTimeISOish(date = new Date()) {
	// Helper function to pad single digits with a leading zero
	const pad = (num: number) => num.toString().padStart(2, '0');

	// Get date and time components using local time methods
	const year = date.getFullYear();
	const month = pad(date.getMonth() + 1); // getMonth() is 0-indexed
	const day = pad(date.getDate());
	const hours = pad(date.getHours());
	const minutes = pad(date.getMinutes());

	// Construct the final string
	return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Adjusts an ISO string by a provided GMT offset string.
 * @param {string} isoString - The original ISO date string.
 * @param {string} gmtString - Format: "GMT+/-H:mm" (e.g., "GMT-4:30")
 * @returns {string} - The updated ISO string.
 */
export function convertUTCToTimezone(isoString: string, gmtString: string) {
	const [offset] = gmtString.split(',');

	const date = new Date(isoString);
	const match = offset.match(/GMT([+-])(\d+):?(\d+)?/);

	if (!match) return isoString;

	const sign = match[1] === '+' ? 1 : -1;
	const hours = parseInt(match[2], 10);
	const minutes = parseInt(match[3] || '0', 10);

	// Apply hours with the sign, but ADD minutes as a positive shift
	const hourOffsetMs = hours * 60 * 60 * 1000 * sign;
	const minuteOffsetMs = minutes * 60 * 1000; // Always adding minutes

	const updatedTimestamp = date.getTime() + hourOffsetMs + minuteOffsetMs;

	return new Date(updatedTimestamp).toISOString();
}

// Reformat ISO string to specific format for Input field
export function formatISOString(isoString: string) {
	// Extract the date and time components from the ISO string
	const [datePart, timePart] = isoString.split('T');
	const [year, month, day] = datePart.split('-');
	const [hour, minute] = timePart.split(':');

	// Return the formatted string in the desired format (YYYY-MM-DDTHH:mm)
	return `${year}-${month}-${day}T${hour}:${minute}`;
}

/**
 * Converts a given value to a valid ISO 8601 string.
 *
 * @param value - The input value to convert. Can be a Date object, a date string, a timestamp number, or null/undefined.
 * @returns A valid ISO string if the input can be converted to a valid date; otherwise, undefined.
 *
 * @example
 * dateToISOString(new Date()); // "2026-01-21T12:34:56.789Z"
 * dateToISOString("2026-01-21"); // "2026-01-21T00:00:00.000Z"
 * dateToISOString("invalid"); // undefined
 */
export function dateToISOString(value?: Date | string | number | null): string | undefined {
	if (value == null) return undefined;

	const date = value instanceof Date ? value : new Date(value);

	return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

/**
 * Converts an ISO 8601 string to a human-readable local date string.
 *
 * @param iso - The ISO string to convert.
 * @returns A local date string (e.g., "Tue Jan 21 2026 07:34:56 GMT-0500 (Eastern Standard Time)") if valid; otherwise, undefined.
 *
 * @example
 * isoToLocalDateString("2026-01-21T12:34:56.789Z"); // "Tue Jan 21 2026 07:34:56 GMT-0500 (Eastern Standard Time)"
 * isoToLocalDateString("invalid"); // undefined
 */
export function isoToLocalDateString(iso?: string) {
	if (!iso) return undefined;

	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return undefined;

	return date;
}

/**
 * Triggers a browser file download from a Blob object.
 *
 * This utility creates a temporary object URL for the provided Blob,
 * programmatically clicks a hidden anchor element, and then cleans up
 * the created URL to avoid memory leaks.
 *
 * ⚠️ Must be called on the client side only (uses `window` and `document`).
 *
 * @param blob - The file data to be downloaded
 * @param fileName - Name of the downloaded file (including extension)
 */
export function triggerFileDownload(blob: Blob, fileName: string = 'download'): void {
	const downloadUrl = window.URL.createObjectURL(blob);

	const a = document.createElement('a');
	a.href = downloadUrl;
	a.download = fileName;

	document.body.appendChild(a);
	a.click();

	a.remove();
	window.URL.revokeObjectURL(downloadUrl);
}

/**
 * Validates and normalizes a URL by ensuring it has a proper protocol.
 *
 * If the URL lacks a protocol (http://, https://, ftp://, etc.), https:// is prepended.
 * Returns an empty string if the input is null/undefined.
 *
 * @param url - The URL string to validate
 * @returns The validated and normalized URL with protocol
 *
 * @example
 * getProperUrl("example.com"); // "https://example.com"
 * getProperUrl("http://example.com"); // "http://example.com"
 * getProperUrl("https://example.com"); // "https://example.com"
 * getProperUrl(""); // ""
 */
export function getProperUrl(url: string | undefined): string {
	if (!url) return '';

	// Check if URL already has a protocol
	if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(url)) {
		return url;
	}

	// Add https:// if no protocol is present
	return `https://${url}`;
}
// Returns the ordinal representation of a number (e.g., 1 -> "1st", 2 -> "2nd", 3 -> "3rd", 4 -> "4th")
export function getOrdinal(n: number) {
	// Suffix array: index maps to ordinal suffix
	// 0 -> "th", 1 -> "st", 2 -> "nd", 3 -> "rd"
	const s = ['th', 'st', 'nd', 'rd'];

	// Get last two digits of the number (used to handle special cases like 11, 12, 13)
	const v = n % 100;

	// Determine correct suffix:
	// (v - 20) % 10 handles most cases (21st, 22nd, 23rd, etc.)
	// s[v] handles special cases (1st, 2nd, 3rd, 11th, 12th, 13th)
	// fallback to "th" for all other numbers
	return `${n} ${s[(v - 20) % 10] || s[v] || s[0]}`;
}
