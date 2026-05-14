import * as SentryJs from '@sentry/nextjs';
import * as SentryWeb from '@sentry/browser';

export function logErrorToSentry(message: string, extraData: Record<string, any> = {}) {
	if (Object.keys(extraData).length) {
		SentryWeb.setContext('API Response', { data: JSON.stringify(extraData) });
	}

	SentryJs.captureException(new Error(message));
}
