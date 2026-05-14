import * as Yup from 'yup';
import { flexibleUrlRegex } from '@lib/regex';
import { StyleFormValues } from './types';

export const DEFAULT_VALUE = {
	title: '',
	subTitleToggle: false,
	subTitle: '',
	sections: [],
	consumerJourney: [],
	categories: [],
	restrictions: {
		pinnedOnly: false,
		sameUrlOnly: false,
		sameBrandOnly: false,
		recommendationOnly: false,
	},
	contentMapping: {
		uniqueVideoSection: false,
		linkoutVideosOnly: false,
	},
};

export const FORM_INITIAL_VALUE: StyleFormValues = {
	styles: [DEFAULT_VALUE],
};

// Reusable function for variable/URL validation
const variableOrUrl = (value: string | null | undefined) => {
	if (!value) return true;
	const isVariable = /^@\w+/.test(value);
	const isURL = flexibleUrlRegex.test(value);
	return isVariable || isURL;
};

const createTextValidation = (min: number, max: number, required = true) => {
	let schema = Yup.string()
		.test(`min-${min}`, `Must be ${min} characters or more`, (value) => {
			// Skip length validation if it's a variable (starts with @)
			if (!value || value.startsWith('@')) return true;
			return value.length >= min;
		})
		.test(`max-${max}`, `Must be ${max} characters or less`, (value) => {
			// Skip length validation if it's a variable (starts with @)
			if (!value || value.startsWith('@')) return true;
			return value.length <= max;
		})
		.test(
			'clean-spaces-no-dot-variable',
			'Spaces are not allowed and only one @ at the start is allowed',
			(value) => {
				if (!value) return true;

				// allow only ONE @ and only as the FIRST character
				const isVariable = /^@[^@]+$/.test(value);

				// If starts with @ → treat as variable
				if (value.startsWith('@')) {
					// ❌ fails if invalid variable structure (e.g., @@abc, @abc@, @)
					if (!isVariable) return false;

					// actual value without @
					const actual = value.slice(1);

					// ❌ no dot
					if (actual.includes('.')) return false;

					// ❌ no leading/trailing space
					if (actual.trim() !== actual) return false;

					// ❌ no multiple spaces
					if (/ {2,}/.test(actual)) return false;

					return true;
				}

				// Normal text (not a variable)
				// ❌ no dot
				if (value.includes('.')) return false;

				// ❌ no leading/trailing space
				if (value.trim() !== value) return false;

				// ❌ no multiple spaces
				if (/ {2,}/.test(value)) return false;

				return true;
			},
		);

	if (required) {
		schema = schema.required('Required Field');
	} else {
		// @ts-ignore
		schema = schema.notRequired();
	}

	return schema;
};

// Schema for sections (reused inside styles)
const sectionSchema = Yup.object().shape({
	title: createTextValidation(3, 20),
	sub_title: Yup.string().when('subTitleToggle', {
		is: true,
		then: () => createTextValidation(3, 20),
		otherwise: (schema) => schema.notRequired(),
	}),
	cover: Yup.string()
		.nullable()
		.test(
			'variable-or-url',
			'Only variables starting with @ or valid URLs are allowed',
			variableOrUrl,
		),
	thumbnail: Yup.string()
		.nullable()
		.test(
			'variable-or-url',
			'Only variables starting with @ or valid URLs are allowed',
			variableOrUrl,
		),
	metaDescription: Yup.string().optional().max(50000, 'Must be 5000 characters or less'),
});

export const validationSchema = Yup.object().shape({
	styles: Yup.array().of(
		Yup.object().shape({
			title: createTextValidation(3, 50),
			subTitle: Yup.string().when('subTitleToggle', {
				is: true,
				then: () => createTextValidation(3, 20),
				otherwise: (schema) => schema.notRequired(),
			}),
			sections: Yup.array().of(sectionSchema).optional(),
		}),
	),
});

// ✅ make transformCategories reusable
export const transformCategories = (categories: any[]) =>
	categories.map((category: any) => ({
		category_id: category.entity_id?.toString() || category.category_id?.toString(),
		category: category?.title || category?.category,
		categoryChecked: false,
		topics: category.topics.map((topic: any) => ({
			topic_id: topic.topic_id,
			topic: topic?.topic,
			topicChecked: false,
			keywords: topic.keywords.map((keyword: any) => ({
				...keyword,
				keywordChecked: false,
			})),
		})),
	}));

// rename keys for styles
export const transformStyles = (styles: any[]) =>
	styles.map((style) => ({
		id: style._id,
		title: style.title,
		subTitle: style.sub_title,
		subTitleToggle: !!style.sub_title,
		sections_count: style.sections_count,
		consumerJourney: style.consumer_journey_ids || [],
		adaptiveStyling: style.is_adaptive_styling_enabled ?? false,
		sections: (style.sections || []).map(({ description, ...section }: any) => ({
			...section,
			subTitleToggle: !!section.sub_title,
			metaDescription: description,
		})),
		categories: (style.categories || []).map((category: any) => ({
			category_id: category.entity_id?.toString(),
			category: category.title,
			categoryChecked: category.selected,
			topics: (category.topics || []).map((topic: any) => ({
				topic_id: topic.topic_id,
				topic: topic.topic,
				topicChecked: topic.selected,
				keywords: (topic.keywords || []).map((keyword: any) => ({
					...keyword,
					keywordChecked: keyword.selected,
				})),
			})),
		})),
		restrictions: {
			pinnedOnly: style.content_restrictions?.pinned_videos ?? false,
			sameUrlOnly: style.content_restrictions?.same_url_linkouts_videos ?? false,
			sameBrandOnly: style.content_restrictions?.same_brand_videos ?? false,
			recommendationOnly: style.content_restrictions?.recommendation_engine ?? false,
		},
		contentMapping: {
			uniqueVideoSection: style.content_mapping?.unique_videos_to_sections ?? false,
			linkoutVideosOnly: style.content_mapping?.unique_linkout_videos ?? false,
		},
	}));

export const buildPayloadFromStyle = (
	styleConfig: any,
	selectedCategoryWithIds?: string[],
	selectedConsumer?: any,
) => {
	const restrictions = styleConfig.restrictions || {};
	const mapping = styleConfig.contentMapping || {};

	return {
		...(styleConfig.id ? { style_id: styleConfig.id } : {}),
		title: styleConfig.title,
		...(styleConfig.subTitle && styleConfig.subTitleToggle
			? { sub_title: styleConfig.subTitle }
			: { sub_title: null }),
		sections: (styleConfig.sections || []).map(
			({ metaDescription, sub_title, cover, thumbnail, subTitleToggle, ...rest }: any) => ({
				...rest,
				...(metaDescription?.trim() ? { description: metaDescription } : {}),
				sub_title: subTitleToggle ? sub_title : null,
				...(cover ? { cover: cover.split('/').pop() } : { cover: null }),
				...(thumbnail ? { thumbnail: thumbnail.split('/').pop() } : { thumbnail: null }),
			}),
		),
		categories: selectedCategoryWithIds,
		consumer_journey_ids: selectedConsumer || [],
		content_restrictions: {
			pinned_videos: !!restrictions.pinnedOnly,
			same_url_linkouts_videos: !!restrictions.sameUrlOnly,
			same_brand_videos: !!restrictions.sameBrandOnly,
			recommendation_engine: !!restrictions.recommendationOnly,
		},
		content_mapping: {
			unique_videos_to_sections: !!mapping.uniqueVideoSection,
			unique_linkout_videos: !!mapping.linkoutVideosOnly,
		},
	};
};
