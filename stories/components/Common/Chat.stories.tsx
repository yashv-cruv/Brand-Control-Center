import type { Meta, StoryObj } from '@storybook/react';
import Chat, { ChatAvatar, ChatListItem, ChatGroup } from '@components/Chat';
import { Stack, Frame } from '../../_utils';

const meta: Meta<typeof Chat> = {
	title: 'Components/Common/Chat',
	component: Chat,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof Chat>;

const AVATAR = 'https://i.pravatar.cc/64?img=5';
const AVATAR2 = 'https://i.pravatar.cc/64?img=8';

const MESSAGES_A = [
	{ id: 1, message: 'Hey! How are you doing?' },
	{ id: 2, message: 'Saw your update — looks great!' },
];
const MESSAGES_B = [{ id: 3, message: 'Thanks! Just pushed the final changes.' }];

export const Avatars: Story = {
	render: () => (
		<Stack>
			<ChatAvatar src={AVATAR} size={48} isOnline color='primary' />
			<ChatAvatar src={AVATAR2} size={64} unreadMessage={3} color='success' />
			<ChatAvatar size={48} color='danger' />
		</Stack>
	),
};

export const ListItems: Story = {
	render: () => (
		<Frame width={380}>
			<div className='row g-0'>
				<ChatListItem
					src={AVATAR}
					name='Alice'
					surname='Johnson'
					latestMessage='Hey! How are you doing?'
					lastSeenTime='2 min ago'
					isOnline
					isActive
				/>
				<ChatListItem
					src={AVATAR2}
					name='Bob'
					surname='Smith'
					latestMessage='Thanks! Looks great.'
					unreadMessage={3}
				/>
				<ChatListItem
					src=''
					name='Carol'
					surname='Davis'
					latestMessage='Will check later.'
					color='warning'
				/>
			</div>
		</Frame>
	),
};

export const Conversation: Story = {
	render: () => (
		<Frame width={480}>
			<div className='chat'>
				<ChatGroup
					user={{ src: AVATAR, isOnline: true, color: 'primary' }}
					messages={MESSAGES_A}
				/>
				<ChatGroup
					isReply
					user={{ src: AVATAR2, color: 'success' }}
					messages={MESSAGES_B}
				/>
			</div>
		</Frame>
	),
};
