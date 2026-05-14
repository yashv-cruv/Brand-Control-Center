import { EXTERNAL_LINKS } from '@common/data/externalLinks';

const TOKEN_EXPIRATION_TIME = 3600000; // 1 hour in milliseconds

export function saveTokenToSession(token: string) {
	const tokenData = {
		token,
		timestamp: Date.now(), // Current time in milliseconds
	};

	sessionStorage.setItem('g-api-token', JSON.stringify(tokenData));
}

export function getTokenFromSession() {
	const tokenData = sessionStorage.getItem('g-api-token');

	if (tokenData) {
		const { token, timestamp } = JSON.parse(tokenData);
		const currentTime = Date.now();

		// Check if the token is expired
		if (currentTime - timestamp > TOKEN_EXPIRATION_TIME) {
			sessionStorage.removeItem('g-api-token'); // Remove expired token
			return null;
		}

		return token;
	}

	return null; // No token found
}

export function cleanupPicker() {
	// Function to remove the Picker iframe from the DOM
	const pickerIframes = document.querySelectorAll('iframe, div');
	pickerIframes.forEach((iframe) => {
		if (iframe.className.includes('picker')) {
			iframe.remove(); // Remove only if the iframe is related to Google Picker
		}
	});
}

// Load the Google Picker API and Identity Services API
export const loadGoogleApis = ({
	setTokenClient,
	openPicker,
}: {
	setTokenClient: any;
	openPicker: any;
}) => {
	const scriptGapi = document.createElement('script');
	scriptGapi.src = EXTERNAL_LINKS.GOOGLE.API_JS;
	scriptGapi.onload = () => {
		// @ts-ignore
		window.gapi.load('client:picker', () => {
			console.log('Google picker API is ready!');
		});
	};
	document.body.appendChild(scriptGapi);

	const scriptGIS = document.createElement('script');
	scriptGIS.src = EXTERNAL_LINKS.GOOGLE.GSI_CLIENT;
	scriptGIS.onload = () => {
		// @ts-ignore
		const tokenClientInstance = window.google.accounts.oauth2.initTokenClient({
			client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
			scope: EXTERNAL_LINKS.GOOGLE.DRIVE_SCOPE,
			callback: (response: any) => {
				if (response.error) {
					console.error('Error in authentication:', response.error);
					return;
				}
				openPicker(response.access_token, true);
				saveTokenToSession(response.access_token);
			},
		});
		setTokenClient(tokenClientInstance);
	};
	document.body.appendChild(scriptGIS);
};

export const authenticateUser = (openPicker: any, tokenClient: any) => {
	if (!getTokenFromSession()) {
		// @ts-ignore
		tokenClient.requestAccessToken(); // Request access token using Google Identity Services
	} else {
		// @ts-ignore
		openPicker(getTokenFromSession()); // Already authenticated, open picker
	}
};

/* This function load external script on DOM */
export const loadExternalScript = (scriptUrl: string): Promise<HTMLScriptElement> => {
	return new Promise((resolve, reject) => {
		// Check if the script already exists
		const existingScript = document.querySelector(`script[src="${scriptUrl}"]`);
		if (existingScript) {
			// If the script is already in the DOM, resolve the promise with the existing script
			resolve(existingScript as HTMLScriptElement);
			return;
		}

		const scriptElement = document.createElement('script');
		scriptElement.src = scriptUrl;
		scriptElement.onload = () => resolve(scriptElement);
		scriptElement.onerror = () => reject(new Error(`Failed to load script: ${scriptUrl}`));
		document.body.appendChild(scriptElement);
	});
};

/* This function return google code */
export const initializeGoogleCodeApis = async (
	setClientInstance: (arg: any) => void,
	setAuthCode: (arg: string) => void,
) => {
	try {
		// Load Google API and OAuth scripts concurrently
		await Promise.all([
			loadExternalScript(EXTERNAL_LINKS.GOOGLE.API_JS),
			loadExternalScript(EXTERNAL_LINKS.GOOGLE.GSI_CLIENT),
		]);

		// Once both scripts are loaded, initialize Google API auth2
		// @ts-ignore
		window.gapi.load('auth2', () => {
			// console.log('Google Auth API is initialized.');
		});

		// Initialize Google OAuth2 Client
		// @ts-ignore
		const oauth2Client = window.google.accounts.oauth2.initCodeClient({
			client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
			scope: `email profile ${EXTERNAL_LINKS.GOOGLE.BIGQUERY_SCOPE}`,
			prompt: 'consent',
			access_type: 'offline',
			ux_mode: 'popup',
			redirect_uri: window.location.origin,
			callback: async (authResponse: any) => {
				if (authResponse.error) {
					setAuthCode('');
				} else {
					setAuthCode(authResponse?.code);
				}
			},
			error_callback: () => setAuthCode(''),
		});
		setClientInstance(oauth2Client);
	} catch (error) {
		console.error('Error loading Google APIs:', error);
		setAuthCode('');
	}
};
