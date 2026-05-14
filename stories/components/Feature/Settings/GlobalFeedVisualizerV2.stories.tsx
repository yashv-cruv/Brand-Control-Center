import type { Meta, StoryObj } from '@storybook/react';
import GlobalFeedVisualizerV2 from '@common/partial/Settings/AdConfiguration/GlobalFeedVisualizerV2';

const meta: Meta<typeof GlobalFeedVisualizerV2> = {
	title: 'Components/Feature/Settings/GlobalFeedVisualizerV2',
	component: GlobalFeedVisualizerV2,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof GlobalFeedVisualizerV2>;

const defaultPriorities = [
	{ id: 'takeover', enabled: false },
	{ id: 'inFeed', enabled: true },
	{ id: 'inStream', enabled: true },
];

export const Default: Story = {
	render: () => (
		<GlobalFeedVisualizerV2
			inFeed={{ enabled: true, start: 3, repeat: 5 }}
			inStream={{ enabled: true, start: 2, repeat: 4 }}
			overlay={{ enabled: false, start: 1, repeat: 3 }}
			priorities={defaultPriorities}
		/>
	),
};

export const WithOverlay: Story = {
	render: () => (
		<GlobalFeedVisualizerV2
			inFeed={{ enabled: true, start: 3, repeat: 5 }}
			inStream={{ enabled: true, start: 2, repeat: 4 }}
			overlay={{ enabled: true, start: 2, repeat: 3 }}
			priorities={defaultPriorities}
		/>
	),
};

export const TakeoverEnabled: Story = {
	render: () => (
		<GlobalFeedVisualizerV2
			inFeed={{ enabled: true, start: 4, repeat: 5 }}
			inStream={{ enabled: true, start: 2, repeat: 4 }}
			overlay={{ enabled: false, start: 1, repeat: 3 }}
			priorities={[
				{ id: 'takeover', enabled: true },
				{ id: 'inFeed', enabled: true },
				{ id: 'inStream', enabled: true },
			]}
		/>
	),
};

export const TakeoverWithOverlay: Story = {
	render: () => (
		<GlobalFeedVisualizerV2
			inFeed={{ enabled: true, start: 4, repeat: 5 }}
			inStream={{ enabled: true, start: 2, repeat: 4 }}
			overlay={{ enabled: true, start: 1, repeat: 3 }}
			priorities={[
				{ id: 'takeover', enabled: true },
				{ id: 'inFeed', enabled: true },
				{ id: 'inStream', enabled: true },
			]}
		/>
	),
};

export const AdsDisabled: Story = {
	render: () => (
		<GlobalFeedVisualizerV2
			inFeed={{ enabled: false, start: 3, repeat: 5 }}
			inStream={{ enabled: false, start: 2, repeat: 4 }}
			overlay={{ enabled: false, start: 1, repeat: 3 }}
			priorities={[{ id: 'takeover', enabled: false }]}
		/>
	),
};

export const DenseAds: Story = {
	render: () => (
		<GlobalFeedVisualizerV2
			inFeed={{ enabled: true, start: 2, repeat: 2 }}
			inStream={{ enabled: true, start: 1, repeat: 2 }}
			overlay={{ enabled: true, start: 1, repeat: 2 }}
			priorities={defaultPriorities}
		/>
	),
};

export const InFeedOnly: Story = {
	render: () => (
		<GlobalFeedVisualizerV2
			inFeed={{ enabled: true, start: 3, repeat: 5 }}
			inStream={{ enabled: false, start: 2, repeat: 4 }}
			overlay={{ enabled: false, start: 1, repeat: 3 }}
			priorities={[{ id: 'takeover', enabled: false }]}
		/>
	),
};

export const InStreamOnly: Story = {
	render: () => (
		<GlobalFeedVisualizerV2
			inFeed={{ enabled: false, start: 3, repeat: 5 }}
			inStream={{ enabled: true, start: 2, repeat: 4 }}
			overlay={{ enabled: false, start: 1, repeat: 3 }}
			priorities={[{ id: 'takeover', enabled: false }]}
		/>
	),
};
