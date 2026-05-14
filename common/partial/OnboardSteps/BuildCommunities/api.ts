import { FormikProps } from 'formik';
import { validateCommunityHandleAPI } from '@lib/api/community';
import api from '@lib/axios-middleware';
import { useOptionsStore } from '@providers/store';
import showNotification from '@components/extras/showNotification';
import { debounce } from '../../../../helpers/helpers';
import { CommunityType, LoopType } from './types';

type TDebounceProps = {
	val: string;
	formik: FormikProps<{ handle: string }>;
	setIsValidating: (arg: boolean) => void;
	setHandleApiError: (error: string) => void;
};

export const debouncedHandleValidate = debounce(
	({ val, formik, setIsValidating, setHandleApiError }: TDebounceProps) => {
		// Don't validate empty or too short values - let Yup handle required/min validation
		if (!val || val.trim().length < 3) {
			setIsValidating(false);
			setHandleApiError('');
			return;
		}

		setIsValidating(true);
		validateCommunityHandleAPI(val)
			.then((data) => {
				// Handle is already taken - show error
				if (!data.data.is_valid) {
					const errorMessage = "This handle isn't available. Choose a different handle";
					setHandleApiError(errorMessage);
					formik.setFieldTouched('handle', true);
				}
				// Handle is available - clear any existing errors
				else {
					setHandleApiError('');
					formik.setFieldTouched('handle', true);
				}
			})
			.catch((error) => {
				console.error('COMMUNITY HANDLE VALIDATE ERROR::', error);
				// Set error when API call fails
				setHandleApiError('Unable to validate handle. Please try again.');
				formik.setFieldTouched('handle', true);
			})
			.finally(() => setIsValidating(false));
	},
	400,
);

export async function getCommunityListAPI(
	{
		statusFilter,
		appFilter,
	}: {
		statusFilter: 'pending' | 'approved' | 'all' | 'rejected' | 'processing' | 'scheduled';
		appFilter?: 'social_import' | 'daily_curation' | 'link_to_video' | null;
	},
	options?: { signal?: AbortSignal },
) {
	try {
		const res = await api.get('/ds/ds-backend/api/v4/ee/community-list', {
			params: {
				status_filter: statusFilter,
				...(appFilter && { app_filter: appFilter }),
			},
			signal: options?.signal,
		});

		return res.data.data;
	} catch (e: any) {
		// Re-throw AbortError so it can be handled by abort controller logic
		if (e.name === 'AbortError' || e.name === 'CanceledError') {
			throw e;
		}
		console.error('error in getting community list::; ', e);
		return null;
	}
}

export async function getCommunityDetailsAPI(payload: any, options?: { signal?: AbortSignal }) {
	try {
		const res = await api.get('/ds/ds-backend/api/v4/ee/community-details', {
			params: {
				page: 0,
				limit: 1000,
				...payload,
			},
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
		});

		return res.data.data;
	} catch (e: any) {
		// Re-throw AbortError so it can be handled by abort controller logic
		if (e.name === 'AbortError' || e.name === 'CanceledError') {
			throw e;
		}
		console.error('error in getting community details::', e);
		return null;
	}
}

export async function getMoreVideosAPI({
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	communityId,
	loopId,
	status,
	skip,
	limit,
}: {
	communityId: string;
	loopId: string;
	status: 'pending' | 'processing' | 'approved' | 'all' | 'rejected' | 'scheduled';
	skip: number;
	limit: number;
}) {
	try {
		const res = await api.get('/ds/ds-backend/api/v4/ee/video-list', {
			params: {
				loop_id: loopId,
				status,
				skip,
				limit,
			},
		});
		return res.data.data;
	} catch (e) {
		console.error('error in getting more videos: ', e);
		return null;
	}
}

export type ReviewVideosParaType<T extends 'approve' | 'reject' | 'restore'> = (T extends
	| 'approve'
	| 'restore'
	? { status: T }
	: { status: T; rejectReason: string }) & {
	loopId: string;
	videos: string[];
};

export async function postReviewVideosAPI(
	data: ReviewVideosParaType<'approve' | 'reject' | 'restore'>,
) {
	try {
		const res = await api.post('/ds/ds-backend/api/v4/ee/review-videos', {
			loop_id: data.loopId,
			videos: data.videos,
			status: data.status,
			reject_reason: data.status === 'reject' ? data.rejectReason : undefined,
			reviewer_id: useOptionsStore?.getState()?.user?.user_id,
			reviewer_email: useOptionsStore?.getState()?.user?.email,
		});
		return res?.data;
	} catch (error: any) {
		console.log('Failed to review videos:', error);
		throw error;
	}
}

export async function updateCommunityDetailsAPI({
	...props
}: Partial<Omit<CommunityType, 'loops' | 'id'>> & { id: string }) {
	try {
		const res = await api.patch('/ds/ds-backend/api/v3/ee/community-details', {
			...props,
		});

		return res.data;
	} catch (e) {
		showNotification('Error', 'Oops, Something went wrong!');
		console.error('error in community details update::', e);
		return null;
	}
}

export async function updateLoopDetailsAPI({
	...props
}: Partial<Pick<LoopType, 'id' | 'description' | 'name'>>) {
	try {
		const res = await api.patch('/ds/ds-backend/api/v3/ee/loop-details', {
			...props,
		});
		return res.data.data;
	} catch (e) {
		showNotification('Error', 'Oops, Something went wrong!');
		console.error('error loop details update::', e);
		return null;
	}
}

export async function getSocialDetailsAPI() {
	try {
		const res = await api.get('/ds/ds-backend/api/v3/ee/si/social-details');
		return res.data;
	} catch (e: any) {
		console.error('error in get social details::', e);
		throw e;
	}
}

// ee: Engage Engine (Use in engage engine for get moveable community list)
export async function eeGetCommunitySearchAPI() {
	try {
		const res = await api.get('/ds/ds-backend/api/v4/ee/community-search');

		return res.data;
	} catch (e) {
		console.error('MOVEABLE COMMUNITY LIST ERROR::', e);
		return null;
	}
}

// ee: Engage Engine (Used in engage engine for get moveable loop list)
export async function eeGetLoopSearchAPI(id: string) {
	try {
		const res = await api.get('/ds/ds-backend/api/v4/ee/loop-search', {
			params: { community_id: id },
		});

		return res.data;
	} catch (e) {
		console.error('MOVEABLE LOOP LIST ERROR::', e);
		return null;
	}
}

// ee: Engage Engine (Used in engage engine for move video)
export async function moveVideoAPI({
	...payload
}: {
	videoId: string[];
	loopId: string;
	communityId: string;
}) {
	try {
		const res = await api.post('/ds/ds-backend/api/v4/ee/move-video', {
			video_ids: payload.videoId,
			loop_id: payload.loopId,
			community_id: payload.communityId,
		});
		return res.data;
	} catch (error: any) {
		console.error('MOVE LOOP VIDEO API ERROR:: ', error);
		const errorCode = error?.response?.data?.code;
		if (errorCode === 1414) {
			showNotification('Oops, something went wrong!', error?.response?.data?.message);
		}
		return null;
	}
}

// ee: Engage Engine (Used in engage engine for get stats of videos)
export async function eeGetActivityStatsAPI(options?: { signal?: AbortSignal }) {
	return api
		.get('/ds/ds-backend/api/v4/ee/stats', { signal: options?.signal })
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function eeUpdateLinkoutsAPI(payload: any) {
	try {
		const res = await api.post('/ds/ds-backend/api/v3/ee/linkouts', payload);
		return res.data;
	} catch (e) {
		console.error('error in update linkouts::', e);
		return null;
	}
}

export async function eeDeleteLinkoutsAPI(video_id: string) {
	try {
		const res = await api.delete('/ds/ds-backend/api/v3/ee/linkouts', { params: { video_id } });
		return res.data;
	} catch (error) {
		console.error('error in delete linkouts::', error);
		throw error;
	}
}

// Used for update video description
export async function updateVideoDescriptionAPI({
	payload,
	signal,
}: {
	payload: {
		videoId: string;
		description: string;
		descriptionData: string;
	};
	signal?: AbortSignal;
}) {
	try {
		const res = await api.patch(
			'/ds/ds-backend/api/v3/ee/video-description',
			{
				video_id: payload.videoId,
				description: payload.description,
				description_data: payload.descriptionData,
			},
			{ signal },
		);
		return res;
	} catch (e) {
		console.error('Error in video description update api:: ', e);
		return null;
	}
}
