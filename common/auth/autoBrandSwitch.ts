import { useOptionsStore } from '@providers/store';
import { brandSwitchAPI } from '@lib/api/onbording';
import { initializeAppData } from '@lib/appInitializer';
import { setAuthTokenInApiObject } from '@lib/axios-middleware';
import { getFirstViewPage } from '@common/partial/PermissionsTable/helper';
import { updateSelectedBrand } from './helper';
import { AutoBrandSwitch } from './types';

// This function automatically switches the brand based on getting brandId from the URL
export async function autoBrandSwitch({
	targetBrandId,
	userToken,
	callback,
	redirectTo = '/',
}: AutoBrandSwitch): Promise<void> {
	if (!(targetBrandId && userToken) || Number.isNaN(targetBrandId)) return;
	brandSwitchAPI({ brand_id: Number(targetBrandId) }, userToken)
		.then(async ({ data, token }) => {
			if (data.brands.length === 0) {
				callback('failed');
				return;
			}
			const primaryBrand = data.brands[0];

			const primaryUser = {
				user_id: data?.user_id,
				email: data?.email,
				is_email_verified: data?.is_email_verified,
				access_token: token,
			};

			// Step-1: Configure API instance with the access token
			setAuthTokenInApiObject(primaryUser.access_token);

			// Step-2: Initial api call for fetch required detials
			const initializeRes = await initializeAppData();
			useOptionsStore.getState().setBrandInfo(initializeRes.brandInfo);
			useOptionsStore.getState().setFonts(initializeRes?.fonts);
			useOptionsStore
				.getState()
				.setPermissions(
					initializeRes?.permissions?.permissions,
					initializeRes?.permissions?.role,
				);

			// Step-3: Save user information to the global store
			useOptionsStore.getState().setUser(primaryUser);

			// Step-4: Save brand information to the global store
			useOptionsStore.getState().setBrand(primaryBrand);

			// Step-5: Update selected brand and persist auth token in local storage
			updateSelectedBrand();
			localStorage.setItem('auth-token', primaryUser.access_token);

			// Step-6: Redirect the user to the specified page (defaults to '/')
			if (redirectTo) {
				const basePath = `/${primaryBrand.brand_id}`;
				const page = redirectTo || getFirstViewPage();
				window.location.replace(`${basePath}/${page}`);
			}

			callback('success');
		})
		.catch(() => {
			callback('failed');
		});
}
