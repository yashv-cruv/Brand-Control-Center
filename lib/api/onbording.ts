import { login, updateLastAuthChangeTime } from '@common/auth';
import api, { setAuthTokenInApiObject } from '../axios-middleware';
import routes from '../constants';

export async function validateEmailAPI(email: any) {
	return api
		.get(routes.validateEmail, { params: { email } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}
export async function subdomainSuggestionAPI(payload: any, options: { signal?: AbortSignal } = {}) {
	return api
		.get(routes.subdomainSuggestion, {
			...payload,
			signal: options.signal,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function validateSubdomainAPI(subDomain: any) {
	return api
		.get(routes.validateSubdomain, { params: { subdomain: subDomain } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function validateUsernameAPI(payload: any) {
	return api
		.get(routes.validateUsername, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function validatePhoneNumberAPI(payload: any) {
	return api
		.get(routes.validatePhoneNumber, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function checkBrandUpgradeAPI(payload: any) {
	return api
		.get(routes.checkCbToBrandUpgrade, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function registrationAPI(payload: any, token?: string) {
	const config = {
		headers: {
			'Content-Type': 'multipart/form-data',
			// Add Authorization header if token exists (for SSO brand registration)
			...(token && { Authorization: `Bearer ${token}` }),
		},
	};
	return api
		.post(routes.registration, payload, config)
		.then((response) => {
			const authToken = response.headers['gn-access-token'];
			setAuthTokenInApiObject(authToken);
			return { data: { token: response.headers['gn-access-token'], ...response.data } };
		})
		.catch((error) => {
			console.error('USER REGISTRATION ERROR::', error);
			throw error;
		});
}

export async function createBrandAPI(payload: any, token: any) {
	const config = {
		headers: {
			'Content-Type': 'multipart/form-data',
			Authorization: `Bearer ${token}`,
		},
	};

	return api
		.post(routes.registration, payload, config)
		.then((response) => {
			return { data: { token: response.headers['gn-access-token'], ...response.data } };
		})
		.catch((error) => {
			console.error('USER REGISTRATION ERROR::', error);
			throw error;
		});
}

export async function loginByEmail(payload: any) {
	return api
		.post(routes.loginByEmail, payload)
		.then((res) => {
			const authToken = res.headers['gn-access-token'];
			const authRefreshToken = res.headers['gn-refresh-token'];

			setAuthTokenInApiObject(authToken);
			localStorage.setItem('auth-signin-token', authToken);
			if (authRefreshToken) {
				localStorage.setItem('auth-refresh-token', authRefreshToken);
			}
			return { token: authToken, data: res.data.data };
		})
		.catch((error) => {
			console.error('USER LOGIN ERROR::', error);
			throw error;
		});
}

export async function logout() {
	// token needs to passed explicitly as to handle the loop in the refresh token expired
	const token = localStorage.getItem('auth-token');
	return api
		.post(
			routes.logout,
			{},
			{
				headers: { Authorization: `Bearer ${token}` },
			},
		)
		.then((res) => {
			return { data: res.data.data };
		})
		.catch((error) => {
			console.error('USER Logout ERROR::', error);
			throw error;
		});
}

export async function brandSwitchAPI(payload: any, token: string) {
	const headers = {
		Authorization: `Bearer ${token}`,
	};
	return api
		.post(routes.brandSwitch, payload, { headers })
		.then((res) => {
			const authToken = res.headers['gn-access-token'];
			return { token: authToken, data: res.data.data };
		})
		.catch((error) => {
			console.error('SWITCH BRAND ERROR::', error);
			throw error;
		});
}

export function verifyEmailTokenAPI(token: any) {
	if (!token)
		return {
			title: 'Oops, something went wrong!',
			subtitle:
				"We're sorry, but something went wrong. Please try again later or contact our support team for assistance on the app.",
			error: true,
		};
	return api
		.get(routes.verifyEmailToken, {
			params: {
				token,
			},
		})
		.then((response) => {
			if (response?.data?.code === 200) {
				return {
					title: 'Email successfully verified',
					subtitle: 'Your id is successfully verified.',
					error: false,
				};
			}
			return {
				title: 'Oops, something went wrong!',
				subtitle:
					"We're sorry, but something went wrong. Please try again later or contact our support team for assistance on the app.",
				error: true,
			};
		})
		.catch((error) => {
			const code = error?.response?.data?.code;
			if (code === '1003' || code === '5176' || code === '5033') {
				return {
					title: 'Verification link expired',
					subtitle:
						"We're sorry, but it looks like the verification link has expired. Please request a new verification link from the app to verify your email address.",
					error: true,
				};
			}
			return {
				title: 'Oops, something went wrong!',
				subtitle:
					"We're sorry, but something went wrong. Please try again later or contact our support team for assistance on the app.",
				error: true,
			};
		});
}

export async function requestResetPasswordEmailAPI(payload: any) {
	return api
		.post(routes.requestResetPasswordEmail, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function resetPasswordAPI(payload: any) {
	return api
		.post(routes.newResetPassword, payload)
		.then((response) => {
			return { data: response.data };
		})
		.catch((error) => {
			throw error;
		});
}

export async function getUsersBrand(page?: number, limit?: number, search?: string) {
	return api
		.get(routes.usersBrand, {
			params: {
				search,
				page,
				limit,
			},
		})
		.then((res) => {
			return { data: res.data.data };
		})
		.catch((error) => {
			console.error("User's brand not found::", error);
			throw error;
		});
}

export async function brandAuthentication(
	authSigninToken: string,
	refreshToken: string,
	brandID: string,
): Promise<boolean> {
	try {
		// Set auth token for API calls
		await setAuthTokenInApiObject(authSigninToken);

		// Store refresh token if provided
		if (authSigninToken) {
			localStorage.setItem('auth-signin-token', authSigninToken);
		}

		// Store refresh token if provided
		if (refreshToken) {
			localStorage.setItem('auth-refresh-token', refreshToken);
		}

		// Store auth token
		localStorage.setItem('auth-token', authSigninToken);

		// Make the API request to switch the brand
		const brandSwitchResponse = await brandSwitchAPI(
			{ brand_id: Number(brandID) },
			authSigninToken,
		);

		// Return false if response data is missing
		if (!brandSwitchResponse?.data?.brands?.length) {
			console.error('Invalid brand switch response:', brandSwitchResponse);
			return false;
		}

		updateLastAuthChangeTime();
		await login({
			brand: brandSwitchResponse.data.brands[0],
			user: {
				user_id: brandSwitchResponse.data.user_id,
				email: brandSwitchResponse.data.email,
				is_email_verified: brandSwitchResponse.data.is_email_verified,
				access_token: brandSwitchResponse.token,
			},
		});
		return true;
	} catch (error) {
		console.error('Brand authentication failed:', error);
		return false;
	}
}
