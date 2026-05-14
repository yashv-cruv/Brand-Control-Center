declare global {
	interface Window {
		GenAISDK?: {
			init: (config: {
				containerId: string;
				userId: string;
				brandId: number;
				sessionId?: string;
				view?: 'floater' | 'page' | 'dialog';
				draggable: boolean;
				userEmail: string;
				userUUID: string;
				isMaya: boolean;
			}) => void;
			destroy: (preserveState?: boolean) => void;
		};
	}
}

export {};
