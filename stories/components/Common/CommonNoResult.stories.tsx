import type { Meta, StoryObj } from '@storybook/react';
import NoResultsState from '@common/partial/CommonNoResult';
import { Stack } from '../../_utils';

const meta: Meta<typeof NoResultsState> = {
	title: 'Components/Common/NoResultsState',
	component: NoResultsState,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof NoResultsState>;

// ── Stories ───────────────────────────────────────────────────────────────────

export const Default: Story = {
	render: () => (
		<div style={{ height: 280 }}>
			<NoResultsState />
		</div>
	),
};

export const WithIcon: Story = {
	render: () => (
		<div style={{ height: 280 }}>
			<NoResultsState
				iconName='SearchOff'
				title='No Results Found'
				subTitle='Try adjusting your search or filters.'
			/>
		</div>
	),
};

export const CustomTitles: Story = {
	render: () => (
		<div style={{ height: 280 }}>
			<NoResultsState
				title='No posts matched'
				subTitle='Clear your filters or try a different keyword.'
			/>
		</div>
	),
};

export const TitleOnly: Story = {
	render: () => (
		<div style={{ height: 240 }}>
			<NoResultsState title='Nothing to show' subTitle='' />
		</div>
	),
};

export const NoBackground: Story = {
	render: () => (
		<div style={{ height: 280, border: '1px dashed #ccc', borderRadius: 8 }}>
			<NoResultsState
				title='No communities found'
				subTitle='Please try different keywords.'
				hasBackground={false}
			/>
		</div>
	),
};

export const Hidden: Story = {
	render: () => (
		<div style={{ height: 280, border: '1px dashed #ccc', borderRadius: 8, padding: 16 }}>
			<p style={{ marginBottom: 8, fontSize: 13, color: '#888' }}>
				isShown=false — component renders nothing:
			</p>
			<NoResultsState isShown={false} />
		</div>
	),
};

export const IconSizes: Story = {
	render: () => (
		<Stack gap='2rem' width={700}>
			<div style={{ height: 200 }}>
				<NoResultsState
					iconName='Inbox'
					iconSize='2x'
					title='Small icon (2x, default)'
					subTitle=''
				/>
			</div>
			<div style={{ height: 200 }}>
				<NoResultsState
					iconName='Inbox'
					iconSize='3x'
					title='Medium icon (3x)'
					subTitle=''
				/>
			</div>
			<div style={{ height: 200 }}>
				<NoResultsState
					iconName='Inbox'
					iconSize='4x'
					title='Large icon (4x)'
					subTitle=''
				/>
			</div>
		</Stack>
	),
};

export const CustomTitleTag: Story = {
	render: () => (
		<div style={{ height: 280 }}>
			<NoResultsState
				iconName='BarChart'
				title='No analytics data'
				titleTag='h4'
				subTitle='Data will appear once your content receives views.'
			/>
		</div>
	),
};

export const CustomContainerStyles: Story = {
	render: () => (
		<div style={{ height: 320 }}>
			<NoResultsState
				title='No videos found'
				subTitle='Upload or share a video to get started.'
				containerClassName='border border-dashed'
				containerStyles={{ borderRadius: 12, padding: 24 }}
			/>
		</div>
	),
};

export const CustomIconStyles: Story = {
	render: () => (
		<div style={{ height: 280 }}>
			<NoResultsState
				iconName='PhotoLibrary'
				iconSize='3x'
				iconStyles={{ color: '#7c3aed' }}
				title='No media found'
				subTitle='Upload images or videos to see them here.'
			/>
		</div>
	),
};
