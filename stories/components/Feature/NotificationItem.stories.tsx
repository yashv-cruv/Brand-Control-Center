import type { Meta, StoryObj } from '@storybook/react';
import type { IMessage } from '@novu/notification-center';
import NotificationItem from '@components/NotificationItem';
import { Frame, Stack } from '../../_utils';

const meta: Meta<typeof NotificationItem> = {
	title: 'Components/Feature/NotificationItem',
	component: NotificationItem,
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof NotificationItem>;

const makeNotification = (overrides: Partial<IMessage> = {}): IMessage =>
	({
		_id: 'notif-001',
		content: 'Your community <strong>Acme Corp</strong> has been approved.',
		read: false,
		createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
		...overrides,
	}) as IMessage;

export const Default: Story = {
	render: () => (
		<Frame width={480}>
			<NotificationItem
				notification={makeNotification()}
				handleNotificationClick={() => {}}
				markAsRead={() => {}}
				markAsUnRead={() => {}}
				removeMessage={() => {}}
			/>
		</Frame>
	),
};

export const Read: Story = {
	render: () => (
		<Frame width={480}>
			<NotificationItem
				notification={makeNotification({ _id: 'notif-002', read: true })}
				handleNotificationClick={() => {}}
				markAsRead={() => {}}
				markAsUnRead={() => {}}
				removeMessage={() => {}}
			/>
		</Frame>
	),
};

export const OldNotification: Story = {
	render: () => (
		<Frame width={480}>
			<NotificationItem
				notification={makeNotification({
					_id: 'notif-003',
					read: false,
					createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
					content: 'Your import job completed successfully.',
				})}
				handleNotificationClick={() => {}}
				markAsRead={() => {}}
				markAsUnRead={() => {}}
				removeMessage={() => {}}
			/>
		</Frame>
	),
};

export const Feed: Story = {
	render: () => (
		<Frame width={480}>
			<Stack gap='0'>
				<NotificationItem
					notification={makeNotification({
						_id: 'n1',
						read: false,
						content: 'New member joined your community.',
					})}
					handleNotificationClick={() => {}}
					markAsRead={() => {}}
					markAsUnRead={() => {}}
					removeMessage={() => {}}
				/>
				<NotificationItem
					notification={makeNotification({
						_id: 'n2',
						read: true,
						content: 'Your post received 10 likes.',
					})}
					handleNotificationClick={() => {}}
					markAsRead={() => {}}
					markAsUnRead={() => {}}
					removeMessage={() => {}}
				/>
				<NotificationItem
					notification={makeNotification({
						_id: 'n3',
						read: false,
						content: 'Brand <strong>Globex</strong> invited you to collaborate.',
						createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
					})}
					handleNotificationClick={() => {}}
					markAsRead={() => {}}
					markAsUnRead={() => {}}
					removeMessage={() => {}}
				/>
			</Stack>
		</Frame>
	),
};
