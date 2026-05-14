import {
	PlacementType,
	Dimensions,
	ShowFieldSchema,
	TPlacementCustomisation,
	TStyleState,
} from './types';

export const placementType = [
	{ label: 'Dynamic', value: 'dynamic' },
	{ label: 'Carousel', value: 'carousel' },
	{ label: 'Feed', value: 'feed' },
	// { label: 'Standard Wall', value: 'standard_wall' },
	{ label: 'Grid', value: 'grid' },
] as const;

export const environmentType = [
	{ label: 'Web', value: 'web' },
	{ label: 'App', value: 'app' },
] as const;

export const getDimensions = (embedStyle: PlacementType): Dimensions => {
	const dimensionsMap: Record<PlacementType, Dimensions> = {
		dynamic: {
			width: 1080,
			height: 800,
			auto_fit_height: false,
		},
		carousel: {
			width: 800,
			height: 600,
			auto_fit_height: false,
		},
		feed: {
			width: 300,
			height: 600,
			auto_fit_height: false,
		},
		grid: {
			width: 400,
			height: 400,
			auto_fit_height: false,
		},
	};

	return dimensionsMap[embedStyle] || { width: 1080, height: 800 };
};

// Base schema that applies to all placement types
const baseSchema: ShowFieldSchema = {
	configure_view: {
		heading_text_color: true,
		sub_heading_text_color: true,
		placement_size: true,
		grid_layout: false,
		show_username: true,
		show_video_duration: true,
		social_interaction: true,
		show_links: true,
		autoplay: true,
	},
	expand_view: {
		engagement_options: true,
		is_enable_redirection: true,
		enable_report: true,
		show_links: true,
	},
};

// Deep partial type for nested schema overrides
type DeepPartial<T> = {
	[P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

// Type-specific schema overrides
const schemaOverrides: Record<PlacementType, DeepPartial<ShowFieldSchema>> = {
	dynamic: {
		// Uses base schema as-is
	},
	carousel: {
		// Uses base schema as-is
	},
	feed: {
		// Uses base schema as-is
	},
	grid: {
		configure_view: {
			grid_layout: true,
		},
	},
};

// Helper function to merge base schema with overrides
const mergeSchema = (overrides: DeepPartial<ShowFieldSchema>): ShowFieldSchema => {
	return {
		configure_view: {
			...baseSchema.configure_view,
			...overrides.configure_view,
		},
		expand_view: {
			...baseSchema.expand_view,
			...overrides.expand_view,
		},
	};
};

// Generate the final schema for a given placement type
export const placementCustomisation = ({ eType }: TPlacementCustomisation): ShowFieldSchema => {
	const overrides = schemaOverrides[eType] || {};
	return mergeSchema(overrides);
};
