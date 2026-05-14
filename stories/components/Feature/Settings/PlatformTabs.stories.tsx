import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import PlatformTabs, { PLATFORMS } from '@common/partial/Settings/AdConfiguration/PlatformTabs';
import { Frame } from '../../../_utils';

const meta: Meta<typeof PlatformTabs> = {
	title: 'Components/Feature/Settings/PlatformTabs',
	component: PlatformTabs,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof PlatformTabs>;

export const Default: Story = {
	render: () => {
		const [active, setActive] = useState('web');
		return (
			<Frame width={600}>
				<PlatformTabs activeTab={active} onTabChange={setActive} />
				<p className='text-muted small'>Active: {active}</p>
			</Frame>
		);
	},
};

export const ActiveIOS: Story = {
	render: () => {
		const [active, setActive] = useState('ios');
		return (
			<Frame width={600}>
				<PlatformTabs activeTab={active} onTabChange={setActive} />
			</Frame>
		);
	},
};

export const ActiveAndroid: Story = {
	render: () => {
		const [active, setActive] = useState('android');
		return (
			<Frame width={600}>
				<PlatformTabs activeTab={active} onTabChange={setActive} />
			</Frame>
		);
	},
};

export const ActiveMobileWeb: Story = {
	render: () => {
		const [active, setActive] = useState('mobileweb');
		return (
			<Frame width={600}>
				<PlatformTabs activeTab={active} onTabChange={setActive} />
			</Frame>
		);
	},
};
