// eslint-disable-next-line eslint-comments/disable-enable-pair
/* eslint-disable import/no-cycle */
import { setAuthTokenInApiObject } from '@lib/axios-middleware';
import { useOptionsStore } from '@providers/store';
import { initializeAppData } from '@lib/appInitializer';
import { getFirstViewPage } from '@common/partial/PermissionsTable/helper';
import { SwitchBrand } from './types';
import { updateSelectedBrand } from './helper';

// ! Deprecated
export async function switchBrand({ user, brand }: SwitchBrand) {
	// Step-1: Configure API instance with the access token
	setAuthTokenInApiObject(user.access_token);

	// Step-2: Save user information to the global store
	useOptionsStore.getState().setUser(user);

	// Step-3: Save brand information to the global store
	useOptionsStore.getState().setBrand(brand);

	// Step-4: Initial api call for fetch required detials
	const initializeRes = await initializeAppData();
	useOptionsStore.getState().setBrandInfo(initializeRes.brandInfo);
	useOptionsStore.getState().setFonts(initializeRes?.fonts);
	useOptionsStore
		.getState()
		.setPermissions(initializeRes?.permissions?.permissions, initializeRes?.permissions?.role);

	// Step-5: Update selected brand and persist auth token in local storage
	updateSelectedBrand();
	localStorage.setItem('auth-token', user.access_token);

	// Step-6: Redirect the user to the specified page (defaults to '/')
	const initialPage = getFirstViewPage();
	window.location.replace(initialPage || '/');

	// window.location.href = '/';
}
