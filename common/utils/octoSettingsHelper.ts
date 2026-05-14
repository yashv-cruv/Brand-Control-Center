/**
 * Helper utilities for Octo Settings
 * Ensures backward compatibility with existing embeds/placements that don't have octo_settings
 */

export interface OctoSettings {
	content_order: string[];
}

/**
 * Normalizes octo_settings to ensure backward compatibility
 * Always includes 'agent_text' as it's mandatory
 *
 * @param octo_settings - The octo_settings object from embed/placement
 * @returns Normalized OctoSettings with agent_text guaranteed
 */
export const normalizeOctoSettings = (octo_settings?: any): OctoSettings => {
	// If no octo_settings at all, return default
	if (!octo_settings) {
		return {
			content_order: ['agent_text'],
		};
	}

	// If octo_settings exists but no content_order, return default
	if (!octo_settings.content_order || !Array.isArray(octo_settings.content_order)) {
		return {
			...octo_settings,
			content_order: ['agent_text'],
		};
	}

	// If content_order exists but doesn't include agent_text, add it at the beginning
	const content_order = octo_settings.content_order;
	if (!content_order.includes('agent_text')) {
		return {
			...octo_settings,
			content_order: ['agent_text', ...content_order],
		};
	}

	// Already valid
	return octo_settings;
};

/**
 * Validates if a content_order array is valid
 *
 * @param content_order - The content_order array to validate
 * @returns true if valid, false otherwise
 */
export const isValidContentOrder = (content_order: string[]): boolean => {
	if (!Array.isArray(content_order)) return false;
	if (!content_order.includes('agent_text')) return false;

	const validTypes = ['agent_text', 'koah_ads', 'videos', 'inventory'];
	return content_order.every((item) => validTypes.includes(item));
};

/**
 * Gets the default octo_settings
 *
 * @returns Default OctoSettings object
 */
export const getDefaultOctoSettings = (): OctoSettings => {
	return {
		content_order: ['agent_text'],
	};
};
