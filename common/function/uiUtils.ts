/**
 * UI utility functions for styling and visual elements
 */

/**
 * Returns CSS classes for confidence level styling based on confidence score
 * @param confidence - Confidence score (0-100)
 * @returns CSS class string for styling confidence badges
 */
export const getConfidenceClass = (confidence: number): string => {
	const roundedConfidence = Math.round(confidence);
	if (roundedConfidence > 95) {
		return 'bg-rico-200 text-rico-900 border border-rico-500';
	}

	if (roundedConfidence >= 90 && roundedConfidence <= 95) {
		return 'bg-malachite-200 text-malachite-900 border border-malachite-500';
	}

	if (roundedConfidence >= 0 && roundedConfidence < 90) {
		return 'bg-flamingo-200 text-flamingo-900 border border-flamingo-500';
	}

	return '';
};
