import type { Meta, StoryObj } from '@storybook/react';
import Search from '@components/Search';
import { Frame } from '../../_utils';

const meta: Meta<typeof Search> = {
	title: 'Components/Common/Search',
	component: Search,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof Search>;

export const Default: Story = {
	render: () => (
		<Frame>
			<div
				style={{
					border: '1px solid #dee2e6',
					borderRadius: 20,
					padding: '4px 12px',
					boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
				}}>
				<Search />
			</div>
		</Frame>
	),
};
