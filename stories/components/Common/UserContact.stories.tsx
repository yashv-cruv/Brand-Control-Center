import type { Meta, StoryObj } from '@storybook/react';
import UserContact from '@components/UserContact';
import { Frame, Stack } from '../../_utils';

const meta: Meta<typeof UserContact> = {
	title: 'Components/Common/UserContact',
	component: UserContact,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof UserContact>;

export const Default: Story = {
	render: () => (
		<Frame width={400}>
			<UserContact
				name='Jane Doe'
				position='Product Manager'
				src='https://i.pravatar.cc/150?img=47'
				mail='jane.doe@example.com'
				phone='+1 234 567 890'
				onChat={() => alert('Chat opened')}
			/>
		</Frame>
	),
};

export const EmailOnly: Story = {
	render: () => (
		<Frame width={400}>
			<UserContact
				name='John Smith'
				position='Engineer'
				src='https://i.pravatar.cc/150?img=12'
				mail='john.smith@example.com'
			/>
		</Frame>
	),
};

export const NoAvatar: Story = {
	render: () => (
		<Frame width={400}>
			<UserContact
				name='Alex Johnson'
				position='Designer'
				src=''
				mail='alex@example.com'
				phone='+1 987 654 321'
			/>
		</Frame>
	),
};

export const AllVariants: Story = {
	render: () => (
		<Stack gap='1rem' width={420}>
			<UserContact
				name='Alice Brown'
				position='CEO'
				src='https://i.pravatar.cc/150?img=5'
				mail='alice@company.com'
				phone='+1 111 222 333'
				onChat={() => {}}
			/>
			<UserContact
				name='Bob Wilson'
				src='https://i.pravatar.cc/150?img=8'
				mail='bob@company.com'
			/>
		</Stack>
	),
};
