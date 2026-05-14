import { Logout } from './types';

async function logoutAPI() {
	const token = localStorage.getItem('auth-token');
	const apiEndpoint = `${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/signout`;
	try {
		const response = await fetch(apiEndpoint, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({}),
		});

		if (!response.ok) {
			throw new Error(`Logout failed with status ${response.status}`);
		}

		const result = await response.json();
		return { data: result.data };
	} catch (error) {
		console.error('USER Logout ERROR::', error);
		throw error;
	}
}

export async function logout({
	redirectTo = '/login',
	skipApiCall = false,
}: Partial<Logout> = {}): Promise<void> {
	if (!skipApiCall) {
		try {
			await logoutAPI();
		} catch (error) {
			console.error('Error calling logout API:', error);
			// Continue with logout process even if API call fails
		}
	}

	const itemsKey = [
		'auth-options-bcc',
		'selectedBrand',
		'brands',
		'auth-refresh-token',
		'auth-signin-token',
		'user',
		'auth-token',
		'options', // store
	];
	itemsKey.forEach((key: string) => localStorage.removeItem(key));

	// updating the localstorage as well session storage for the current tab so it won't reload again
	const lastAuthChangeTime = Date.now().toString();
	localStorage.setItem('lastAuthChangeTime', lastAuthChangeTime);
	sessionStorage.setItem('lastProcessedAuthChangeTime', lastAuthChangeTime);

	// Perform the redirect if requested
	if (redirectTo) window.location.replace(redirectTo);
}
