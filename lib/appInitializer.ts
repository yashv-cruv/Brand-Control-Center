/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable import/no-cycle */
import { getFontsAPI } from './api/brand';
import { getBrandUserPermissionsAPI } from './api/roles';
import { getBrandInfoAPI } from './api/v2/brand';

type InitApiType = 'permissions' | 'brand-info' | 'fonts' | undefined;

interface InitOptions {
	token?: string;
	api?: InitApiType;
}

export async function initializeAppData({ token, api }: InitOptions = {}) {
	try {
		switch (api) {
			case 'permissions': {
				const permissions = await getBrandUserPermissionsAPI(token);
				return { permissions: permissions.data };
			}
			case 'brand-info': {
				const brandInfo = await getBrandInfoAPI(token);
				return { brandInfo: brandInfo.data };
			}
			case 'fonts': {
				const fonts = await getFontsAPI(token);
				return { fonts: fonts.data };
			}
			default: {
				const [permissions, brandInfo, fonts] = await Promise.all([
					getBrandUserPermissionsAPI(token),
					getBrandInfoAPI(token),
					getFontsAPI(token),
				]);
				return {
					permissions: permissions.data,
					brandInfo: brandInfo.data,
					fonts: fonts.data,
				};
			}
		}
	} catch (error) {
		console.error('Failed to initialize app data:', error);
		throw error;
	}
}
