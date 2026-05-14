import api from '@lib/axios-middleware';
import routes from '@lib/constants';
import { useOptionsStore } from '@providers/store';
import { useEffect } from 'react';

export const GenAISDKScript = ({
	setScriptLoaded,
}: {
	setScriptLoaded: (loaded: boolean) => void;
}) => {
	const { setBrandInfo } = useOptionsStore();

	useEffect(() => {
		if (window.GenAISDK) {
			setScriptLoaded(true);
			return;
		}
		// window.addEventListener('genai:sessionIdUpdate', (event: any) => {
		// 	const sessionId = event.detail.sessionId;
		// 	if (sessionId && typeof sessionId === 'string') {
		// 		sessionStorage.setItem('genai_session_id', sessionId);
		// 	} else {
		// 		sessionStorage.removeItem('genai_session_id');
		// 	}
		// });

		window.addEventListener('genai:onboardingStepUpdate', () => {
			const fetchBrandDetails = async () => {
				try {
					const response = await api.get(`${routes.brandDetails}`, {
						baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2`,
					});
					if (response.data && response.data.data) {
						setBrandInfo(response.data.data);
					}
				} catch (error) {
					console.error('Error fetching brand details:', error);
				}
			};
			fetchBrandDetails();
		});

		window.addEventListener('genai:shareLink', (event: any) => {
			// append sesionId as a query param
			const url = new URL(window.location.href);
			url.searchParams.set('genai_session_id', event.detail.sessionId);
			navigator.clipboard.writeText(url.toString());
		});

		const script = document.createElement('script');
		script.type = 'module';
		script.src = process.env.NEXT_PUBLIC_GENAI_SDK_URL as string;
		script.async = true;
		script.onload = () => {
			console.log('GenAI SDK script loaded');
			setScriptLoaded(true);
		};
		script.onerror = (e) => {
			console.error('Failed to load GenAI SDK script', e);
		};
		document.body.appendChild(script);

		return () => {};
	}, []);
	return null;
};
