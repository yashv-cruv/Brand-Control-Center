import type { Meta, StoryObj } from '@storybook/react';
import ConfidenceBadge from '@components/ConfidenceBadge';

const meta: Meta<typeof ConfidenceBadge> = {
	title: 'Components/Common/ConfidenceBadge',
	component: ConfidenceBadge,
	args: {
		confidence: 75,
	},
};

export default meta;
type Story = StoryObj<typeof ConfidenceBadge>;

export const Default: Story = {};

export const Levels: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
			<ConfidenceBadge confidence={20} />
			<ConfidenceBadge confidence={45} />
			<ConfidenceBadge confidence={70} />
			<ConfidenceBadge confidence={90} />
			<ConfidenceBadge confidence={100} />
		</div>
	),
};
