import type { Meta, StoryObj } from '@storybook/react';
import Spinner from '@components/bootstrap/Spinner';
import Button from '@components/bootstrap/Button';

const meta: Meta<typeof Spinner> = {
	title: 'UI/Bootstrap/Spinner',
	component: Spinner,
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
		size: { control: 'select', options: ['sm', undefined, 'lg'] },
		isGrow: { control: 'boolean' },
		isSmall: { control: 'boolean' },
		inButton: { control: 'boolean' },
	},
	args: {
		children: 'Loading...',
	},
};

export default meta;
type Story = StoryObj<typeof Spinner>;

export const Default: Story = {};

export const Grow: Story = {
	args: { isGrow: true },
};

export const AllColors: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
			{(['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as const).map(
				(color) => (
					<Spinner key={color} color={color} />
				),
			)}
		</div>
	),
};

export const Sizes: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
			<Spinner color='primary' isSmall />
			<Spinner color='primary' />
			<Spinner color='primary' size='3rem' />
		</div>
	),
};

export const InButton: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: '1rem' }}>
			<Button color='primary' isDisable>
				<Spinner inButton color='primary' isSmall />
				Loading...
			</Button>
			<Button color='secondary' isDisable>
				<Spinner inButton='onlyIcon' color='secondary' isSmall />
			</Button>
		</div>
	),
};
