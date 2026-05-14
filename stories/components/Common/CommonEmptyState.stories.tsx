import type { Meta, StoryObj } from '@storybook/react';
import EmptyState from '@common/partial/CommonEmptyState';
import { Stack } from '../../_utils';

const meta: Meta<typeof EmptyState> = {
	title: 'Components/Common/EmptyState',
	component: EmptyState,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof EmptyState>;

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => (
		<div style={{ height: 320 }}>
			<EmptyState
				iconName='Inbox'
				title='Nothing here yet'
				subTitle='No items have been added.'
			/>
		</div>
	),
};

export const WithAction: Story = {
	render: () => (
		<div style={{ height: 320 }}>
			<EmptyState
				iconName='Add'
				title='No posts found'
				subTitle='Start by creating your first post.'
				action={{ label: 'Create Post', props: { onClick: () => {} } }}
			/>
		</div>
	),
};

export const IconOnly: Story = {
	render: () => (
		<div style={{ height: 200 }}>
			<EmptyState iconName='SearchOff' />
		</div>
	),
};

export const TitleOnly: Story = {
	render: () => (
		<div style={{ height: 200 }}>
			<EmptyState title='No results found' />
		</div>
	),
};

export const SubTitleOnly: Story = {
	render: () => (
		<div style={{ height: 200 }}>
			<EmptyState subTitle='Try adjusting your filters.' />
		</div>
	),
};

export const NoIcon: Story = {
	render: () => (
		<div style={{ height: 280 }}>
			<EmptyState
				title='No communities yet'
				subTitle='You have not joined any communities.'
				action={{ label: 'Browse Communities', props: { onClick: () => {} } }}
			/>
		</div>
	),
};

export const IconSizes: Story = {
	render: () => (
		<Stack gap='2rem' width={600}>
			<div style={{ height: 200 }}>
				<EmptyState iconName='Folder' iconSize='2x' title='Small icon (2x)' />
			</div>
			<div style={{ height: 200 }}>
				<EmptyState iconName='Folder' iconSize='3x' title='Medium icon (3x, default)' />
			</div>
			<div style={{ height: 200 }}>
				<EmptyState iconName='Folder' iconSize='4x' title='Large icon (4x)' />
			</div>
		</Stack>
	),
};

export const CustomTitleTag: Story = {
	render: () => (
		<div style={{ height: 280 }}>
			<EmptyState
				iconName='BarChart'
				title='No analytics data'
				titleTag='h4'
				subTitle='Data will appear once your content gets views.'
			/>
		</div>
	),
};

export const CustomContainerClass: Story = {
	render: () => (
		<div style={{ height: 320 }}>
			<EmptyState
				iconName='VideoLibrary'
				title='No videos uploaded'
				subTitle='Upload your first video to get started.'
				action={{ label: 'Upload Video', props: { onClick: () => {} } }}
				containerClassName='border border-dashed'
			/>
		</div>
	),
};
