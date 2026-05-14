import { useRudderEvents } from '@providers/useRudderAnalytics';

interface Payload {
	invitation_type: 1 | 2 | 3 | 4;
	invitation_to?: string;
	csv_file_name?: string;
}

export function useTrackCommunityMembersAdded() {
	const { track } = useRudderEvents();

	const trackCommunityMembersAdded = (eventName: string, payload: Payload) => {
		const trackingData: Record<
			number,
			{ method: string; property: string; value: string | undefined }
		> = {
			1: { method: 'email', property: 'email', value: payload.invitation_to },
			2: { method: 'phone', property: 'phone', value: payload.invitation_to },
			3: { method: 'genuin id', property: 'genuin_id', value: payload.invitation_to },
			4: { method: 'import list', property: 'import_list', value: payload.csv_file_name },
		};

		const data = trackingData[payload.invitation_type];

		if (data) {
			track(eventName, {
				method: data.method,
				[data.property]: data.value,
			});
		}
	};

	return trackCommunityMembersAdded;
}
