import { MAIL_VALUES } from '@common/data/mailConstants';

// Function to replace variables in a string (variables to values)
export const replaceVariablesInString = (str: string, vars: Record<string, string>): string => {
	if (!str) return str;
	let result = str;
	Object.entries(vars).forEach(([key, value]) => {
		result = result.replace(new RegExp(key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), value);
	});
	return result;
};

// Function to replace values back to variables in a string (values to variables)
export const restoreVariablesInString = (
	str: string,
	reverseVars: Record<string, string>,
): string => {
	if (!str) return str;
	let result = str;
	Object.entries(reverseVars).forEach(([value, key]) => {
		result = result.replace(new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), key);
	});
	return result;
};

// Function to recursively replace variables in an object (variables to values)
export const replaceVariablesInObject = (obj: any, vars: Record<string, string>): any => {
	if (obj === null || obj === undefined) {
		return obj;
	}

	if (typeof obj === 'string') {
		return replaceVariablesInString(obj, vars);
	}

	if (Array.isArray(obj)) {
		return obj.map((item) => replaceVariablesInObject(item, vars));
	}

	if (typeof obj === 'object') {
		const newObj: any = {};
		Object.entries(obj).forEach(([key, value]) => {
			newObj[key] = replaceVariablesInObject(value, vars);
		});
		return newObj;
	}

	return obj;
};

// Function to recursively restore variables in an object (values back to variables)
export const restoreVariablesInObject = (obj: any, reverseVars: Record<string, string>): any => {
	if (obj === null || obj === undefined) {
		return obj;
	}

	if (typeof obj === 'string') {
		return restoreVariablesInString(obj, reverseVars);
	}

	if (Array.isArray(obj)) {
		return obj.map((item) => restoreVariablesInObject(item, reverseVars));
	}

	if (typeof obj === 'object') {
		const newObj: any = {};
		Object.entries(obj).forEach(([key, value]) => {
			newObj[key] = restoreVariablesInObject(value, reverseVars);
		});
		return newObj;
	}

	return obj;
};

// Function to prepare design by replacing all variables with their values
export const prepareDesignWithVariables = (
	design: any,
	variableMap: Record<string, string>,
): any => {
	return replaceVariablesInObject(design, variableMap);
};

// Function to restore variables in design before saving
export const restoreVariablesInDesign = (
	design: any,
	reverseVariableMap: Record<string, string>,
): any => {
	return restoreVariablesInObject(design, reverseVariableMap);
};

// Helper function to capitalize the first letter
function capitalizeFirstLetter(string: string) {
	return string.charAt(0).toUpperCase() + string.slice(1);
}

// Helper function to format field names for display
function formatFieldName(field: string) {
	// Convert snake_case or dot.notation to Title Case With Spaces
	return field
		.split(/[._]/)
		.map((word: any) => capitalizeFirstLetter(word))
		.join(' ');
}

/**
 * Generates mergeTags object for unlayer editor based on the specific email template ID
 * @param {string} templateId - The email template ID from MAIL_VALUES object
 * @returns {object} - The mergeTags object formatted for unlayer
 */
export function getMergeTagsForTemplate(templateId: string | number) {
	// Check if template exists
	if (!MAIL_VALUES[templateId as keyof typeof MAIL_VALUES]) {
		console.error(`Template ID "${templateId}" not found in MAIL_VALUES`);
		return {};
	}

	const templateVars = MAIL_VALUES[templateId as keyof typeof MAIL_VALUES];
	const mergeTags: Record<string, any> = {};

	// Group tags by their parent category
	Object.keys(templateVars).forEach((key) => {
		if (key.startsWith('{{') && key.endsWith('}}')) {
			// Extract the key without curly braces
			const cleanKey = key.substring(2, key.length - 2);

			// Split the key to get the parent category and the specific field
			const parts = cleanKey.split('.');

			if (parts.length > 1) {
				// This is a nested key like brand.brand_web_logo or user.nickname
				const parentCategory = parts[0];
				const fieldName = parts.slice(1).join('.');

				// Create parent category if it doesn't exist
				if (!mergeTags[parentCategory]) {
					mergeTags[parentCategory] = {
						name: capitalizeFirstLetter(parentCategory),
						mergeTags: {},
					};
				}

				// Add the field to the parent category
				mergeTags[parentCategory].mergeTags[fieldName] = {
					name: formatFieldName(fieldName),
					value: key,
				};
			} else {
				// This is a top-level key
				mergeTags[cleanKey] = {
					name: formatFieldName(cleanKey),
					value: key,
				};
			}
		}
	});

	return mergeTags;
}

// Example usage:
// const templateId = 'creator-access-granted';
// const mergeTags = getMergeTagsForTemplate(templateId);
// console.log(JSON.stringify(mergeTags, null, 2));

// List of available template IDs for reference:
// const availableTemplateIds = Object.keys(MAIL_VALUES);
// console.log('Available template IDs:', availableTemplateIds);

export function getStaticMergeTags() {
	return {
		brand: {
			name: 'Brand',
			mergeTags: {
				brand_web_logo: {
					name: 'Brand Logo',
					value: '{{brand.brand_web_logo}}',
				},
				primary: {
					name: 'Primary Color',
					value: '{{brand.primary.primary}}',
				},
				primary_200: {
					name: 'Secondary Color',
					value: '{{brand.primary.primary_200}}',
				},
				reaction_url: {
					name: 'Reaction Icon',
					value: '{{brand.reaction_url}}',
				},
			},
		},
		user: {
			name: 'User',
			mergeTags: {
				name: {
					name: 'Full Name',
					value: '{{user.name}}',
				},
				nickname: {
					name: 'Username',
					value: '{{user.nickname}}',
				},
				bio: {
					name: 'Biography',
					value: '{{user.bio}}',
				},
				dp: {
					name: 'Profile Picture',
					value: '{{user.dp}}',
				},
				no_of_views: {
					name: 'View Count',
					value: '{{user.no_of_views}}',
				},
				no_of_posts: {
					name: 'Post Count',
					value: '{{user.no_of_posts}}',
				},
			},
		},
		posts: {
			name: 'Posts',
			rules: {
				repeat: {
					name: 'Repeat for Each Post',
					before: '{{#posts}}',
					after: '{{/posts}}',
				},
			},
			mergeTags: {
				thumbnail: {
					name: 'Post Thumbnail',
					value: '{{thumbnail}}',
				},
				description: {
					name: 'Post Description',
					value: '{{description}}',
				},
				no_of_likes: {
					name: 'Like Count',
					value: '{{no_of_likes}}',
				},
				no_of_comments: {
					name: 'Comment Count',
					value: '{{no_of_comments}}',
				},
				user_name: {
					name: 'Post Owner Name',
					value: '{{user.name}}',
				},
				user_nickname: {
					name: 'Post Owner Username',
					value: '{{user.nickname}}',
				},
				user_dp: {
					name: 'Post Owner Profile Picture',
					value: '{{user.dp}}',
				},
			},
		},
		communities: {
			name: 'Communities',
			rules: {
				repeat: {
					name: 'Repeat for Each Community',
					before: '{{#communities}}',
					after: '{{/communities}}',
				},
			},
			mergeTags: {
				name: {
					name: 'Community Name',
					value: '{{name}}',
				},
				description: {
					name: 'Community Description',
					value: '{{description}}',
				},
				dp: {
					name: 'Community Image',
					value: '{{dp}}',
				},
			},
		},
		groups: {
			name: 'Groups',
			rules: {
				repeat: {
					name: 'Repeat for Each Group',
					before: '{{#groups}}',
					after: '{{/groups}}',
				},
			},
			mergeTags: {
				name: {
					name: 'Group Name',
					value: '{{name}}',
				},
				description: {
					name: 'Group Description',
					value: '{{description}}',
				},
				image1: {
					name: 'Image 1',
					value: '{{image1}}',
				},
				image2: {
					name: 'Image 2',
					value: '{{image2}}',
				},
				image3: {
					name: 'Image 3',
					value: '{{image3}}',
				},
			},
		},
		comments: {
			name: 'Comments',
			rules: {
				repeat: {
					name: 'Repeat for Each Comment',
					before: '{{#comments}}',
					after: '{{/comments}}',
				},
			},
			mergeTags: {
				text: {
					name: 'Comment Text',
					value: '{{text}}',
				},
				thumbnail: {
					name: 'Comment Image',
					value: '{{thumbnail}}',
				},
				no_of_likes: {
					name: 'Likes',
					value: '{{no_of_likes}}',
				},
				user_name: {
					name: 'Commenter Name',
					value: '{{user.name}}',
				},
				user_nickname: {
					name: 'Commenter Username',
					value: '{{user.nickname}}',
				},
				user_dp: {
					name: 'Commenter Profile Picture',
					value: '{{user.dp}}',
				},
			},
		},
		// "other": {
		// 	"name": "Other",
		// 	"mergeTags": {
		// 		"name": {
		// 			"name": "Name",
		// 			"value": "{{name}}"
		// 		},
		// 		"description": {
		// 			"name": "Description",
		// 			"value": "{{description}}"
		// 		},
		// 		"thumbnail": {
		// 			"name": "Thumbnail",
		// 			"value": "{{thumbnail}}"
		// 		}
		// 	}
		// }
	};
}

type BrandAssets = {
	brand_web_logo?: string;
	brand_colors?: {
		primary?: {
			primary?: string;
			primary_200?: string;
		};
	};
};

export function getVariableMap(
	workflowName: string,
	brandAssets?: BrandAssets,
): Record<string, string> {
	if (!brandAssets) return {};

	const originalValues =
		(MAIL_VALUES[workflowName as keyof typeof MAIL_VALUES] as Record<string, string>) || {};

	const updatedValues = { ...originalValues };

	if (updatedValues['{{brand.brand_web_logo}}'] && brandAssets?.brand_web_logo) {
		updatedValues['{{brand.brand_web_logo}}'] = brandAssets.brand_web_logo;
	}

	if (updatedValues['{{brand.primary.primary}}'] && brandAssets?.brand_colors?.primary?.primary) {
		updatedValues['{{brand.primary.primary}}'] = brandAssets.brand_colors.primary.primary;
	}

	if (
		updatedValues['{{brand.primary.primary_200}}'] &&
		brandAssets?.brand_colors?.primary?.primary_200
	) {
		updatedValues['{{brand.primary.primary_200}}'] =
			brandAssets.brand_colors.primary.primary_200;
	}

	Object.entries(updatedValues).forEach(([key, value]) => {
		if (value === '{{else_condition}}') {
			const updatedKey = key.replace(
				'{{brand.primary.primary_200}}',
				brandAssets?.brand_colors?.primary?.primary_200 || '',
			);
			updatedValues[updatedKey] = value;
			delete updatedValues[key];
		}
		if (value.indexOf('{{CDN_URL}}') !== -1) {
			updatedValues[key] = value.replace(
				'{{CDN_URL}}',
				process.env.NEXT_PUBLIC_MEDIA_URL || 'https://media.begenuin.com',
			);
		}
	});

	return updatedValues;
}

export function getReverseVariableMap(
	variableMap: Record<string, string>,
	brandAssets?: BrandAssets,
): Record<string, string> {
	const primary200 = brandAssets?.brand_colors?.primary?.primary_200;
	if (!primary200) return {};

	const cdnUrl = process.env.NEXT_PUBLIC_MEDIA_URL || 'https://media.begenuin.com';

	return Object.entries(variableMap).reduce(
		(acc, [key, value]) => {
			let processedValue = value;

			if (typeof value === 'string' && value.includes(cdnUrl)) {
				processedValue = value.replace('{{CDN_URL}}', cdnUrl);
			}

			if (processedValue === '{{else_condition}}') {
				const updatedKey = key.replace(primary200, '{{brand.primary.primary_200}}');
				acc[processedValue] = updatedKey;
			} else {
				acc[processedValue] = key;
			}

			return acc;
		},
		{} as Record<string, string>,
	);
}

export function replaceMediaUrl(inputString: string) {
	const mediaUrl = process.env.NEXT_PUBLIC_MEDIA_URL;
	const isQaEnvironment = mediaUrl === 'https://media.qa.begenuin.com';
	let result = inputString;

	if (isQaEnvironment) {
		result = result.replaceAll('media.begenuin.com', 'media.qa.begenuin.com');
		result = result.replaceAll(
			'https://genuin-media.s3.us-east-1.amazonaws.com',
			'https://genuin-qa-media.s3.us-west-2.amazonaws.com',
		);
	}
	return result;
}
