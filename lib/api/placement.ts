import api from '@lib/axios-middleware';
import routes from '@lib/constants';

export async function getPlacementListAPI(params?: { id?: string; type: 'preset' | 'sponsored' }) {
	const payload = {
		page: 0,
		limit: 100,
		...params,
	};
	return api
		.get(routes.getPlacementList, { params: payload })
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getPlacementDetailsAPI(id: string) {
	return api
		.get(`${routes.placement}/${id}`)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getPlacementStylesAPI(id: string) {
	return api
		.get(`${routes.placement}/${id}/styles`, { params: { id } })
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getPlacementStyleAPI(placementId: string, styleId: string) {
	return api
		.get(`${routes.placement}/${placementId}/style/${styleId}`)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function createPlacementAPI(payload: any) {
	return api
		.post(routes.placement, payload)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getConsumerJourneyAPI() {
	return api
		.get(routes.getConsumerJourney)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function updatePlacementAPI(payload: any, id: string) {
	return api
		.patch(`${routes.placement}/${id}`, payload)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function updatePlacementStyleAPI(payload: any, id: string) {
	return api
		.put(`${routes.placement}/${id}/style`, payload)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function deletePlacementAPI(id: string) {
	return api
		.delete(`${routes.placement}/${id}`)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function deleteStyleAPI(placementId: string, styleId: string) {
	return api
		.delete(`${routes.placement}/${placementId}/style/${styleId}`)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getDashboardTokenAPI(id: string) {
	return api
		.get(routes.getDashboardToken, { params: { id } })
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function placementDownloadAPI() {
	return api
		.get(routes.placementDownload)
		.then((res) => {
			// Extract filename from content-disposition header if available
			const contentDisposition = res.headers['content-disposition'];
			const filename = contentDisposition
				? contentDisposition.split('filename=')[1].replace(/"/g, '')
				: 'download.csv';

			// Create a Blob from the response data
			const blob = new Blob([res.data], { type: 'text/csv' });
			const link = document.createElement('a');
			link.href = window.URL.createObjectURL(blob);
			link.download = filename;
			document.body.appendChild(link);
			link.click();

			// Clean up by removing the link element
			document.body.removeChild(link);
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function duplicatePlacementAPI(id: string) {
	return api
		.post(`${routes.placement}/${id}/duplicate`)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function createVariablesAPI(payload: any) {
	return api
		.post(routes.placementVariables, payload)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getVariablesAPI() {
	return api
		.get(routes.placementVariables)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}
