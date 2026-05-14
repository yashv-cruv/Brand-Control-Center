import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import AdConfiguration from '@common/partial/Settings/AdConfiguration/AdConfiguration';
import { mockApiRoutes } from './_mockInterceptor';

const meta: Meta<typeof AdConfiguration> = {
	title: 'Components/Feature/Settings/AdConfiguration',
	component: AdConfiguration,
	tags: ['autodocs'],
	parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof AdConfiguration>;

const adConfigData = { code: 200, data: { max_in_feed_ads: 10, max_in_stream_ads: 5 } };
const presetDetailsEmpty = { code: 200, data: null };
const presetDetailsExisting = {
	code: 200,
	data: {
		_id: 'preset-abc123',
		name: 'Default Preset',
		description: 'Standard ad preset',
		environment_type: 'global',
		is_default: false,
		web: null,
		mobileweb: null,
		ios: null,
		android: null,
	},
};
// house_ads/count returns { data: { house_ads_count: N } }
const houseAdsCount = { code: 200, data: { house_ads_count: 3 } };
const placementsEmpty = { code: 200, data: { placements: [], total: 0 } };
const placementsPopulated = {
	code: 200,
	data: {
		placements: [
			{ _id: 'p1', name: 'Homepage Banner', type: 'preset' },
			{ _id: 'p2', name: 'Feed Sidebar', type: 'preset' },
		],
		total: 2,
	},
};
const embedsEmpty = { code: 200, data: { embeds: [], total: 0 } };
const validateNameOk = { code: 200, data: { is_available: true } };

const baseRoutes = (placements: unknown = placementsEmpty) => ({
	'brand_details/ad_configs': { response: adConfigData },
	'monetization_presets/validate_name': { response: validateNameOk },
	'monetization_presets/house_ads/count': { response: houseAdsCount },
	'monetization_presets/list': {
		method: 'post' as const,
		response: { code: 200, data: { presets: [], totalDocs: 0, totalPages: 1, currentPage: 1 } },
	},
	'/placements': { response: placements },
	'/embeds': { response: embedsEmpty },
});

const defaultArgs = {
	onNameChange: fn(),
	onSaveSuccess: fn(),
	onCancel: fn(),
};

export const NewPreset: Story = {
	beforeEach: () => {
		const cleanup = mockApiRoutes({
			...baseRoutes(),
			monetization_presets: { response: presetDetailsEmpty },
		});
		return cleanup;
	},
	args: { ...defaultArgs, presetId: 'new' },
};

export const ExistingPreset: Story = {
	beforeEach: () => {
		const cleanup = mockApiRoutes({
			...baseRoutes(),
			monetization_presets: { response: presetDetailsExisting },
		});
		return cleanup;
	},
	args: { ...defaultArgs, presetId: 'preset-abc123' },
};

export const WithPlacements: Story = {
	beforeEach: () => {
		const cleanup = mockApiRoutes({
			...baseRoutes(placementsPopulated),
			monetization_presets: { response: presetDetailsExisting },
		});
		return cleanup;
	},
	args: { ...defaultArgs, presetId: 'preset-abc123' },
};

export const Loading: Story = {
	beforeEach: () => {
		const cleanup = mockApiRoutes({
			'brand_details/ad_configs': { response: new Promise(() => {}) as any },
			monetization_presets: { response: new Promise(() => {}) as any },
			'/placements': { response: new Promise(() => {}) as any },
			'/embeds': { response: new Promise(() => {}) as any },
			'monetization_presets/house_ads/count': { response: new Promise(() => {}) as any },
		});
		return cleanup;
	},
	args: { ...defaultArgs, presetId: 'preset-abc123' },
};
