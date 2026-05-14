import api from '@lib/axios-middleware';
import routes from '@lib/constants';

export async function getImportStatusAPI() {
	return api
		.get(routes.eeGetImportStatus)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getDataLogsAPI(payload: any) {
	const params = new URLSearchParams();

	Object.keys(payload).forEach((key) => {
		const value = payload[key];
		if (Array.isArray(value)) {
			value.forEach((val) => {
				params.append(key, val);
			});
		} else {
			params.append(key, value);
		}
	});

	return api
		.get(routes.dataLogs, {
			params,
		})
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getUploadsDataLogsAPI(payload: any) {
	return api
		.get(routes.uploadsDataLogs, {
			params: payload,
		})
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getClipItDataLogsAPI(payload: any) {
	return api
		.get(routes.clipItDataLogs, {
			params: payload,
		})
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getSIBrandsAndHandlesAPI(payload: any) {
	return api
		.get(routes.getSIBrandsAndHandles, {
			params: payload,
		})
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getUploadsVideoDetailsAPI(payload: any) {
	return api
		.get(routes.getVideoDetails, {
			params: payload,
		})
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function updateDataLogNoteAPI(payload: any) {
	return api
		.patch(routes.dataLogs, payload)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getTaskCountAPI(payload: any) {
	return api
		.get(routes.eeTaskCount, {
			params: payload,
		})
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getEeStatusAPI() {
	return api
		.get(routes.eeStatus)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}
