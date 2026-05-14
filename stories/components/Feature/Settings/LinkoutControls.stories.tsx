import type { Meta, StoryObj } from '@storybook/react';
import { LinkoutControls } from '@common/partial/Settings/LinkoutControls/LinkoutControls';
import { mockApiRoutes } from './_mockInterceptor';

const meta: Meta<typeof LinkoutControls> = {
	title: 'Components/Feature/Settings/LinkoutControls',
	component: LinkoutControls,
	tags: ['autodocs'],
	parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof LinkoutControls>;

const buildMockResponse = (overrides: Record<string, unknown> = {}) => ({
	code: 200,
	data: {
		web_configs: {
			linkout_delay: { appear_after: 3, type: 1 },
			cta_config: {
				show_arrow_icon: true,
				button_radius: 20,
				button_color: '#0052E2',
				text_color: '#FFFFFF',
			},
			linkouts_inappbrowser: false,
			linkout_source_preference: 'any_relevant_open_web_domains',
		},
		mobile_configs: {
			linkout_delay: { appear_after: 1, type: 1 },
			cta_config: {
				show_arrow_icon: true,
				button_radius: 20,
				button_color: '#0052E2',
				text_color: '#FFFFFF',
			},
			linkouts_inappbrowser: true,
			linkout_source_preference: 'my_own_brand_domains',
		},
		...overrides,
	},
});

export const Default: Story = {
	beforeEach: () =>
		mockApiRoutes({
			'brand_details/linkout_controls': { response: buildMockResponse() },
		}),
};

export const CustomButtonColors: Story = {
	beforeEach: () =>
		mockApiRoutes({
			'brand_details/linkout_controls': {
				response: buildMockResponse({
					web_configs: {
						linkout_delay: { appear_after: 3, type: 1 },
						cta_config: {
							show_arrow_icon: false,
							button_radius: 8,
							button_color: '#E20052',
							text_color: '#FFFF00',
						},
						linkouts_inappbrowser: false,
						linkout_source_preference: 'any_relevant_open_web_domains',
					},
				}),
			},
		}),
};

export const InAppBrowserEnabled: Story = {
	beforeEach: () =>
		mockApiRoutes({
			'brand_details/linkout_controls': {
				response: buildMockResponse({
					web_configs: {
						linkout_delay: { appear_after: 3, type: 1 },
						cta_config: {
							show_arrow_icon: true,
							button_radius: 20,
							button_color: '#0052E2',
							text_color: '#FFFFFF',
						},
						linkouts_inappbrowser: true,
						linkout_source_preference: 'any_relevant_open_web_domains',
					},
				}),
			},
		}),
};

export const MyOwnBrandDomains: Story = {
	beforeEach: () =>
		mockApiRoutes({
			'brand_details/linkout_controls': {
				response: buildMockResponse({
					web_configs: {
						linkout_delay: { appear_after: 3, type: 1 },
						cta_config: {
							show_arrow_icon: true,
							button_radius: 20,
							button_color: '#0052E2',
							text_color: '#FFFFFF',
						},
						linkouts_inappbrowser: false,
						linkout_source_preference: 'my_own_brand_domains',
					},
				}),
			},
		}),
};

export const ImmediateDelay: Story = {
	beforeEach: () =>
		mockApiRoutes({
			'brand_details/linkout_controls': {
				response: buildMockResponse({
					web_configs: {
						linkout_delay: { appear_after: 0, type: 2 },
						cta_config: {
							show_arrow_icon: true,
							button_radius: 20,
							button_color: '#0052E2',
							text_color: '#FFFFFF',
						},
						linkouts_inappbrowser: false,
						linkout_source_preference: 'any_relevant_open_web_domains',
					},
				}),
			},
		}),
};

export const Loading: Story = {
	beforeEach: () =>
		mockApiRoutes({
			'brand_details/linkout_controls': { response: new Promise(() => {}) as any },
		}),
};
