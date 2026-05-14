import axios from 'axios';
import { useOptionsStore } from '@providers/store';
import api from '../axios-middleware';
import routes from '../constants';

export async function agreementAPI(payload: any) {
	return api
		.post(routes.agreement, payload)
		.then((res) => {
			return { data: res.data.data };
		})
		.catch((err) => {
			throw err;
		});
}

export async function agreementPdfAPI(param?: any) {
	const config: any = {
		responseType: 'blob',
	};

	const url =
		param === 'rmn_term_sheet'
			? `${routes.agreement}?agreement_type=${param}`
			: routes.agreement;

	return api
		.get(url, config)
		.then((res) => {
			return res.data;
		})
		.catch((err) => {
			throw err;
		});
}

export async function agreementDetailsAPI(payload: any) {
	return api
		.get(routes.agreementDetails, payload)
		.then((res) => {
			return { data: res.data.data };
		})
		.catch((err) => {
			throw err;
		});
}

export function fetchMetaDataAPI(payload: any) {
	return api
		.post(routes.fetchMetaData, payload)
		.then((res) => {
			return { data: res.data.data };
		})
		.catch((err) => {
			throw err;
		});
}

export function validateURLAPI(payload: { url: string; is_linkout: true; brand_id?: number }) {
	return api
		.get(routes.validateURL, { params: payload })
		.then((res) => {
			return { data: res.data.data };
		})
		.catch((err) => {
			throw err;
		});
}

export function fetchBrandDataAPI(payload: { url: string }) {
	return api
		.get(routes.fetchBrandData, {
			params: { ...payload, name: useOptionsStore.getState().brand?.name },
		})
		.then((res) => {
			return { data: res.data.data };
		})
		.catch((error) => {
			throw new Error('Error in fetch brand data api::', error);
		});
}

export function getSubscriptionDetailsAPI(payload: { return_url: string }) {
	return api
		.post(routes.subscriptionDetails, payload)
		.then((res) => {
			return { data: res.data.data };
		})
		.catch((err) => {
			throw err;
		});
}

export function getSubscriptionTableDetailsAPI() {
	return api
		.get(routes.subscriptionTableDetails)
		.then((res) => {
			return { data: res.data.data };
		})
		.catch((err) => {
			throw err;
		});
}

export const putImage = async (
	file: any,
	url: string,
	timeStampName?: any,
	setCancelTokenSources?: any,
	updateFileStatus?: any,
) => {
	let cancelTokenSource: any;
	if (timeStampName && setCancelTokenSources) {
		cancelTokenSource = axios.CancelToken.source();
		setCancelTokenSources((prevSources: any) => ({
			...prevSources,
			[timeStampName]: cancelTokenSource,
		}));
	}

	const config = {
		headers: {
			'Content-Type': file.type,
		},
		...(cancelTokenSource && { cancelToken: cancelTokenSource.token }),
		onUploadProgress: (progressEvent: any) => {
			if (updateFileStatus && timeStampName) {
				if (progressEvent.total !== undefined) {
					const percentCompleted = Math.round(
						(progressEvent.loaded * 100) / progressEvent.total,
					);
					updateFileStatus(timeStampName, 'uploading', percentCompleted);
				} else {
					updateFileStatus(timeStampName, 'uploading', 0);
				}
			}
		},
	};

	return axios
		.put(url, file, config)
		.then((res) => {
			if (res.status === 200 && updateFileStatus) {
				updateFileStatus(timeStampName, 'success', 100);
			}
			return res.status === 200;
		})
		.catch(() => {
			throw new Error('Something went wrong while uploading image');
		});
};

export async function signedUrlAPI(
	path: string,
	file: any,
	timeStampName?: string,
	setCancelTokenSources?: any,
	updateFileStatus?: any,
) {
	const params = {
		content_type: file.type,
		path,
	};
	return api
		.get(routes.signedUrl, { params })
		.then(({ data }) => {
			const uploadLink = data.data.uploadURL;
			if (uploadLink && file) {
				putImage(
					file,
					uploadLink,
					timeStampName,
					setCancelTokenSources,
					updateFileStatus,
				).then((res) => {
					return res;
				});
			} else {
				throw new Error('file or link not available..');
			}
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function uploadFileWithSignedUrl(
	filePath: string,
	file: File,
	timestampedFileName?: string,
	setCancelTokenSources?: any,
	updateFileUploadStatus?: any,
) {
	const requestParams = {
		content_type: file.type,
		path: filePath,
	};

	// Fetch the signed URL for file upload
	const { data } = await api.get(routes.signedUrl, { params: requestParams });
	const signedUploadUrl = data.data.uploadURL;

	if (signedUploadUrl && file) {
		// Upload the file to the signed URL and wait for the response
		const uploadResponse = await putImage(
			file,
			signedUploadUrl,
			timestampedFileName,
			setCancelTokenSources,
			updateFileUploadStatus,
		);

		// Return the response from the file upload
		return uploadResponse;
		// eslint-disable-next-line no-else-return
	} else {
		throw new Error('File or upload URL not available.');
	}
}

export async function getUsernameSuggestionAPI(payload: any) {
	return api
		.get(routes.usernameSuggestion, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			return error;
		});
}

export async function bccCbInviteAPI(payload: any) {
	return api
		.post(routes.bccCbInvite, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			return error;
		});
}

export async function downloadSampleCSV() {
	const url = 'https://media.begenuin.com/backend_assets/BCC/sample_cb_invite.csv';

	try {
		const response = await fetch(url);
		const blob = await response.blob();
		const blobUrl = window.URL.createObjectURL(blob);

		const link = document.createElement('a');
		link.href = blobUrl;
		link.setAttribute('download', 'sample.csv'); // Filename for the downloaded file
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
	} catch (error) {
		console.error('Error downloading CSV file:', error);
	}
}

export async function getCommunitiesAPI(payload: any) {
	return api
		.get(routes.getCommunities, { params: payload })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET COMMUNITIES ERROR::', error);
			return error;
		});
}

export async function changeCommunitiesOrderAPI(payload: any) {
	return api
		.post(routes.changeCommunitiesOrder, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			return error;
		});
}

export async function suggestCategoriesAPI() {
	return api
		.get(routes.suggestCategories)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function brandCategoryListAPI() {
	return api
		.get(routes.brandCategoryList)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Failed to fetch category list::', error);
			throw error;
		});
}

export async function brandCategoriesAPI(payload: any) {
	return api
		.post(routes.brandCategories, payload)
		.then((response) => {
			return { data: response.data };
		})
		.catch((error) => {
			throw error;
		});
}

export async function brandGuidelinesAPI(payload: any) {
	return api
		.patch(routes.brandGuidelines, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function brandGuidelinesListAPI(payload: any) {
	return api
		.get(routes.brandGuidelines, { params: { is_default: payload.is_default } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getAICommunityBuilders(payload: any) {
	return api
		.get(routes.getAICommunityBuilders, { params: payload })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function updateAICommunityBuilders(payload: any) {
	return api
		.put(routes.updateAICommunityBuilders, null, { params: payload })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function bccCbMemberInviteAPI(payload: any) {
	return api
		.post(routes.bccCbMemberInvite, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			return error;
		});
}

export async function bccCbCollaboratorInviteAPI(payload: any) {
	return api
		.post(routes.bccCbCollaboratorInvite, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			return error;
		});
}

export async function getLoopsAPI(payload: any) {
	return api
		.get(routes.getLoops, { params: payload })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			return error;
		});
}

export async function sendCustomReactionEmailAPI(message: string) {
	return api
		.post(routes.sendCustomReactionEmail, { text: message })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in send custom reaction email api::', error);
			return error;
		});
}
