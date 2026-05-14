import type { Meta, StoryObj } from '@storybook/react';
import Alert from '@components/bootstrap/Alert';

const meta: Meta<typeof Alert> = {
	title: 'UI/Bootstrap/Alert',
	component: Alert,
	argTypes: {
		color: {
			control: 'select',
			options: [
				'primary',
				'secondary',
				'success',
				'info',
				'warning',
				'danger',
				'light',
				'dark',
			],
		},
		isLight: { control: 'boolean' },
		isOutline: { control: 'boolean' },
		isDismissible: { control: 'boolean' },
		icon: { control: 'text' },
	},
	args: {
		children: 'This is an alert message.',
		color: 'primary',
	},
};

export default meta;
type Story = StoryObj<typeof Alert>;

export const Default: Story = {};

export const AllColors: Story = {
	render: () => (
		<div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
			{(['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as const).map(
				(color) => (
					<Alert key={color} color={color}>
						This is a <strong>{color}</strong> alert.
					</Alert>
				),
			)}
		</div>
	),
};

export const Light: Story = {
	render: () => (
		<div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
			{(['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as const).map(
				(color) => (
					<Alert key={color} color={color} isLight>
						Light <strong>{color}</strong> alert.
					</Alert>
				),
			)}
		</div>
	),
};

export const Outline: Story = {
	render: () => (
		<div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
			{(['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as const).map(
				(color) => (
					<Alert key={color} color={color} isOutline borderWidth={1}>
						Outline <strong>{color}</strong> alert.
					</Alert>
				),
			)}
		</div>
	),
};

export const Dismissible: Story = {
	args: {
		color: 'warning',
		isDismissible: true,
		children: 'Click × to dismiss this alert.',
	},
};

export const WithIcon: Story = {
	args: {
		color: 'success',
		icon: 'CheckCircle',
		children: 'Action completed successfully.',
	},
};
