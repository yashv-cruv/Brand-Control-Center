import type { Meta, StoryObj } from '@storybook/react';
import Badge from '@components/bootstrap/Badge';

const meta: Meta<typeof Badge> = {
	title: 'UI/Bootstrap/Badge',
	component: Badge,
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
		rounded: {
			control: 'select',
			options: [undefined, 0, 1, 2, 3, 'pill'],
		},
	},
	args: {
		children: 'Badge',
		color: 'primary',
	},
};

export default meta;
type Story = StoryObj<typeof Badge>;

export const Default: Story = {};

export const AllColors: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
			{(
				[
					'primary',
					'secondary',
					'success',
					'info',
					'warning',
					'danger',
					'light',
					'dark',
				] as const
			).map((color) => (
				<Badge key={color} color={color}>
					{color}
				</Badge>
			))}
		</div>
	),
};

export const Light: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
			{(['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as const).map(
				(color) => (
					<Badge key={color} color={color} isLight>
						{color}
					</Badge>
				),
			)}
		</div>
	),
};

export const Rounded: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
			<Badge color='primary'>Default</Badge>
			<Badge color='primary' rounded='pill'>
				Pill
			</Badge>
			<Badge color='primary' rounded='circle'>
				Circle
			</Badge>
			<Badge color='primary' rounded={0}>
				Square
			</Badge>
		</div>
	),
};

export const WithShadow: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
			<Badge color='primary' shadow='sm'>
				Shadow SM
			</Badge>
			<Badge color='primary' shadow='default'>
				Shadow
			</Badge>
			<Badge color='primary' shadow='lg'>
				Shadow LG
			</Badge>
		</div>
	),
};
