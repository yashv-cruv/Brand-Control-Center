import api from '@lib/axios-middleware';
import routes from '@lib/constants';
import { useOptionsStore } from '@providers/store';
import axios from 'axios';
import { CommunityGroupMap, Posting } from '@common/partial/SocialImport/Scheduler/type';

export async function uploadVideoAPI({
	files,
	source,
	taskId,
	accessToken,
}: {
	files: any;
	source: 'gdrive' | 'dropbox' | 'local' | 's3';
	taskId?: string;
	accessToken?: string;
}) {
	const preparedPayload = {
		brand_id: useOptionsStore.getState().brand?.brand_id,
		...(taskId && { task_id: taskId }),
		...(accessToken && { access_token: accessToken }),
		files,
		source,
	};
	return api
		.post(routes.eeUUpload, preparedPayload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in upload video API::', error);
			throw error;
		});
}

export const putFile = async (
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

export async function uploadVideosFromLocalAPI(
	file: any,
	timeStampName?: string,
	setCancelTokenSources?: any,
	updateFileStatus?: any,
	appendFileKeys?: any,
): Promise<any> {
	// eslint-disable-next-line no-useless-catch
	try {
		const payload = {
			source: 'local',
			name: file.name,
			size: file.size,
			// duration: 0,
			mimetype: file.type,
		};

		const { data } = await api.post(routes.eeUUploadUrl, [payload]);

		if (data.code === 200) {
			const firstFile = data.data[0];

			const uploadLink = firstFile.presigned_url;
			if (uploadLink && file) {
				const putFileResponse = await putFile(
					file,
					uploadLink,
					timeStampName,
					setCancelTokenSources,
					updateFileStatus,
				);

				appendFileKeys(
					timeStampName,
					firstFile.id,
					uploadLink,
					firstFile.mimetype,
					firstFile.size,
				);
				return putFileResponse; // Return the response from putImage
				// eslint-disable-next-line no-else-return
			} else {
				throw new Error('File or link not available.');
			}
			// eslint-disable-next-line no-else-return
		} else {
			throw new Error('File or link not available.');
		}
	} catch (error) {
		throw error;
	}
}

export async function getUploadedVideosAPI() {
	return api
		.get(routes.eeUState)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error on get uploaded videos API::', error);
			throw error;
		});
}

export async function deleteUploadedVideoAPI(taskId: string, fileId: string) {
	return api
		.patch(routes.eeUUpload, { task_id: taskId, file_id: fileId })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in delete uploaded video API::', error);
			throw error;
		});
}

export async function importVideosAPI({
	taskId,
	source,
	// communityId,
	// loopId,
	settings,
	// selectedCommunityId,
	// selectedLoopId,
	community_group_mapping,
	posting,
}: {
	taskId?: string;
	source: 'local' | 'gdrive' | 'dropbox' | 's3';
	// communityId?: string;
	// loopId?: any;
	// selectedCommunityId?: string[];
	// selectedLoopId?: string[];
	settings: { [key: string]: boolean | string | null };
	community_group_mapping?: CommunityGroupMap[];
	posting?: Posting;
}) {
	const payload = {
		brand_id: useOptionsStore.getState().brand?.brand_id,
		imported_by: useOptionsStore?.getState()?.user?.email,
		task_id: taskId,
		source,
		settings,
		community_group_mapping,
		posting,
		// ...(communityId && { community_ids: [communityId] }),
		// ...(loopId && { loop_ids: [loopId] }),
		// ...(selectedCommunityId && { community_ids: selectedCommunityId }),
		// ...(selectedLoopId && { loop_ids: selectedLoopId }),
	};

	return api
		.post(routes.eeUImport, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error on import videos API::', error);
			throw error;
		});
}
