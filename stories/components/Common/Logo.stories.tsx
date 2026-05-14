import type { Meta, StoryObj } from '@storybook/react';
import Logo from '@components/Logo';

const meta: Meta<typeof Logo> = {
	title: 'Components/Common/Logo',
	component: Logo,
	argTypes: {
		width: { control: { type: 'range', min: 60, max: 400, step: 10 } },
	},
};

export default meta;
type Story = StoryObj<typeof Logo>;

export const Default: Story = {
	args: { width: 200 },
};

export const Sizes: Story = {
	render: () => (
		<div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
			<Logo width={100} />
			<Logo width={200} />
			<Logo width={320} />
		</div>
	),
};

export const DarkMode: Story = {
	render: () => (
		<div style={{ background: '#212529', padding: '2rem', borderRadius: 8 }}>
			<Logo width={200} />
		</div>
	),
};
