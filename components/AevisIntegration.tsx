import { useEffect } from 'react';
import crypto from 'crypto-js';
import { useOptionsStore } from '@providers/store';

// Add TypeScript definitions
declare global {
	interface Window {
		AevisSettings?: {
			app_id: string;
			user_id: string;
			user_hash: string;
			default_language: string;
			user_info: {
				id: string;
				name: string;
				email: string;
			};
			company_info: {
				id: string | number;
				name: string;
			};
		};
		Aevis?: {
			init: () => void;
		};
	}
}

const AevisIntegration = () => {
	const { user } = useOptionsStore();

	useEffect(() => {
		// Only initialize Aevis if we have a valid user
		if (user && user.user_id) {
			try {
				// Your secret key from Aevis dashboard
				const secretKey = process.env.NEXT_PUBLIC_AEVIS_SECRET_KEY || '';

				// Generate HMAC for user_hash
				const userId = user.user_id;
				const userHash = crypto.HmacSHA256(userId, secretKey).toString(crypto.enc.Hex);
				// Configure Aevis settings
				window.AevisSettings = {
					app_id: 'genuinbcc-tQxeSles4fc',
					user_id: user.user_id,
					user_hash: userHash, // Use dynamically generated hash
					default_language: 'en',
					user_info: {
						id: user.user_id,
						name: user.email,
						email: user.email,
					},
					company_info: {
						id: 'genuin',
						name: 'Genuin',
					},
				};

				// Initialize Aevis
				const loadAevis = () => {
					const script = document.createElement('script');
					script.innerHTML = `!function(){var w=window,t=w.Aevis&&w.Aevis.init;if("function"==typeof t)t();else{var n=document,f=function(){var e=n.createElement("script");e.type="text/javascript",e.defer=!0,e.src="https://codenet.aevis.io/copilot/?app_id=genuinbcc-tQxeSles4fc",e.onload=function(){"undefined"!=typeof Aevis&&Aevis.init()};var t=n.getElementsByTagName("script")[0];t.parentNode.insertBefore(e,t)};"complete"===n.readyState?f():w.attachEvent?w.attachEvent("onload",f):w.addEventListener("load",f,!1)}}();`;
					document.head.appendChild(script);
				};

				loadAevis();
			} catch (e) {
				console.error('Error initializing Aevis:', e);
			}
		}
	}, [user]);

	return null; // This component doesn't render anything
};

export default AevisIntegration;
