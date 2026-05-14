import type { Meta, StoryObj } from '@storybook/react';
import Tooltips from '@components/bootstrap/Tooltips';
import Button from '@components/bootstrap/Button';
import Badge from '@components/bootstrap/Badge';

const meta: Meta<typeof Tooltips> = {
	title: 'UI/Bootstrap/Tooltips',
	component: Tooltips,
};

export default meta;
type Story = StoryObj<typeof Tooltips>;

export const Default: Story = {
	render: () => (
		<Tooltips title='This is a tooltip'>
			<Button color='primary'>Hover me</Button>
		</Tooltips>
	),
};

export const Placements: Story = {
	render: () => (
		<div
			style={{
				display: 'flex',
				gap: '1rem',
				flexWrap: 'wrap',
				justifyContent: 'center',
				padding: '3rem',
			}}>
			{(['top', 'bottom', 'left', 'right'] as const).map((placement) => (
				<Tooltips key={placement} title={`Placed on ${placement}`} placement={placement}>
					<Button color='primary' isOutline>
						{placement}
					</Button>
				</Tooltips>
			))}
		</div>
	),
};

export const OnText: Story = {
	render: () => (
		<p>
			Hover over{' '}
			<Tooltips title='Tooltip on inline text' isDisplayInline>
				<span style={{ textDecoration: 'underline dotted', cursor: 'help' }}>
					this text
				</span>
			</Tooltips>{' '}
			to see the tooltip.
		</p>
	),
};

export const OnBadge: Story = {
	render: () => (
		<Tooltips title='3 pending reviews'>
			<Badge color='warning' rounded='pill'>
				3
			</Badge>
		</Tooltips>
	),
};

export const WithDelay: Story = {
	render: () => (
		<Tooltips title='Appears after 500ms' startDelay={500} delay={300}>
			<Button color='secondary'>Delayed Tooltip</Button>
		</Tooltips>
	),
};
