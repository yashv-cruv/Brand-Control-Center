import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import ListGroup, { ListGroupItem } from '@components/bootstrap/ListGroup';

const meta: Meta<typeof ListGroup> = {
	title: 'UI/Bootstrap/ListGroup',
	component: ListGroup,
};

export default meta;
type Story = StoryObj<typeof ListGroup>;

export const Default: Story = {
	render: () => (
		<ListGroup style={{ maxWidth: 320 }}>
			<ListGroupItem>Dashboard</ListGroupItem>
			<ListGroupItem isActive>Users</ListGroupItem>
			<ListGroupItem>Settings</ListGroupItem>
			<ListGroupItem isDisable>Billing (disabled)</ListGroupItem>
		</ListGroup>
	),
};

export const Interactive: Story = {
	render: () => {
		const ITEMS = ['Dashboard', 'Users', 'Settings', 'Billing'];
		const [active, setActive] = useState('Users');
		return (
			<ListGroup style={{ maxWidth: 320 }}>
				{ITEMS.map((item) => (
					<ListGroupItem
						key={item}
						tag='button'
						isActive={active === item}
						onClick={() => setActive(item)}
						{...({ type: 'button' } as any)}>
						{item}
					</ListGroupItem>
				))}
			</ListGroup>
		);
	},
};

export const Links: Story = {
	render: () => (
		<ListGroup style={{ maxWidth: 320 }}>
			<ListGroupItem tag='a' {...({ href: '#dashboard' } as any)}>
				Dashboard
			</ListGroupItem>
			<ListGroupItem tag='a' isActive {...({ href: '#users' } as any)}>
				Users
			</ListGroupItem>
			<ListGroupItem tag='a' {...({ href: '#settings' } as any)}>
				Settings
			</ListGroupItem>
			<ListGroupItem tag='a' isDisable {...({ href: '#billing' } as any)}>
				Billing
			</ListGroupItem>
		</ListGroup>
	),
};

export const Colors: Story = {
	render: () => (
		<ListGroup style={{ maxWidth: 320 }}>
			{(['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as const).map(
				(color) => (
					<ListGroupItem key={color} color={color}>
						{color}
					</ListGroupItem>
				),
			)}
		</ListGroup>
	),
};

export const Flush: Story = {
	render: () => (
		<ListGroup isFlush style={{ maxWidth: 320 }}>
			<ListGroupItem>Item One</ListGroupItem>
			<ListGroupItem>Item Two</ListGroupItem>
			<ListGroupItem>Item Three</ListGroupItem>
		</ListGroup>
	),
};

export const Numbered: Story = {
	render: () => (
		<ListGroup isNumbered tag='ol' style={{ maxWidth: 320 }}>
			<ListGroupItem tag='li'>First item</ListGroupItem>
			<ListGroupItem tag='li'>Second item</ListGroupItem>
			<ListGroupItem tag='li'>Third item</ListGroupItem>
		</ListGroup>
	),
};

export const Horizontal: Story = {
	render: () => (
		<ListGroup isHorizontal>
			<ListGroupItem>One</ListGroupItem>
			<ListGroupItem>Two</ListGroupItem>
			<ListGroupItem>Three</ListGroupItem>
		</ListGroup>
	),
};
