import api, { apiV2 } from '@lib/axios-middleware';
import routes from '@lib/constants';
import {
	IPresetFilters,
	IPresetListItem,
	IPresetAPIResponse,
} from '@common/partial/Settings/AdConfiguration/Presets/types';

interface GetPresetsParams {
	page: number;
	limit: number;
	search: string;
	filters?: IPresetFilters;
}

// Transform API response to internal format
const transformPresetAPIToListItem = (preset: IPresetAPIResponse): IPresetListItem => ({
	id: preset._id,
	name: preset.name,
	description: preset.description,
	isDefault: preset.is_default,
	platforms: preset.active_platforms,
	createdAt: preset.createdAt ?? new Date().toISOString(),
	updatedAt: preset.updatedAt ?? new Date().toISOString(),
});

export async function getMonetizationPresetsAPI(params: GetPresetsParams) {
	// Transform internal format to API format
	const apiPayload: Record<string, any> = {
		query_string: params.search,
		page: params.page,
		limit: params.limit,
	};

	// Add filters only if they have values
	if (params.filters) {
		if (params.filters.platform.length > 0) {
			apiPayload.platform = params.filters.platform;
		}
		if (params.filters.placements.length > 0) {
			apiPayload.placement_ids = params.filters.placements;
		}
		if (params.filters.embeds.length > 0) {
			apiPayload.embed_ids = params.filters.embeds;
		}
		if (params.filters.adsType.length > 0) {
			apiPayload.ad_types = params.filters.adsType;
		}
	}

	return api
		.post(routes.monetizationPresetsList, apiPayload, {
			baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2`,
		})
		.then(({ data }) => {
			// Transform API response to internal format
			const transformedPresets = data.data.presets.map(transformPresetAPIToListItem);
			return {
				data: {
					presets: transformedPresets,
					total: data.data.totalDocs,
					totalPages: data.data.totalPages,
					currentPage: data.data.currentPage,
				},
			};
		})
		.catch((error) => {
			console.error('Error in get monetization presets API:', error);
			throw error;
		});
}

export async function createMonetizationPresetAPI(payload: Record<string, unknown>) {
	return api
		.post(routes.monetizationPresets, payload, {
			baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2`,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in create monetization preset API:', error);
			throw error;
		});
}

export async function updateMonetizationPresetAPI(
	presetId: string,
	payload: Record<string, unknown>,
) {
	return api
		.patch(`${routes.monetizationPresets}/${presetId}`, payload, {
			baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2`,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in update monetization preset API:', error);
			throw error;
		});
}

export async function duplicateMonetizationPresetAPI(presetId: string) {
	return api
		.post(
			routes.monetizationPresetDuplicate.replace(':preset_id', presetId),
			{},
			{ baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2` },
		)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in duplicate monetization preset API:', error);
			throw error;
		});
}

export async function validateMonetizationPresetNameAPI({
	name,
	presetId,
	signal,
}: {
	name: string;
	presetId?: string;
	signal?: AbortSignal;
}) {
	const params: Record<string, string> = { name };
	if (presetId) params.preset_id = presetId;
	return api
		.get(routes.monetizationPresetValidateName, {
			params,
			baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2`,
			signal,
		})
		.then(({ data }) => data)
		.catch((error) => {
			console.error('Error in validate monetization preset name API:', error);
			throw error;
		});
}

export async function getSinglePresetDetailsAPI(presetId: string) {
	return api
		.get(`${routes.monetizationPresets}/${presetId}`, {
			baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2`,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in get single preset details API:', error);
			throw error;
		});
}

export async function getHouseAdsCountAPI({ is_preset_screen }: { is_preset_screen: boolean }) {
	return apiV2
		.get(routes.monetizationPresetHouseAdsCount, {
			params: { is_preset_screen },
		})
		.then(({ data }) => data)
		.catch((error) => {
			console.error('Error in get house ads count API:', error);
			throw error;
		});
}

export async function deleteMonetizationPresetAPI(presetId: string) {
	return api
		.delete(`${routes.monetizationPresets}/${presetId}`, {
			baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2`,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in delete monetization preset API:', error);
			throw error;
		});
}

export async function checkPresetAttachmentsAPI() {
	return apiV2
		.get(routes.monetizationPresetCheckAttachments)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in check preset attachments API:', error);
			throw error;
		});
}
