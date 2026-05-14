import { ReactNode, useEffect, useState, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { setAuthTokenInApiObject } from '@lib/axios-middleware';
import { identifyUserWithLogRocket } from '@lib/logrocket';
import { logout, updateTimeStampInSession } from '@common/auth';
import { useOptionsStore } from './store';
import RedirectHandler from './redirectHandler';
// import PermissionHandler from './permissionHandler';

type Props = {
	children: ReactNode;
	deviceType: string | null;
};

const SEMI_PUBLIC_PATHS = [
	'/forgot-password',
	'/reset-password',
	'/verify-email',
	'/invitation',
	'/claim-brand',
	'/user/invitation',
	'/transfer-ownership',
];

export const PUBLIC_PATHS = ['/login', '/signup', ...SEMI_PUBLIC_PATHS];

// Define a constant for the action identifier to match what's used in useTabSynchronization
const TAB_SYNC_ACTION_IDENTIFIER = 'brand_switch'; // Adjust this to match your actual identifier

export const OptionsProvider = ({ children, deviceType }: Props) => {
	const { setUser, setIsMobile, reset } = useOptionsStore();
	const pathname = usePathname();
	const isMobile = deviceType === 'Mobile';
	const [authStatus, setAuthStatus] = useState<'loading' | 'authenticated' | 'unauthenticated'>(
		'loading',
	);

	// Memoize the checkAuth function so it can be called from event listeners
	const checkAuth = useCallback(() => {
		const accessToken = localStorage.getItem('auth-token');

		if (accessToken) {
			// If token exists in localStorage, set it and update status
			setAuthTokenInApiObject(accessToken);
			setAuthStatus('authenticated');

			// Set user data from localStorage if available
			const userData = useOptionsStore.getState()?.user;
			if (userData) {
				try {
					setUser({ ...userData, access_token: accessToken });
				} catch (e) {
					console.error('Failed to parse user data from localStorage:', e);

					// If we can't parse the user data, consider the user unauthenticated
					setAuthTokenInApiObject('');
					setAuthStatus('unauthenticated');
					reset();
					// Remove the invalid auth token and corrupt user data
					localStorage.removeItem('auth-token');
					localStorage.removeItem('user');
					return;
				}
			} else {
				setAuthTokenInApiObject('');
				setAuthStatus('unauthenticated');
				reset();
				// Remove the invalid auth token to prevent further issues
				localStorage.removeItem('auth-token');
				return;
			}

			identifyUserWithLogRocket();
		} else {
			setAuthTokenInApiObject('');
			setAuthStatus('unauthenticated');
			reset();
		}

		setIsMobile(isMobile);
	}, [setUser, reset, setIsMobile, isMobile]);

	useEffect(() => {
		const checkAuthStatus = async () => {
			const isSemiPublicPath = SEMI_PUBLIC_PATHS.includes(pathname);
			const accessToken = localStorage.getItem('auth-token');

			// If this is a semi-public path and the user has an access token, log them out
			if (isSemiPublicPath && accessToken) {
				await logout({ redirectTo: '' });
				updateTimeStampInSession();
			}

			checkAuth();
		};

		checkAuthStatus();
	}, [checkAuth, pathname]);

	// Add this new effect to handle redirects with awareness of tab synchronization
	useEffect(() => {
		// Only proceed if auth status is determined
		if (authStatus === 'loading') return;

		// Check if this is a sync-triggered navigation from tab synchronization
		const syncAction = localStorage.getItem(TAB_SYNC_ACTION_IDENTIFIER);
		if (syncAction) {
			try {
				const parsedAction = JSON.parse(syncAction);
				// If this is a recent tab sync action (within last 5 seconds), don't perform additional redirects
				if (
					parsedAction.syncTriggered &&
					new Date().getTime() - parsedAction.timestamp < 5000
				) {
					return;
				}
			} catch (e) {
				console.error('Error parsing sync action:', e);
			}
		}

		// Continue with regular redirect logic
		// This part is essentially moved from the render logic to this effect
		// to ensure we don't have competing redirect mechanisms
	}, [pathname, authStatus]);

	// Provide a clearer loading state
	if (authStatus === 'loading') {
		// eslint-disable-next-line react/jsx-no-useless-fragment
		return <></>;
		// return <div className='loading-auth'>Loading authentication state...</div>;
	}

	// Handle public paths with authenticated users - redirect to home
	// Only perform this redirect if we're not in a tab sync scenario
	const syncAction = localStorage.getItem(TAB_SYNC_ACTION_IDENTIFIER);
	let skipRedirect = false;

	if (syncAction) {
		try {
			const parsedAction = JSON.parse(syncAction);
			if (
				parsedAction.syncTriggered &&
				new Date().getTime() - parsedAction.timestamp < 5000
			) {
				skipRedirect = true;
			}
		} catch (e) {
			console.error('Error parsing sync action:', e);
		}
	}

	if (PUBLIC_PATHS.includes(pathname) && authStatus === 'authenticated' && !skipRedirect)
		return <RedirectHandler redirectTo='/'>{children}</RedirectHandler>;

	// Allow access to public paths for unauthenticated users
	if (PUBLIC_PATHS.includes(pathname) && authStatus === 'unauthenticated') return children;

	// Redirect unauthenticated users to login for protected paths
	if (authStatus === 'unauthenticated' && !skipRedirect) {
		// Post-login: If user redirect to specific path if that is unauthenticated so post login that will continue with this path
		const redirectTo = pathname ? `/login?redirect=${pathname}` : '/login';
		return <RedirectHandler redirectTo={redirectTo}>{children}</RedirectHandler>;
	}

	// User is authenticated and on a protected path
	// return <PermissionHandler>{children}</PermissionHandler>;
	return children;
};
