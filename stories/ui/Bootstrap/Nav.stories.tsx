import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import Nav, { NavItem } from '@components/bootstrap/Nav';

const meta: Meta<typeof Nav> = {
	title: 'UI/Bootstrap/Nav',
	component: Nav,
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof Nav>;

const PillsDemo = () => {
	const [active, setActive] = useState('home');
	return (
		<Nav design='pills'>
			{(['home', 'profile', 'settings'] as const).map((item) => (
				<NavItem key={item} isActive={active === item}>
					<span
						role='button'
						style={{ cursor: 'pointer', textTransform: 'capitalize' }}
						onClick={() => setActive(item)}
						onKeyDown={() => setActive(item)}>
						{item}
					</span>
				</NavItem>
			))}
		</Nav>
	);
};

const TabsDemo = () => {
	const [active, setActive] = useState('tab1');
	const tabs = [
		{ id: 'tab1', label: 'Overview' },
		{ id: 'tab2', label: 'Analytics' },
		{ id: 'tab3', label: 'Reports' },
	];
	return (
		<Nav design='tabs'>
			{tabs.map(({ id, label }) => (
				<NavItem key={id} isActive={active === id}>
					<span
						role='button'
						style={{ cursor: 'pointer' }}
						onClick={() => setActive(id)}
						onKeyDown={() => setActive(id)}>
						{label}
					</span>
				</NavItem>
			))}
		</Nav>
	);
};

export const Pills: Story = {
	render: () => <PillsDemo />,
};

export const Tabs: Story = {
	render: () => <TabsDemo />,
};

export const Fill: Story = {
	render: () => (
		<Nav design='pills' isFill>
			<NavItem isActive>
				<span>Active</span>
			</NavItem>
			<NavItem>
				<span>Link</span>
			</NavItem>
			<NavItem isDisable>
				<span>Disabled</span>
			</NavItem>
		</Nav>
	),
};

export const Vertical: Story = {
	render: () => (
		<Nav design='pills' isVertical style={{ width: 200 }}>
			<NavItem isActive>
				<span>Dashboard</span>
			</NavItem>
			<NavItem>
				<span>Users</span>
			</NavItem>
			<NavItem>
				<span>Settings</span>
			</NavItem>
		</Nav>
	),
};
