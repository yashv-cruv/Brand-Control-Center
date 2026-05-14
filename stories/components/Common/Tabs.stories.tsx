import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import Tabs from '@components/Tabs';

const meta: Meta<typeof Tabs> = {
	title: 'Components/Common/Tabs',
	component: Tabs,
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof Tabs>;

const TabsDemo = ({ tabs }: { tabs: string[] }) => {
	const [activeTab, setActiveTab] = useState(tabs[0]);
	return (
		<div>
			<div style={{ display: 'flex', borderBottom: '1px solid #dee2e6' }}>
				<Tabs tabs={tabs} activeTab={activeTab} onSetActiveTab={setActiveTab} />
			</div>
			<div style={{ padding: '1rem', color: '#6c757d' }}>
				Active tab: <strong>{activeTab}</strong>
			</div>
		</div>
	);
};

export const Default: Story = {
	render: () => <TabsDemo tabs={['Overview', 'Analytics', 'Settings']} />,
};

export const ManyTabs: Story = {
	render: () => (
		<TabsDemo tabs={['Dashboard', 'Users', 'Brands', 'Content', 'Reports', 'Billing']} />
	),
};
