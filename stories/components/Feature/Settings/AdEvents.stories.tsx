import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import AdEvents from '@common/partial/Settings/AdConfiguration/AdEvents';
import { Frame, Stack } from '../../../_utils';

const meta: Meta<typeof AdEvents> = {
	title: 'Components/Feature/Settings/AdEvents',
	component: AdEvents,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof AdEvents>;

const Demo = ({ type, disabled }: { type: 'feed' | 'stream'; disabled?: boolean }) => {
	const [value, setValue] = useState<'card_fullscreen' | 'fullscreen'>('card_fullscreen');
	return (
		<Frame>
			<AdEvents
				fieldName='demo'
				type={type}
				value={value}
				onChange={setValue}
				disabled={disabled}
			/>
		</Frame>
	);
};

export const Default: Story = {
	render: () => <Demo type='feed' />,
};

export const StreamType: Story = {
	render: () => <Demo type='stream' />,
};

export const FullscreenSelected: Story = {
	render: () => {
		const [value, setValue] = useState<'card_fullscreen' | 'fullscreen'>('fullscreen');
		return (
			<Frame>
				<AdEvents fieldName='demo' type='feed' value={value} onChange={setValue} />
			</Frame>
		);
	},
};

export const Disabled: Story = {
	render: () => <Demo type='feed' disabled />,
};

export const FeedVsStream: Story = {
	render: () => (
		<Stack>
			<Demo type='feed' />
			<Demo type='stream' />
		</Stack>
	),
};
