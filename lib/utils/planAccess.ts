import { PlanAccessDisplayMap, PlanAccessType } from '@type/common/subscription';

// Mapping of plan access types to display strings
export const planAccessDisplayMap: PlanAccessDisplayMap = {
	generate_ai_videos: 'Generate',
	import_videos: 'Import',
	post_creation: 'Post',
};

/**
 * Maps an array of plan access strings to their display values
 * @param planAccess - Array of plan access strings from API
 * @returns Array of display strings
 */
export function mapPlanAccessToDisplay(planAccess: string[]): string[] {
	return planAccess
		.filter((access): access is PlanAccessType =>
			Object.keys(planAccessDisplayMap).includes(access),
		)
		.map((access) => planAccessDisplayMap[access]);
}

/**
 * Converts plan access array to a formatted string for display
 * @param planAccess - Array of plan access strings from API
 * @param separator - Separator to join the display strings (default: ", ")
 * @returns Formatted string for display
 */
export function formatPlanAccessForDisplay(planAccess: string[], separator: string = ', '): string {
	const displayValues = mapPlanAccessToDisplay(planAccess);
	return displayValues.join(separator);
}
