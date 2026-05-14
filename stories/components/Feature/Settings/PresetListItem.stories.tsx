import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { PresetListItem } from '@common/partial/Settings/AdConfiguration/Presets';
import { Stack } from '../../../_utils';

const meta: Meta<typeof PresetListItem> = {
	title: 'Components/Feature/Settings/PresetListItem',
	component: PresetListItem,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof PresetListItem>;

const basePreset = {
	id: 'preset-abc123',
	name: 'Default Preset',
	description: 'Standard ad configuration for all environments',
	isDefault: false,
	platforms: ['web', 'ios'],
	createdAt: '2024-01-15T10:00:00.000Z',
	updatedAt: '2024-03-20T14:30:00.000Z',
	onDelete: fn(),
	onDuplicate: fn(),
};

export const Default: Story = {
	render: () => (
		<Stack width={800}>
			<PresetListItem {...basePreset} />
		</Stack>
	),
};

export const DefaultPreset: Story = {
	render: () => (
		<Stack width={800}>
			<PresetListItem {...basePreset} name='Global Default' isDefault />
		</Stack>
	),
};

export const AllPlatforms: Story = {
	render: () => (
		<Stack width={800}>
			<PresetListItem
				{...basePreset}
				name='All Platforms Preset'
				platforms={['web', 'mobileweb', 'ios', 'android']}
			/>
		</Stack>
	),
};

export const NoPlatforms: Story = {
	render: () => (
		<Stack width={800}>
			<PresetListItem {...basePreset} name='Unconfigured Preset' platforms={[]} />
		</Stack>
	),
};

export const LongText: Story = {
	render: () => (
		<Stack width={800}>
			<PresetListItem
				{...basePreset}
				name='This Is A Very Long Preset Name That Should Truncate Gracefully Without Breaking Layout'
				description='A very detailed description explaining all the nuances of this ad configuration preset including in-feed ads, in-stream ads, sponsored takeovers, and all other settings that might be relevant to the end user of this feature.'
			/>
		</Stack>
	),
};

export const NoDescription: Story = {
	render: () => (
		<Stack width={800}>
			<PresetListItem {...basePreset} description='' />
		</Stack>
	),
};

export const MultipleItems: Story = {
	render: () => {
		const [deletedIds, setDeletedIds] = useState<string[]>([]);
		const presets = [
			{
				...basePreset,
				id: 'p1',
				name: 'Global Default',
				isDefault: true,
				platforms: ['web', 'mobileweb', 'ios', 'android'],
			},
			{ ...basePreset, id: 'p2', name: 'Mobile Only', platforms: ['ios', 'android'] },
			{
				...basePreset,
				id: 'p3',
				name: 'Web Preset',
				description: '',
				platforms: ['web', 'mobileweb'],
			},
		].filter((p) => !deletedIds.includes(p.id));

		return (
			<Stack width={800}>
				{presets.map((preset) => (
					<PresetListItem
						key={preset.id}
						{...preset}
						onDelete={(id, name) => {
							fn()(id, name);
							setDeletedIds((prev) => [...prev, id]);
						}}
						onDuplicate={fn()}
					/>
				))}
			</Stack>
		);
	},
};
