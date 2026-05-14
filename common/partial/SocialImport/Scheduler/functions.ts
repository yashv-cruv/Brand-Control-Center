import { getLabelFromValue, HOURSE, MONTHLY, WEEKLY_DAYS } from '@common/data/timeUtils';
import { ImportFrequency, InfoMassage, PostFrequency } from './type';

/* --------------------------------- TYPES --------------------------------- */

/**
 * Represents a mapping of brand IDs to an array of selected social handle IDs.
 * Key: brand ID (string)
 * Value: array of social handle IDs (string[])
 */
export type HandlesByBrand = Record<string, string[]>;

/* -------------------------------------------------------------------------- */
/* MAP socialItems → handlesByBrand                                           */
/* -------------------------------------------------------------------------- */

/**
 * Converts an array of socialItems (brands with children handles)
 * into a HandlesByBrand object.
 * Only includes handles that are checked.
 *
 * @param socialItems - Array of brands with child handles
 * @returns HandlesByBrand - mapping brandId → selected handle IDs
 */
export const mapSocialItemsToHandlesByBrand = (socialItems: any[]): HandlesByBrand => {
	return socialItems?.reduce<HandlesByBrand>((acc, brand) => {
		const brandId = String(brand?.brandId);

		// Filter children to include only checked handles
		const selectedHandles =
			brand?.children
				?.filter((child: any) => child.checked)
				.map((child: any) => child.value) || [];

		// Only include brands with at least one selected handle
		if (selectedHandles.length) {
			acc[brandId] = selectedHandles;
		}

		return acc;
	}, {});
};

/* -------------------------------------------------------------------------- */
/* MERGE existing + incoming handles                                          */
/* -------------------------------------------------------------------------- */

/**
 * Merges two HandlesByBrand objects.
 * Ensures no duplicate handles per brand.
 *
 * @param base - existing handles mapping
 * @param incoming - new handles mapping to merge
 * @returns HandlesByBrand - merged mapping
 */
export const mergeHandlesByBrand = (
	base: HandlesByBrand,
	incoming: HandlesByBrand,
): HandlesByBrand => {
	const result: HandlesByBrand = { ...base };

	Object.entries(incoming).forEach(([brandId, handles]) => {
		result[brandId] = Array.from(new Set([...(result[brandId] || []), ...handles]));
	});

	return result;
};

/* -------------------------------------------------------------------------- */
/* BUILD API payload (brand_socials)                                          */
/* -------------------------------------------------------------------------- */

/**
 * Converts HandlesByBrand into the API payload format.
 *
 * @param handlesByBrand - mapping of brandId → selected social IDs
 * @returns array of objects { brand_id, social_id[] } suitable for API submission
 */
export const buildBrandSocialPayload = (handlesByBrand: HandlesByBrand) => {
	return Object.entries(handlesByBrand).map(([brandId, socialIds]) => ({
		brand_id: Number(brandId),
		social_id: socialIds,
	}));
};

/* -------------------------------------------------------------------------- */
/* TEXT HELPERS                                                               */
/* -------------------------------------------------------------------------- */

/**
 * Capitalizes the first letter of a string and lowercases the rest.
 *
 * @param value - input string
 * @returns string - capitalized string
 */
export const capitalize = (value: string): string => {
	if (!value) return '';
	return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
};

/**
 * Formats community/group counts for display.
 *
 * @param communities - number of communities
 * @param groups - number of groups
 * @returns formatted string
 */
export const formatCommunityGroupLabel = (communities: number, groups: number): string => {
	return `${communities} Communities, ${groups} Groups`;
};

/**
 * Filters all brands to only include those with selected handles in handlesByBrand.
 * Sets `checked` and `mixed` flags appropriately for UI.
 *
 * @param allBrands - full list of brand objects
 * @param handlesByBrand - mapping of brandId → selected handle IDs
 * @returns filtered and updated brand array
 */
export const filterBrandsBySelectedHandles = (
	allBrands: any[],
	handlesByBrand: Record<number, string[]>,
) => {
	return allBrands
		.map((brand) => {
			const selectedHandles = handlesByBrand[brand.brandId];
			if (!selectedHandles?.length) return null;

			const children = brand.children.filter((child: any) =>
				selectedHandles.includes(child.value),
			);

			if (!children.length) return null;

			return {
				...brand,
				checked: true,
				children: children.map((child: any) => ({
					...child,
					checked: true,
				})),
				mixed: false,
			};
		})
		.filter(Boolean);
};

/* -------------------------------------------------------------------------- */
/* MERGE socialItems LOGIC                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Merges previous socialItems with new selections from handlesByBrand.
 * Ensures:
 *  - Existing brands are updated with new selected handles.
 *  - New brands from handlesByBrand are added.
 *  - Children are deduplicated and marked as checked.
 *
 * @param prevSocialItems - current socialItems state
 * @param allBrands - all available brand objects
 * @param handlesByBrand - mapping of brandId → selected handle IDs
 * @returns array of updated socialItems
 */
export const mergeSocialItems = (
	prevSocialItems: any[],
	allBrands?: any[],
	handlesByBrand?: Record<number, string[]>,
) => {
	const socialItemsMap = new Map<number, any>();

	// 1️⃣ Start with existing socialItems
	prevSocialItems.forEach((brand) => {
		socialItemsMap.set(brand.brandId, brand);
	});

	// 2️⃣ Loop through handlesByBrand to merge or add brands
	Object.entries(handlesByBrand || {}).forEach(([brandIdStr, handleIds]) => {
		const brandId = Number(brandIdStr);

		const brandFromAll = allBrands?.find((b) => b.brandId === brandId);
		if (!brandFromAll) return;

		const selectedChildren = brandFromAll.children
			.filter((child: any) => handleIds.includes(child.value))
			.map((child: any) => ({
				...child,
				checked: true,
			}));

		if (selectedChildren.length === 0) return;

		// 3️⃣ Merge with existing brand
		if (socialItemsMap.has(brandId)) {
			const existingBrand = socialItemsMap.get(brandId);

			const existingChildIds = new Set(existingBrand.children.map((c: any) => c.value));

			const mergedChildren = [
				...existingBrand.children,
				...selectedChildren.filter((c: any) => !existingChildIds.has(c.value)),
			];

			socialItemsMap.set(brandId, {
				...existingBrand,
				checked: true,
				children: mergedChildren,
				mixed: false,
			});
		}
		// 4️⃣ Add new brand
		else {
			socialItemsMap.set(brandId, {
				...brandFromAll,
				checked: true,
				children: selectedChildren,
			});
		}
	});

	return Array.from(socialItemsMap.values());
};

/* -------------------------------------------------------------------------- */
/* SYNC socialItems WITH handlesByBrand                                       */
/* -------------------------------------------------------------------------- */

/**
 * Builds a new socialItems array based purely on handlesByBrand.
 * Used when you want to overwrite the current state with selected handles.
 *
 * @param allBrands - full list of brands
 * @param handlesByBrand - mapping of brandId → selected handle IDs
 * @returns array of socialItems with children marked as checked
 */
export const syncSocialItemsWithHandles = (allBrands?: any[], handlesByBrand?: HandlesByBrand) => {
	return Object.entries(handlesByBrand || {})
		.map(([brandIdStr, handleIds]) => {
			const brandId = Number(brandIdStr);

			const brand = allBrands?.find((b) => b.brandId === brandId);
			if (!brand) return null;

			const children = brand.children
				.filter((child: any) => handleIds.includes(child.value))
				.map((child: any) => ({
					...child,
					checked: true,
				}));

			if (children.length === 0) return null;

			return {
				...brand,
				checked: true,
				mixed: false,
				children,
			};
		})
		.filter(Boolean);
};

/**
 * Converts a time string into 12-hour format with AM/PM.
 *
 * Accepts:
 *  - "11:00"        (24-hour)
 *  - "23:30"
 *  - "11:00 AM"    (already formatted)
 *  - "11:00 PM"
 *
 * Always returns:
 *  - "hh:mm AM/PM"
 *
 * This function intentionally avoids date parsing libraries
 * to prevent "Invalid Date" issues for time-only values.
 */
export const formatTimeTo12Hour = (time: string): string => {
	if (!time) return '';

	const upper = time.toUpperCase().trim();

	/* ---------------------------------------------------------- */
	/* Already contains AM/PM → normalize format only             */
	/* ---------------------------------------------------------- */
	if (upper.includes('AM') || upper.includes('PM')) {
		const [t, meridian] = upper.split(' ');
		const [h, m] = t.split(':').map(Number);

		// eslint-disable-next-line no-nested-ternary
		const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;

		return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${meridian}`;
	}

	/* ---------------------------------------------------------- */
	/* 24-hour input → convert to 12-hour with AM/PM              */
	/* ---------------------------------------------------------- */
	const [h, m] = time.split(':').map(Number);

	const isPM = h >= 12;
	const hour12 = h % 12 === 0 ? 12 : h % 12;

	return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${isPM ? 'PM' : 'AM'}`;
};

/**
 * Adds minutes to a 24-hour time string and returns a new 24-hour time.
 *
 * Use cases:
 *  - Auto-calculate post time from import time
 *  - Supports fractional hours (e.g. 1.5 hours = 90 minutes)
 *  - Handles day rollover (23:30 + 90min → 01:00)
 *
 * Accepts:
 *  - "11:00"
 *  - "23:45"
 *
 * Returns:
 *  - "hh:mm" (24-hour format)
 */
export const addMinutesToTime = (time: string, minutesToAdd: number): string => {
	if (!time) return '';

	const [h, m] = time.split(':').map(Number);
	if (Number.isNaN(h) || Number.isNaN(m)) return '';

	// Convert time → total minutes, add offset
	const totalMinutes = h * 60 + m + minutesToAdd;

	// Normalize within 24 hours
	const nextMinutes = (totalMinutes + 24 * 60) % (24 * 60);

	const nextHour = Math.floor(nextMinutes / 60);
	const nextMinute = nextMinutes % 60;

	return `${String(nextHour).padStart(2, '0')}:${String(nextMinute).padStart(2, '0')}`;
};

/**
 * Generates human-readable scheduler information text
 * shown in the UI based on:
 *  - Posting type (draft / auto_publish / scheduled)
 *  - Import frequency
 *  - Posting frequency
 *
 * The returned string contains placeholders
 * (e.g. {fetch_time}, {post_time}) which are
 * replaced at render time.
 */
export const getPostingInfoMessage = ({
	postingType,
	importFrequency,
	postFrequency,
	values,
}: InfoMassage): string | null => {
	const scheduler = values?.schedulers?.[0];
	if (!scheduler) return null;

	// Resolve readable labels
	const importDayLabel =
		// eslint-disable-next-line no-nested-ternary
		importFrequency === 'weekly'
			? getLabelFromValue(WEEKLY_DAYS, scheduler.importDay)
			: importFrequency === 'monthly'
				? getLabelFromValue(MONTHLY, scheduler.importDay)
				: getLabelFromValue(HOURSE, scheduler.importDay);

	const postDayLabel =
		postFrequency === 'postWeekly'
			? getLabelFromValue(WEEKLY_DAYS, scheduler.postDay)
			: getLabelFromValue(MONTHLY, scheduler.postDay);

	/* ------------------------------------------------------------------ */
	/* Draft / Auto-publish flows                                         */
	/* ------------------------------------------------------------------ */
	if (postingType === 'draft' || postingType === 'auto_publish') {
		const endText =
			postingType === 'draft'
				? 'and will be available for review on the Activity Dashboard.'
				: 'and published automatically once available.';

		switch (importFrequency) {
			case 'hourly':
				return `Content will be fetched every ${importDayLabel}, starting at ${scheduler.importTime}, ${endText}`;

			case 'daily':
				return `Content will be fetched daily at ${scheduler.importTime} ${endText}`;

			case 'weekly':
				return `Content will be fetched every ${importDayLabel} at ${scheduler.importTime} ${endText}`;

			case 'monthly':
				return `Content will be fetched on the ${importDayLabel} of every month at ${scheduler.importTime} ${endText}`;

			default:
				return null;
		}
	}

	/* ------------------------------------------------------------------ */
	/* Scheduled posting flows                                            */
	/* ------------------------------------------------------------------ */
	const destinationText = 'to your selected destinations.';
	if (postingType === 'scheduled') {
		switch (true) {
			case importFrequency === 'daily' && postFrequency === 'postDaily':
				return `Content will be fetched daily at ${scheduler.importTime} and posted daily at ${scheduler.postTime} ${destinationText}`;

			case importFrequency === 'daily' && postFrequency === 'postWeekly':
				return `Content will be fetched daily at ${scheduler.importTime} and posted every ${postDayLabel} at ${scheduler.postTime} ${destinationText}`;

			case importFrequency === 'daily' && postFrequency === 'postMonthly':
				return `Content will be fetched daily at ${scheduler.importTime} and posted on the ${postDayLabel} of every month at ${scheduler.postTime} ${destinationText}`;

			case importFrequency === 'weekly' && postFrequency === 'postWeekly':
				return `Content will be fetched every ${importDayLabel} at ${scheduler.importTime} and posted every ${postDayLabel} at ${scheduler.postTime} ${destinationText}`;

			case importFrequency === 'weekly' && postFrequency === 'postMonthly':
				return `Content will be fetched every ${importDayLabel} at ${scheduler.importTime} and posted on the ${postDayLabel} of every month at ${scheduler.postTime} ${destinationText}`;

			case importFrequency === 'monthly' && postFrequency === 'postMonthly':
				return `Content will be fetched on the ${importDayLabel} of every month at ${scheduler.importTime} and posted on the ${postDayLabel} of every month at ${scheduler.postTime} ${destinationText}`;

			default:
				return null;
		}
	}

	return null;
};

/**
 * Maps a posting frequency back to its corresponding import frequency.
 *
 * Example:
 *  - "postDaily"   → "daily"
 *  - "postWeekly"  → "weekly"
 *  - "postMonthly" → "monthly"
 *
 * If no type is provided or the mapping is missing,
 * it safely defaults to "daily".
 */
export const mapPostingFrequency = (type?: PostFrequency): ImportFrequency => {
	const map: Partial<Record<PostFrequency, ImportFrequency>> = {
		postDaily: 'daily',
		postWeekly: 'weekly',
		postMonthly: 'monthly',
	};

	// Fallback to daily import if type is undefined or unmapped
	return map[type ?? 'postDaily'] ?? 'daily';
};

/**
 * Maps an import frequency to its corresponding posting frequency.
 *
 * Example:
 *  - "daily"   → "postDaily"
 *  - "weekly"  → "postWeekly"
 *  - "monthly" → "postMonthly"
 *
 * If no type is provided or the mapping is missing,
 * it safely defaults to "postDaily".
 */
export const mapPostingFrequencyEdit = (type?: ImportFrequency): PostFrequency => {
	const map: Partial<Record<ImportFrequency, PostFrequency>> = {
		daily: 'postDaily',
		weekly: 'postWeekly',
		monthly: 'postMonthly',
	};

	// Fallback to daily posting if type is undefined or unmapped
	return map[type ?? 'daily'] ?? 'postDaily';
};

/**
 * Converts a 12-hour time string with AM/PM into 24-hour format.
 *
 * Accepts:
 *  - "2:00 PM"
 *  - "02:30 AM"
 *  - "12:00 AM"
 *  - "12:00 PM"
 *
 * Returns:
 *  - "14:00"
 *  - "02:30"
 *  - "00:00"
 *  - "12:00"
 *
 * If the input does NOT contain AM/PM,
 * the value is assumed to already be in 24-hour format
 * and is returned as-is.
 */
// export const parseTimeFrom12Hour = (time?: string): string => {
// 	if (!time) return '';

// 	// Match patterns like "2:00 PM", "02:30 AM"
// 	const match = time.match(/(\d{1,2}):(\d{2})\s?(AM|PM)/i);

// 	// If no AM/PM is present, assume it's already "HH:mm"
// 	if (!match) return time;

// 	// eslint-disable-next-line prefer-const
// 	let [_, h, m, meridiem] = match;
// 	let hour = Number(h);

// 	// Convert PM hours except 12 PM
// 	if (meridiem.toUpperCase() === 'PM' && hour !== 12) hour += 12;

// 	// Convert 12 AM to 00
// 	if (meridiem.toUpperCase() === 'AM' && hour === 12) hour = 0;

// 	return `${hour.toString().padStart(2, '0')}:${m}`;
// };

export const parseTimeFrom12Hour = (time?: string): string => {
	if (!time) return '';

	// Match patterns like "2:00 PM", "02:30 AM"
	const match = time.match(/(\d{1,2}):(\d{2})\s?(AM|PM)/i);

	// If no AM/PM is present, assume it's already "HH:mm"
	if (!match) return time;

	const h = match[1];
	const m = match[2];
	const meridiem = match[3];

	let hour = Number(h);

	// Convert PM hours except 12 PM
	if (meridiem.toUpperCase() === 'PM' && hour !== 12) hour += 12;

	// Convert 12 AM to 00
	if (meridiem.toUpperCase() === 'AM' && hour === 12) hour = 0;

	return `${hour.toString().padStart(2, '0')}:${m}`;
};

/// Maps selected source type to corresponding API source string
export const getUploadSource = (selectedSource?: 'rss' | 'json' | 'xml'): string => {
	const sourceMap: Record<string, string> = {
		rss: 'uploads_rss',
		xml: 'uploads_xml',
		json: 'uploads_json',
	};

	return sourceMap[selectedSource ?? ''] || 'uploads_rss';
};

export const getSourceLabel = (source?: string): 'rss' | 'xml' | 'json' => {
	const reverseMap: Record<string, 'rss' | 'xml' | 'json'> = {
		uploads_rss: 'rss',
		uploads_xml: 'xml',
		uploads_json: 'json',
	};

	return reverseMap[source ?? ''] ?? 'rss';
};
