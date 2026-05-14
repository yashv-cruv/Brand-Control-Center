import type { Meta, StoryObj } from '@storybook/react';
import Button from '@components/bootstrap/Button';

const meta: Meta<typeof Button> = {
	title: 'UI/Bootstrap/Button',
	component: Button,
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
		size: { control: 'inline-radio', options: ['sm', undefined, 'lg'] },
		isOutline: { control: 'boolean' },
		isLight: { control: 'boolean' },
		isLink: { control: 'boolean' },
		isDisable: { control: 'boolean' },
		rounded: {
			control: 'select',
			options: [undefined, 0, 1, 2, 3, 'pill', 'circle'],
		},
	},
	args: {
		children: 'Button',
	},
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
	args: {
		color: 'primary',
		children: 'Primary',
	},
};

export const Secondary: Story = {
	args: {
		color: 'secondary',
		children: 'Secondary',
	},
};

export const Outline: Story = {
	args: {
		color: 'primary',
		isOutline: true,
		children: 'Outline',
	},
};

export const Light: Story = {
	args: {
		color: 'primary',
		isLight: true,
		children: 'Light',
	},
};

export const Sizes: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
			<Button color='primary' size='sm'>
				Small
			</Button>
			<Button color='primary'>Default</Button>
			<Button color='primary' size='lg'>
				Large
			</Button>
		</div>
	),
};

export const WithIcon: Story = {
	args: {
		color: 'primary',
		icon: 'Add',
		children: 'Add Item',
	},
};

export const Disabled: Story = {
	args: {
		color: 'primary',
		isDisable: true,
		children: 'Disabled',
	},
};

export const AllColors: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
			{(
				['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'dark'] as const
			).map((color) => (
				<Button key={color} color={color}>
					{color}
				</Button>
			))}
		</div>
	),
};
