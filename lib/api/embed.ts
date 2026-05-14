import api from '@lib/axios-middleware';
import routes from '@lib/constants';

export async function getEmbedListAPI(extraPayload?: Record<string, any>) {
	const payload = {
		page: 0,
		limit: 1000,
		...extraPayload,
	};
	return api
		.post(routes.getEmbedList, payload)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getEmbedDetailsAPI(id: string) {
	return api
		.get(routes.embed, { params: { id } })
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function createEmbedAPI(payload: any) {
	return api
		.put(routes.embed, payload)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function updateEmbedAPI(id: string, payload: any) {
	return api
		.patch(routes.embed, payload, { params: { id } })
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function deleteEmbedAPI(id: string) {
	return api
		.delete(routes.embed, { params: { id } })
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

export async function brandContentUrlExportAPI() {
	return api
		.get(routes.brandContentUrlExport)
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
