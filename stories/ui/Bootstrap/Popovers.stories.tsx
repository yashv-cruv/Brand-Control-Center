import type { Meta, StoryObj } from '@storybook/react';
import Popovers from '@components/bootstrap/Popovers';
import Button from '@components/bootstrap/Button';

const meta: Meta<typeof Popovers> = {
	title: 'UI/Bootstrap/Popovers',
	component: Popovers,
};

export default meta;
type Story = StoryObj<typeof Popovers>;

export const ClickTrigger: Story = {
	render: () => (
		<div style={{ padding: '4rem' }}>
			<Popovers
				title='Popover Title'
				desc='This is the popover body. Click the button to toggle.'
				trigger='click'>
				<Button color='primary'>Click me</Button>
			</Popovers>
		</div>
	),
};

export const HoverTrigger: Story = {
	render: () => (
		<div style={{ padding: '4rem' }}>
			<Popovers title='Hover Popover' desc='Triggered on mouse hover.' trigger='hover'>
				<Button color='secondary'>Hover me</Button>
			</Popovers>
		</div>
	),
};

export const Placements: Story = {
	render: () => (
		<div
			style={{
				display: 'flex',
				gap: '1.5rem',
				flexWrap: 'wrap',
				justifyContent: 'center',
				padding: '4rem',
			}}>
			{(['top', 'bottom', 'left', 'right'] as const).map((placement) => (
				<Popovers
					key={placement}
					title={`${placement} popover`}
					desc={`Placed on ${placement}.`}
					placement={placement}
					trigger='click'>
					<Button color='primary' isOutline>
						{placement}
					</Button>
				</Popovers>
			))}
		</div>
	),
};

export const NoTitle: Story = {
	render: () => (
		<div style={{ padding: '4rem' }}>
			<Popovers desc='A popover without a title.' trigger='click'>
				<Button color='info'>No Title</Button>
			</Popovers>
		</div>
	),
};
