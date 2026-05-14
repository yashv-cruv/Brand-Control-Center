import React from 'react';
import { useOptionsStore } from '@providers/store';
import {
	IMessage,
	NovuProvider,
	PopoverNotificationCenter,
	useNotifications,
} from '@novu/notification-center';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Icon from './icon/Icon';
import NotificationItem from './NotificationItem';

const badgeStyle: React.CSSProperties = {
	position: 'absolute',
	top: '-2px',
	right: '-2px',
	backgroundColor: '#EF4444', // red-500 equivalent
	color: 'white',
	fontSize: '8px', // text-xs equivalent
	fontWeight: 'bold',
	borderRadius: '9999px', // rounded-full equivalent
	height: '16px',
	width: '16px',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	padding: '6px',
};

// Empty component for footer - avoiding empty fragment
const EmptyFooter = () => <div />;

// Create a separate component for notification content that will use the Novu hooks
const NotificationContent = () => {
	const router = useBrandRouter();
	const brandId = useOptionsStore.getState().brand?.brand_id;
	// Use the correct hook from Novu with more properties to handle pagination
	const {
		unseenCount,
		markNotificationAsRead,
		removeMessage,
		markNotificationAsUnRead,
		notifications,
		fetchNextPage,
		hasNextPage,
		isLoading,
	} = useNotifications();

	// Handle notification click
	const handleNotificationClick = (notification: IMessage) => {
		if (notification.cta?.data?.url) router.push(notification.cta?.data?.url);
	};

	// Track if we need to load more data due to all current notifications being filtered
	React.useEffect(() => {
		// Reset state when loading or when brand changes
		if (isLoading || !notifications) {
			return;
		}

		// If notifications are loaded and there are some, check if any match our brand
		if (notifications.length > 0) {
			const hasBrandNotifications = notifications.some(
				(notification) => notification.payload?.brand_id === brandId,
			);

			// If there are no notifications for our brand and there are more pages available
			if (!hasBrandNotifications) {
				if (hasNextPage) {
					// Try loading next page
					setTimeout(() => {
						fetchNextPage();
					}, 100);
				}
			}
		}
	}, [notifications, brandId, hasNextPage, isLoading, fetchNextPage]);

	// Custom list item renderer
	const renderListItem = (notification: IMessage, onActionButtonClick: any, handleClick: any) => {
		// Only render notifications for the current account type
		if (notification.payload?.brand_id === brandId) {
			return (
				<NotificationItem
					notification={notification}
					handleNotificationClick={handleClick}
					markAsRead={markNotificationAsRead}
					markAsUnRead={markNotificationAsUnRead}
					removeMessage={removeMessage}
				/>
			);
		}
		// Return an empty React fragment instead of null
		return <div />;
	};

	return (
		<PopoverNotificationCenter
			colorScheme='light'
			onNotificationClick={handleNotificationClick}
			listItem={renderListItem}
			footer={EmptyFooter}>
			{/* Removed the function wrapper and using our extracted component */}
			{() => (
				<div className='position-relative d-inline-block'>
					<Icon icon='Notifications' className='cursor-pointer' size='2x' />
					{unseenCount > 0 && (
						<span style={badgeStyle}>{unseenCount > 9 ? '9+' : unseenCount}</span>
					)}
				</div>
			)}
		</PopoverNotificationCenter>
	);
};

const NovuIntegration = () => {
	const { user } = useOptionsStore();
	const novuApplicationIdentifier = process.env.NEXT_PUBLIC_NOVU_APPLICATION_IDENTIFIER;

	return (
		<NovuProvider
			subscriberId={user?.user_id || ''}
			applicationIdentifier={novuApplicationIdentifier || ''}
			backendUrl='https://nu.begenuin.com/api' // Self-hosted API URL
		>
			<NotificationContent />
		</NovuProvider>
	);
};

export default NovuIntegration;
