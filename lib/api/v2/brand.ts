/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable import/no-cycle */
import { apiV2 } from '@lib/axios-middleware';
import routes from '@lib/constants';

export async function getBrandInfoAPI(token?: string) {
	// Handled initially branch choose from the login screen case
	if (token) {
		try {
			const apiEndpoint = `${process.env.NEXT_PUBLIC_API_URL}/api/v2${routes.brandDetails}`;
			const response = await fetch(apiEndpoint, {
				headers: { Authorization: `Bearer ${token}` },
			});
			const result = await response.json();
			return result;
		} catch (error) {
			console.error('Error in get brand details V2 API::', error);
			throw error;
		}
	}

	// For general cases
	return apiV2
		.get(routes.brandDetails)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in get brand details V2 API::', error);
			throw error;
		});
}

export async function updateBrandInfoAPI(payload: any) {
	return apiV2
		.patch(routes.brandDetails, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in patch brand details V2 API::', error);
			throw error;
		});
}

export async function getBrandAssetsAPI() {
	return apiV2
		.get(routes.brandAssets)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in get brand assets v2 api::', error);
		});
}

export async function patchBrandAssetsAPI(payload: any) {
	return apiV2
		.patch(routes.brandAssets, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in get brand assets v2 api::', error);
		});
}

export async function getBrandPersonaAPI() {
	return apiV2
		.get(routes.brandDetailsPersona)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in get brand persona v2 api::', error);
		});
}

export async function patchBrandPersonaAPI(payload: any) {
	return apiV2
		.patch(routes.brandDetailsPersona, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in patch brand persona v2 api::', error);
		});
}

export async function getBrandTypeAPI() {
	return apiV2
		.get(routes.brandType)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in get brand types v2 api::', error);
		});
}

export async function patchBrandTypeAPI(payload: any) {
	return apiV2
		.patch(routes.brandType, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in patch brand types v2 api::', error);
		});
}

export async function getWhiteLabelSettingsAPI() {
	return apiV2
		.get(routes.whiteLabelSettings)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in get white label v2 api::', error);
		});
}

export async function patchWhiteLabelSettingsAPI(payload: any) {
	return apiV2
		.patch(routes.whiteLabelSettings, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in patch white label v2 api::', error);
		});
}

export async function getBrandSDKIntegrationAPI() {
	return apiV2
		.get(routes.brandSDKIntegration)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in get SDK Integration v2 api::', error);
		});
}

export async function getDataSourceS3storageAPI() {
	return apiV2
		.get(routes.dataSourceS3storage)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in get data sources s3 storage v2 api::', error);
		});
}

export async function patchDataSourceS3storageAPI(payload: any) {
	return apiV2
		.patch(routes.dataSourceS3storage, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in patch data sources s3 storage v2 api::', error);
		});
}

export async function getDataSourceMixPanelAPI() {
	return apiV2
		.get(routes.dataSourceMixPanel)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in get brand types v2 api::', error);
		});
}

export async function patchDataSourceMixPanelAPI(payload: any) {
	return apiV2
		.patch(routes.dataSourceMixPanel, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in get brand types v2 api::', error);
		});
}

export async function getDataSourceBigQueryAPI() {
	return apiV2
		.get(routes.dataSourceBigQuery)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in get brand types v2 api::', error);
		});
}

export async function patchDataSourceBigQueryAPI(payload: any) {
	return apiV2
		.patch(routes.dataSourceBigQuery, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in get brand types v2 api::', error);
		});
}

export async function getBecomeCreatorAPI() {
	return apiV2
		.get(routes.becomeCreator)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in get show become creator v2 API::', error);
		});
}

export async function updateBecomeCreatorAPI(payload: any) {
	return apiV2
		.patch(routes.becomeCreator, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in update show become creator v2 API::', error);
		});
}

export async function updateBrandSettingsAPI(payload: any, token?: string) {
	// Handled initially for invitation flow
	if (token) {
		try {
			const apiEndpoint = `${process.env.NEXT_PUBLIC_API_URL}/api/v2${routes.brandSettings}`;

			const headers: Record<string, string> = {
				Authorization: `Bearer ${token}`,
			};

			// Apply only when phone exists
			if (payload?.phone) {
				headers['Content-Type'] = 'application/json';
			}

			const response = await fetch(apiEndpoint, {
				headers,
				method: 'PATCH',
				body: JSON.stringify(payload),
			});
			const result = await response.json();
			return result;
		} catch (error) {
			console.error('Error in update brand settings v2 API::', error);
			throw error;
		}
	}

	// For general cases
	return apiV2
		.patch(routes.brandSettings, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in update brand settings v2 API::', error);
		});
}
