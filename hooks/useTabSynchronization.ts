import { useRouter } from 'next/router';
import { useEffect, useCallback, useRef } from 'react';

// Define a type for the channel message
interface TabSyncMessage {
	key: string;
	value: string;
	timestamp: number;
	redirect?: boolean;
	redirectPath?: string;
}

export function useTabSynchronization(actionIdentifier = 'brand_switch') {
	const router = useRouter();
	const broadcastChannelRef = useRef<BroadcastChannel | null>(null);

	// Initialize BroadcastChannel if supported
	useEffect(() => {
		try {
			broadcastChannelRef.current = new BroadcastChannel('tab_sync_channel');
		} catch (error) {
			console.warn('BroadcastChannel not supported, falling back to localStorage events');
		}

		return () => {
			if (broadcastChannelRef.current) {
				broadcastChannelRef.current.close();
			}
		};
	}, []);

	// Set up listener for storage events (fallback mechanism)
	useEffect(() => {
		const handleStorageChange = (event: StorageEvent) => {
			if (!event.key || !event.newValue) return;

			// Check if our specific action was triggered
			if (event.key === actionIdentifier) {
				try {
					const actionData = event?.newValue ? JSON.parse(event.newValue) : null;
					if (actionData && actionData.redirect) {
						// Redirect to the specified path
						router.replace(actionData.redirectPath || '/');
						setTimeout(() => {
							window.location.reload();
						}, 1000);
					}
				} catch (error) {
					console.error('Error parsing storage event data:', error);
				}
			}
		};

		// Set up listener for BroadcastChannel messages
		const handleBroadcastMessage = (event: MessageEvent) => {
			const message = event.data as TabSyncMessage;

			if (message.key === 'auth-token') {
				// Update localStorage with the token
				localStorage.setItem('auth-token', message.value);
			} else if (message.key === actionIdentifier && message.redirect) {
				// Handle redirect
				router.replace(message.redirectPath || '/');
				setTimeout(() => {
					window.location.reload();
				}, 500);
			}
		};

		// Add event listeners
		window.addEventListener('storage', handleStorageChange);
		if (broadcastChannelRef.current) {
			broadcastChannelRef.current.addEventListener('message', handleBroadcastMessage);
		}

		// Cleanup
		return () => {
			window.removeEventListener('storage', handleStorageChange);
			if (broadcastChannelRef.current) {
				broadcastChannelRef.current.removeEventListener('message', handleBroadcastMessage);
			}
		};
	}, [router, actionIdentifier]);

	// Function to trigger action across tabs
	const triggerActionAcrossTabs = useCallback(
		(redirectPath = '/') => {
			const payload = {
				redirect: true,
				redirectPath,
				timestamp: new Date().getTime(),
				syncTriggered: true, // Add this flag
			};

			// Set localStorage (fallback mechanism)
			localStorage.setItem(actionIdentifier, JSON.stringify(payload));

			// Also use BroadcastChannel if available
			if (broadcastChannelRef.current) {
				broadcastChannelRef.current.postMessage({
					key: actionIdentifier,
					value: JSON.stringify(payload),
					timestamp: new Date().getTime(),
					redirect: true,
					redirectPath,
				});
			}
		},
		[actionIdentifier],
	);

	// Function to synchronize auth token across tabs
	const syncAuthToken = useCallback((token: string) => {
		try {
			// First update localStorage with a direct key
			localStorage.setItem('auth-token', token);

			// Also store user data if needed
			const existingUserData = localStorage.getItem('user'); // Now, user is not store in localStorage
			if (!existingUserData) {
				// Create a minimal user object if none exists
				// This helps prevent logout on page reload
				const minimalUserData = { temp_auth: true };
				localStorage.setItem('user', JSON.stringify(minimalUserData)); // Now, user is not store in localStorage
			}

			// Then notify other tabs via BroadcastChannel
			if (broadcastChannelRef.current) {
				broadcastChannelRef.current.postMessage({
					key: 'auth-token',
					value: token,
					timestamp: new Date().getTime(),
				});
			}

			// Manually trigger a storage event for the current tab
			// This ensures the current tab also picks up the changes
			window.dispatchEvent(
				new StorageEvent('storage', {
					key: 'auth-token',
					newValue: token,
					storageArea: localStorage,
				}),
			);

			return true;
		} catch (error) {
			console.error('Error syncing auth token:', error);
			return false;
		}
	}, []);

	return {
		triggerActionAcrossTabs,
		syncAuthToken,
	};
}
