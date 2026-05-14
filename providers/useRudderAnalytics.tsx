import { useRudderAnalytics } from './RudderAnalyticsProvider';
import { useOptionsStore } from './store';

export const useRudderEvents = () => {
	const { rudderAnalytics } = useRudderAnalytics();
	const { user, brand } = useOptionsStore();

	const identify = (userId: string, traits: Record<string, any>) => {
		rudderAnalytics?.identify(userId, traits);
	};

	const track = (eventName: string, properties: Record<string, any> = {}) => {
		const extendedProperties = {
			...properties,
			loggedin_user_email_id: user?.email, // Add email to the event properties
			loggedin_user_id: user?.user_id,
			brand_id: brand?.brand_id,
		};

		rudderAnalytics?.track(eventName, extendedProperties);
	};
	return { identify, track };
};
