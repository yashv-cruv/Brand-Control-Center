import React, { FC, KeyboardEvent } from 'react';
import { IMessage } from '@novu/notification-center';
import Button from './bootstrap/Button';
import Tooltips from './bootstrap/Tooltips';

interface INotificationItemProps {
	notification: IMessage;
	handleNotificationClick: (notification: IMessage) => void;
	markAsRead?: (notificationId: string) => void;
	markAsUnRead?: (notificationId: string) => void;
	removeMessage?: (notificationId: string) => void;
}

const NotificationItem: FC<INotificationItemProps> = ({
	notification,
	handleNotificationClick,
	markAsRead,
	markAsUnRead,
	removeMessage,
}) => {
	// Check if notification has been read
	const isRead = notification.read;

	// Extract time information for display
	const getRelativeTime = (timestamp: string | number | Date) => {
		if (!timestamp) return '';

		const now = new Date();
		const date = new Date(timestamp);
		const diffInMs = now.getTime() - date.getTime();
		const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
		const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));

		if (diffInMinutes < 60) {
			return `${diffInMinutes} minutes ago`;
		}

		if (diffInHours < 24) {
			return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
		}

		return `${Math.floor(diffInHours / 24)} days ago`;
	};

	// Handle mark as read action
	const handleMarkAsUnread = (e: React.MouseEvent) => {
		e.stopPropagation();
		if (markAsUnRead && notification._id) {
			markAsUnRead(notification._id);
		}
	};

	// Handle mark as unread action
	const handleMarkAsRead = (e: React.MouseEvent) => {
		e.stopPropagation();
		if (markAsRead && notification._id) {
			markAsRead(notification._id);
		}
	};

	// Handle remove message action
	const handleRemoveMessage = (e: React.MouseEvent) => {
		e.stopPropagation();
		if (removeMessage && notification._id) {
			removeMessage(notification._id);
		}
	};

	// Handle keyboard interaction for accessibility
	const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			handleNotificationClick(notification);
		}
	};

	return (
		<div
			className={`notification-item d-flex justify-content-between position-relative cursor-pointer overflow-hidden border-radius-8  ${
				isRead ? 'read' : 'unread'
			}`}
			onClick={() => handleNotificationClick(notification)}
			onKeyDown={handleKeyDown}
			tabIndex={0}
			role='button'
			aria-label={`Notification: ${
				typeof notification.content === 'string' ? notification.content : 'New notification'
			}`}
			style={{
				padding: '16px',
				backgroundColor: isRead ? '#fff' : '#f5f8fa',
				borderBottom: '1px solid #eaecef',
				margin: '10px 15px',
			}}>
			{/* Vertical colored bar */}
			{!isRead && (
				<div
					className='notification-accent position-absolute start-0 top-0 bottom-0 w-4px'
					style={{
						backgroundColor: '#dc3545',
					}}
				/>
			)}

			<div
				className='notification-content'
				style={{
					marginLeft: !isRead ? '8px' : '0',
					flexGrow: 1,
				}}>
				{/* Notification title/message */}
				<div
					className='notification-message fs-14px margin-bottom-4'
					style={{
						fontWeight: isRead ? '400' : '500',
						color: '#333',
					}}
					dangerouslySetInnerHTML={{
						__html:
							typeof notification.content === 'string' ? notification.content : '',
					}}
				/>

				{/* Timestamp */}
				<div className='notification-time text-gray-600 fs-12px'>
					{getRelativeTime(notification.createdAt)}
				</div>
			</div>
			{/* Dropdown for actions */}
			<div className='d-flex flex-column gap-1'>
				{isRead && (
					<Tooltips title='Mark as unread' className='mb-3'>
						<Button
							icon='MarkEmailUnread'
							color='light'
							isLight
							onClick={handleMarkAsUnread}
						/>
					</Tooltips>
				)}
				{!isRead && (
					<Tooltips title='Mark as read' className='mb-3'>
						<Button
							icon='MarkEmailRead'
							color='light'
							isLight
							onClick={handleMarkAsRead}
						/>
					</Tooltips>
				)}
				<Tooltips title='Delete message' className='mb-3'>
					<Button
						icon='Delete'
						color='light'
						isLight
						onClick={handleRemoveMessage}
						aria-label='Delete'
					/>
				</Tooltips>
			</div>
		</div>
	);
};

export default NotificationItem;
