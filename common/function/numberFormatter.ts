export function formatNumberCompact(number: number) {
	if (number >= 1e9) {
		return `${(number / 1e9).toFixed(1)}B`; // Billions (B)
	}
	if (number >= 1e6) {
		return `${(number / 1e6).toFixed(1)}M`; // Millions (M)
	}
	if (number >= 1e3) {
		return `${(number / 1e3).toFixed(1)}K`; // Thousands (K)
	}
	return number.toString(); // If it's less than 1000, return the number as is
}
