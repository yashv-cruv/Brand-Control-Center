import { getQueryParam, removeAllQueryParams } from '@common/function/handleQueryParam';
import { migrateGAISession } from '@lib/api/genaiAgents';
import { useOptionsStore } from '@providers/store';
import { useEffect, useRef, useState } from 'react';
import { GenAISDKScript } from './GenAISDKScript';

export const GenAIDialog = () => {
	const view = 'floater';
	const { user, brand } = useOptionsStore.getState();
	const paramSessionId = getQueryParam({ key: 'genai_session_id' });
	const agentQueryParam = getQueryParam({ key: 'agent' });
	const [migrateSessionId, setMigrateSessionId] = useState<string | undefined>(
		getQueryParam({ key: 'migrate_genai_session_id' }) || undefined,
	);
	const initializedRef = useRef(false);

	const [scriptLoaded, setScriptLoaded] = useState(false);

	const initGenAISDK = (isMaya: boolean = false) => {
		if (initializedRef.current) {
			window.dispatchEvent(new CustomEvent('genai:openDialog', { detail: { isMaya } }));
			return;
		}
		if (scriptLoaded && window.GenAISDK) {
			if (paramSessionId) {
				removeAllQueryParams();
			}
			window.GenAISDK.init({
				containerId: 'genai-sdk-container',
				userId: user?.user_id?.toString() || '',
				brandId: brand?.brand_id!,
				// brandId: brand?.brand_id!,
				sessionId: migrateSessionId || paramSessionId || undefined,
				view,
				draggable: true,
				userEmail: user?.email || '',
				userUUID: brand?.master_user_uuid || '',
				isMaya,
			});
			initializedRef.current = true;
		}
	};

	useEffect(() => {
		const gaiSessionId = localStorage.getItem('qGaiSessionId')?.toString();
		if (gaiSessionId && user && brand?.brand_id) {
			(async () => {
				try {
					await migrateGAISession({
						session_id: gaiSessionId,
						brand_id: brand?.brand_id.toString(),
						user_id: user?.user_id.toString(),
					});
					setMigrateSessionId(gaiSessionId);
					initGenAISDK();
				} catch {
					// do nothing
				} finally {
					localStorage.removeItem('qGaiSessionId');
				}
			})();
		}
	}, [user, brand?.brand_id]);

	useEffect(() => {
		if (scriptLoaded && window.GenAISDK && view === 'floater') {
			initGenAISDK();
		}
	}, [scriptLoaded]);

	useEffect(() => {
		if (paramSessionId) {
			initGenAISDK(agentQueryParam === 'maya');
		}
	}, [scriptLoaded]);

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			const modifierKey = event.metaKey || event.ctrlKey;
			// Cmd+O / Ctrl+O - Normal mode (isMaya: false)
			if (modifierKey && event.key === 'o' && !event.shiftKey) {
				event.preventDefault();
				if (scriptLoaded && window.GenAISDK) {
					initGenAISDK(false);
				}
			}

			// Cmd+M / Ctrl+M - Maya-only mode (isMaya: true)
			if (modifierKey && event.key === 'm' && !event.shiftKey) {
				event.preventDefault();
				if (scriptLoaded && window.GenAISDK) {
					initGenAISDK(true);
				}
			}
		};
		document.addEventListener('keydown', handleKeyDown);
		return () => document.removeEventListener('keydown', handleKeyDown);
	}, [scriptLoaded]);

	useEffect(() => {
		if (migrateSessionId && scriptLoaded && window.GenAISDK) {
			initGenAISDK();
		}
	}, [migrateSessionId]);

	return (
		<>
			<GenAISDKScript setScriptLoaded={setScriptLoaded} />
		</>
	);
};
