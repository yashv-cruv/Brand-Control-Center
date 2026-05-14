/**
 * Converts a file size in bytes into a human-readable string.
 * - For sizes under 1 MB, returns the value in KB (rounded to 2 decimals).
 * - For sizes from 1 MB up to 1 GB, returns the value in MB (rounded to 2 decimals).
 * - For sizes 1 GB and above, returns the value in GB (rounded to 2 decimals).
 *
 * @param bytes - The file size in bytes.
 * @returns A formatted string representing the size in KB, MB, or GB, or null for invalid input.
 */

export function formatFileSize(bytes: number) {
	if (!bytes || typeof bytes !== 'number') return null;

	if (bytes < 1024 * 1024) {
		return `${(bytes / 1024).toFixed(2)} KB`;
	}
	if (bytes < 1024 * 1024 * 1024) {
		return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
	}
	return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

/**
 * Converts a given number of bytes to megabytes (MB).
 *
 * @param {number} bytes - The number of bytes to convert.
 * @param {number} [decimalPlaces=2] - The number of decimal places to round the result to (default is 2).
 * @returns {number} - The equivalent size in megabytes, rounded to the specified decimal places.
 *
 * The function performs the conversion by dividing the input byte value by 1024 * 1024,
 * as there are 1024 bytes in a kilobyte and 1024 kilobytes in a megabyte.
 * It also handles the edge case where the input is 0 bytes, returning 0.
 */

export function bytesToMB(bytes: number | undefined, decimalPlaces = 2): number {
	if (!bytes || typeof bytes !== 'number' || bytes === 0) return 0; // Handle the case of zero bytes

	const megabyteConversionFactor = 1024 * 1024; // 1 MB = 1024 * 1024 bytes
	const megabytes = bytes / megabyteConversionFactor;

	return parseFloat(megabytes.toFixed(decimalPlaces));
}
