import { apiV2 } from '@lib/axios-middleware';
import routes from '@lib/constants';

export async function getAdConfigDataAPI() {
	return apiV2
		.get(routes.adConfigs)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in get brand ad configuration details API:', error);
			throw error;
		});
}

export async function updateAdConfigDataAPI(payload: {
	feed_stream: boolean;
	in_video_stream: boolean;
	in_player_states: boolean;
	ad_placement: string;
	ad_event: string;
	pre_roll: boolean;
	mid_roll: boolean;
	end_roll: boolean;
	frequency_swipes: number;
	frequency_watch_time: number;
	aspect_ratio: string;
	mute_on_start: boolean;
	duration: boolean;
}) {
	return apiV2
		.patch(routes.adConfigs, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in update brand ad configuration details API:', error);
			throw error;
		});
}

export async function getAdConfigAPI() {
	return apiV2
		.get(routes.adConfigs)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in get brand ad configuration v1 details API:', error);
			throw error;
		});
}

export async function updateAdConfigAPI(payload: Record<string, unknown>) {
	return apiV2
		.patch(routes.adConfigs, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in update brand ad configuration v1 details API:', error);
			throw error;
		});
}

export async function deletePresetAPI(presetId: string) {
	return apiV2
		.delete(`${routes.adPresets}/${presetId}`)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in delete ad preset API:', error);
			throw error;
		});
}

export async function getPlayerControlsAPI() {
	return apiV2
		.get(routes.playerControls)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in get player controls details API:', error);
			throw error;
		});
}

export async function updatePlayerControlsAPI(payload: any) {
	return apiV2
		.patch(routes.playerControls, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in update player controls details API:', error);
			throw error;
		});
}

export async function getGuidedOnboardingControlsAPI() {
	return apiV2
		.get(routes.guidedOnboardingControls)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in get guided onboarding controls details API:', error);
			throw error;
		});
}

export async function updateGuidedOnboardingControlsAPI(payload: any) {
	return apiV2
		.patch(routes.guidedOnboardingControls, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in update guided onboarding controls details API:', error);
			throw error;
		});
}

export async function getLinkoutControlsAPI() {
	return apiV2
		.get(routes.linkoutControls)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in get linkout controls details API:', error);
			throw error;
		});
}

export async function updateLinkoutControlsAPI(payload: any) {
	return apiV2
		.patch(routes.linkoutControls, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in update linkout controls details API:', error);
			throw error;
		});
}
