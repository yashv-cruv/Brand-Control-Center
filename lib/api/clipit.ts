import axios from 'axios';
import dayjs from 'dayjs';
import api from '@lib/axios-middleware';
import routes from '@lib/constants';
import { useOptionsStore } from '@providers/store';
import { CommunityGroupMap, Posting } from '@common/partial/SocialImport/Scheduler/type';

export async function uploadVideoAPI({
	files,
	source,
	taskId,
	accessToken,
}: {
	files: any;
	source: 'gdrive' | 'dropbox' | 'local' | 's3' | 'url';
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
		.post(routes.eeClipitUpload, preparedPayload)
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
	duration: number,
	source: 'local' | 'url',
	timeStampName?: string,
	setCancelTokenSources?: any,
	updateFileStatus?: any,
	appendFileKeys?: any,
): Promise<any> {
	// eslint-disable-next-line no-useless-catch
	try {
		const payload = {
			source,
			name: file.name,
			size: file.size,
			duration: duration ?? 0,
			mimetype: file.type,
		};

		const { data } = await api.post(routes.eeClipitUploadUrl, [payload]);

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
		.get(routes.eeClipitState)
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
		.patch(routes.eeClipitUpload, { task_id: taskId, file_id: fileId })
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
	source: 'local' | 'gdrive' | 'dropbox' | 's3' | 'url';
	// communityId?: string;
	// loopId?: string;
	settings: { [key: string]: boolean | string | null };
	// selectedCommunityId?: string[];
	// selectedLoopId?: string[];
	community_group_mapping: CommunityGroupMap[];
	posting?: Posting;
}) {
	const payload = {
		brand_id: useOptionsStore.getState().brand?.brand_id,
		imported_by: useOptionsStore?.getState()?.user?.email,
		task_id: taskId,
		source,
		// ...(communityId && { community_ids: [communityId] }),
		// ...(loopId && { loop_ids: [loopId] }),
		settings,
		community_group_mapping,
		posting,
		// ...(selectedCommunityId && { community_ids: selectedCommunityId }),
		// ...(selectedLoopId && { loop_ids: selectedLoopId }),
	};

	return api
		.post(routes.eeClipitImport, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error on import videos API::', error);
			throw error;
		});
}

export async function getClipitsListAPI(
	pageNo: number,
	limit: number,
	keyword: string,
	taskId?: string,
) {
	const params = {
		// brand_id: useOptionsStore.getState().user?.brandId,
		page: pageNo,
		limit,
		...(keyword && { keyword }),
		...(taskId && { task_id: taskId }),
	};
	return api
		.get(routes.eeGeneratedVideos, { params })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getGeneratedVideoListAPI(payload: any, options?: { signal?: AbortSignal }) {
	const keysToUpdate = {
		page: payload.page ?? 0,
		limit: payload.limit ?? 1000,
		app_filter: payload.importSource,
		status_filter: payload.statusFilter,
		from_date: payload?.fromDate ? dayjs(payload?.fromDate).toISOString() : payload.fromDate,
		to_date: payload?.toDate
			? dayjs(payload?.toDate).add(1, 'day').subtract(1, 'second').toISOString()
			: payload.toDate,
		keyword: payload.keyword,
		task_id: payload.task_id,
	};
	return api
		.get(routes.eeGeneratedVideos, {
			params: keysToUpdate,
			paramsSerializer: (params) => {
				const search = new URLSearchParams();

				Object.entries(params).forEach(([key, value]) => {
					if (Array.isArray(value)) {
						value.forEach((v) => search.append(key, v));
					} else if (value !== null && value !== undefined && value !== '') {
						search.append(key, value as any);
					}
				});

				return search.toString(); // Axios expects string
			},
			signal: options?.signal,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			// Re-throw AbortError so it can be handled by abort controller logic
			if (error.name === 'AbortError' || error.name === 'CanceledError') {
				throw error;
			}
			throw error;
		});
}

export async function getVideoDetailsAPI(
	taskId: string,
	page: number,
	limit: number,
	status?: string,
) {
	return api
		.get(routes.getVideoDetails, {
			params: {
				tracking_id: taskId,
				page,
				limit,
				...(status ? { status_filter: status } : {}),
			},
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in get clipit details api::', error);
			throw new Error(error.message);
		});
}

export async function updateClipitAPI({ taskId, isViewed }: { taskId: string; isViewed: boolean }) {
	return api
		.patch(routes.dataLogs, { task_id: taskId, is_viewed: isViewed })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error on update clipit details api::', error);
			throw new Error(error.message);
		});
}

type ReviewVideosParaType<T extends 'approve' | 'reject' | 'restore'> = (T extends
	| 'approve'
	| 'restore'
	? { status: T }
	: { status: T; rejectReason: string }) & {
	loops: { loop_id: string; videos: string[] }[];
};

export async function reviewClipitVideosAPI(
	item: ReviewVideosParaType<'approve' | 'reject' | 'restore'>,
) {
	return api
		.post(routes.eeClipitReviewVideos, {
			loops: item.loops,
			status: item.status,
			reject_reason: item.status === 'reject' ? item.rejectReason : undefined,
			reviewer_id: useOptionsStore?.getState()?.user?.user_id,
			reviewer_email: useOptionsStore?.getState()?.user?.email,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((e) => {
			console.error('error in reviewing videos: ', e);
			return null;
		});
}
