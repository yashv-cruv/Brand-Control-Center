// eslint-disable-next-line import/no-cycle
import { setAuthTokenInApiObject } from '@lib/axios-middleware';
import { useOptionsStore } from '@providers/store';
import { getFirstViewPage } from '@common/partial/PermissionsTable/helper';
import { initializeAppData } from '@lib/appInitializer';
import showNotification from '@components/extras/showNotification';
import { Login } from './types';
import { updateSelectedBrand } from './helper';

export async function login({ user, brand, redirectTo = '/' }: Login) {
	try {
		// Step-1: Configure API instance with the access token
		setAuthTokenInApiObject(user.access_token);

		// Step-4: Initial api call for fetch required detials
		const initializeRes = await initializeAppData();
		useOptionsStore.getState().setBrandInfo(initializeRes.brandInfo);
		useOptionsStore.getState().setFonts(initializeRes?.fonts);
		useOptionsStore
			.getState()
			.setPermissions(
				initializeRes?.permissions?.permissions,
				initializeRes?.permissions?.role,
			);

		// Step-2: Save user information to the global store
		useOptionsStore.getState().setUser(user);

		// Step-3: Save brand information to the global store
		useOptionsStore.getState().setBrand(brand);

		// Step-5: Update selected brand and persist auth token in local storage
		updateSelectedBrand();
		localStorage.setItem('auth-token', user.access_token);

		// Step-6: Redirect the user to the specified page (defaults to '/')
		if (redirectTo) {
			const basePath = `/${brand.brand_id}`;
			const page = getFirstViewPage() || redirectTo;
			window.location.replace(`${basePath}/${page}`);
		}
	} catch (error) {
		showNotification('Error', 'Failed to login, Please try again later.');
		console.error('Failed to login::', error);
	}
}
