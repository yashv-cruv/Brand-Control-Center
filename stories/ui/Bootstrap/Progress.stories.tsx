import type { Meta, StoryObj } from '@storybook/react';
import Progress from '@components/bootstrap/Progress';

const meta: Meta<typeof Progress> = {
	title: 'UI/Bootstrap/Progress',
	component: Progress,
	parameters: { layout: 'padded' },
	decorators: [
		(Story) => (
			<div style={{ maxWidth: 480, width: '100%', padding: '1rem' }}>
				<Story />
			</div>
		),
	],
	argTypes: {
		value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
		color: {
			control: 'select',
			options: ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'dark'],
		},
		isAnimated: { control: 'boolean' },
		isStriped: { control: 'boolean' },
		isAutoColor: { control: 'boolean' },
		height: { control: { type: 'number', min: 4, max: 40 } },
	},
	args: {
		value: 60,
		color: 'primary',
	},
};

export default meta;
type Story = StoryObj<typeof Progress>;

export const Default: Story = {
	args: {
		value: 27,
	},

	render: (args) => <Progress {...args} />,
};

export const AllColors: Story = {
	args: {
		value: 18,
	},

	render: () => (
		<div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
			{(['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as const).map(
				(color) => (
					<Progress key={color} value={60} color={color} />
				),
			)}
		</div>
	),
};

export const Striped: Story = {
	args: { value: 75, color: 'primary', isStriped: true },
	render: (args) => <Progress {...args} />,
};

export const Animated: Story = {
	args: { value: 50, color: 'success', isAnimated: true },
	render: (args) => <Progress {...args} />,
};

export const AutoColor: Story = {
	render: () => (
		<div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
			{[15, 35, 60, 85].map((value) => (
				<Progress key={value} value={value} isAutoColor />
			))}
		</div>
	),
};

export const CustomHeight: Story = {
	args: { value: 70, color: 'primary', height: 20 },
	render: (args) => <Progress {...args} />,
};

export const Stacked: Story = {
	render: () => (
		<Progress>
			<Progress value={30} color='primary' isOnlyBar />
			<Progress value={20} color='success' isOnlyBar />
			<Progress value={15} color='warning' isOnlyBar />
		</Progress>
	),
};
