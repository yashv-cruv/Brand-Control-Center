// eslint-disable-next-line eslint-comments/disable-enable-pair
/* eslint-disable no-console */
import showNotification from '@components/extras/showNotification';
import api, { setAuthTokenInApiObject } from '@lib/axios-middleware';
import routes from '@lib/constants';

type TThirdPartyId = 'google' | 'okta';

export async function continueWithThirdpartyAPI(thirdPartyId: TThirdPartyId = 'google') {
	const loginRedirectPath = `${process.env.NEXT_PUBLIC_HOST_URL}/login`;

	try {
		const res = await api.get(routes.getAuthURL, {
			params: {
				thirdPartyId: thirdPartyId ?? 'google',
				redirectURIOnProviderDashboard: loginRedirectPath,
			},
		});

		// For Okta, append 'state' param to the URL
		if (thirdPartyId === 'okta' && res.data.data.url) {
			const urlObj = new URL(res.data.data.url);
			urlObj.searchParams.append('state', thirdPartyId);
			res.data.data.url = urlObj.toString();
		}

		return res.data;
	} catch (e) {
		showNotification('Oops, something went wrong!', '');
		console.error('REDIRECT ON THIRD PARTY ERROR::', e);
		throw e;
	}
}

type TSsoLoginPayload = {
	code: string;
	brand_id?: number;
	thirdPartyId?: TThirdPartyId;
};

export async function ssoLoginAPI({ code, brand_id, thirdPartyId = 'google' }: TSsoLoginPayload) {
	const loginRedirectPath = `${process.env.NEXT_PUBLIC_HOST_URL}/login`;

	const payload: any = {
		thirdPartyId: thirdPartyId ?? 'google',
		redirectURIInfo: {
			redirectURIOnProviderDashboard: loginRedirectPath,
			redirectURIQueryParams: {
				code: decodeURIComponent(code),
			},
		},
	};
	if (brand_id !== undefined) {
		payload.brand_id = brand_id;
	}

	return api
		.post(routes.ssoSigninup, payload)
		.then((res) => {
			const authToken = res.headers['gn-access-token'];
			setAuthTokenInApiObject(authToken);

			const authRefreshToken = res.headers['gn-refresh-token'];
			localStorage.setItem('auth-signin-token', authToken);
			if (authRefreshToken) {
				localStorage.setItem('auth-refresh-token', authRefreshToken);
			}

			return { ...res.data, data: { ...res.data.data, token: authToken || null } };
		})
		.catch((error) => {
			console.error('SSO LOGIN WITH GOOGLE ERROR::', error);
			if (error.response.data.code === '1005') {
				showNotification("Sorry, Account doesn't exist. Please Sign up.", '');
			} else {
				showNotification('Error', 'Oops, something went wrong!');
			}
			window.history.replaceState('', '', '/login');
			throw error;
		});
}

export async function getThirdPartySsoDetailsAPI() {
	return api
		.get(routes.ssoAuthThirdParty)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET THIRD PARTY DETAILS ERROR::', error);
			throw error;
		});
}

export async function updateSsoConfigurationAPI(payload: any) {
	return api
		.post(routes.ssoAuthThirdParty, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			showNotification('Error', 'Oops, Something went wrong!');
			console.error('SSO CONFIGARTION UPDATE ERROR::', error);
			throw error;
		});
}
