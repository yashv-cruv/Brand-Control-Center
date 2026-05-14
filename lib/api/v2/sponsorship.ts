import { TSponsorshipStatusForUpdate } from '@common/partial/Sponsorship/constants';
import api from '@lib/axios-middleware';
import routes from '@lib/constants';

export type TCreateSponsorshipPayload = {
	title: string;
	type: string;
	status: TSponsorshipStatusForUpdate;
	allow_content_after_takeover?: boolean;
	// pin_sponsored_posts_first?: boolean;
	brand_ids: number[];
	placements: [] | string[] | null;
	embeds: [] | string[] | null;
	environments: string[];
	gtm_track_id?: string;
	pixel_url?: string;
	video_cpm: number;
	budget: number;
	start_date: string;
	end_date: string;
	pacing: 'asap' | 'evenly';
	payment_type: 'publisher_direct_payout';
	video_ids: string[];
	is_activate_aggressive_preset?: boolean;
};

export type TGetSponsorshipsListPayload = {
	page: number;
	limit: number;
	query_string?: string;
	types?: string[];
	statuses?: string[];
	brand_ids?: number[];
};

export type TSponsorshipListItem = {
	_id: string;
	title: string;
	type: string;
	status: string;
	start_date: string;
	end_date: string;
	budget: number;
	brand_ids: number[];
	brands: { brand_seq_id: number; name: string; logo: string }[];
	video_cpm: number;
	pacing: string;
	environments: string[];
	is_ready_to_activate: boolean;
};

export type TGetSponsorshipsListResponse = {
	data: {
		sponsored: TSponsorshipListItem[];
		totalDocs: number;
		totalPages: number;
		currentPage: number;
	};
};

export type TUpdateSponsorshipPostsPayload = {
	sponsorshipId: string;
	videos: { uuid: string; description?: string; linkout?: [] };
};

export async function getSponsorshipsListAPI(payload: TGetSponsorshipsListPayload) {
	return api
		.post<TGetSponsorshipsListResponse>(routes.sponsoredList, payload, {
			baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2`,
		})
		.then(({ data }) => {
			return data.data;
		})
		.catch((error) => {
			console.log('Error in get sponsorships list API::', error);
			throw error;
		});
}

export async function getSponsoredDetailsAPI(id: string) {
	return api
		.get(`${routes.sponsored}/${id}`, {
			baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2`,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.log('Error in get sponsored details API::', error);
			throw error;
		});
}

export async function validateSponsorshipTitleAPI(
	title: string,
	sponsorshipId?: string,
	signal?: AbortSignal,
) {
	const params = new URLSearchParams({
		title,
		...(sponsorshipId && { id: sponsorshipId }),
	});

	return api
		.get(`${routes.sponsoredTitleValidate}?${params.toString()}`, {
			baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2`,
			signal,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.log('Error in validate sponsored title API::', error);
			throw error;
		});
}

export async function createSponsorshipAPI(payload: TCreateSponsorshipPayload) {
	return api
		.post(routes.sponsored, payload, { baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2` })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.log('Error in create sponsorship API::', error);
			throw error;
		});
}

export async function updateSponsorshipAPI(
	payload: Partial<TCreateSponsorshipPayload> & { id: string },
) {
	const { id, ...restPayload } = payload;
	return api
		.patch(`${routes.sponsored}/${id}`, restPayload, {
			baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2`,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.log('Error in update sponsorship API::', error);
			throw error;
		});
}

export async function getSponsoredPostsAPI(id: string) {
	return api
		.get(`${routes.sponsoredPosts}/${id}`, {
			baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2`,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.log('Error in get sponsored videos API::', error);
			throw error;
		});
}

export async function updateSponsoredPostsAPI({
	sponsorshipId,
	videos,
}: TUpdateSponsorshipPostsPayload) {
	return api
		.patch(
			`${routes.sponsoredPosts}/${sponsorshipId}`,
			{ videos },
			{ baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2` },
		)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.log('Error in update sponsored posts API::', error);
			throw error;
		});
}

export async function updateSponsorshipStatusAPI(id: string, status: string) {
	return api
		.patch(
			`${routes.sponsored}/${id}`,
			{ status },
			{ baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2` },
		)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.log('Error in update sponsorship status API::', error);
			throw error;
		});
}

export async function deleteSponsorshipAPI(id: string) {
	return api
		.delete(`${routes.sponsored}/${id}`, {
			baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2`,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.log('Error in delete sponsorship API::', error);
			throw error;
		});
}

export type TSponsorshipDetails = {
	_id: string;
	title: string;
	type: string;
	status: string;
	start_date: string;
	end_date: string;
	budget: number;
	brand_seq_id: number;
	brand_ids: number[];
	brands: { brand_seq_id: number; name: string; logo: string }[];
	video_cpm: number;
	pacing: string;
	environments: string[];
	placements: { _id: string; name: string }[] | null;
	embeds: { _id: string; name: string }[] | null;
	gtm_track_id: string;
	pixel_url: string;
	payment_type: string;
	allow_content_after_takeover: boolean;
	pin_sponsored_posts_first: boolean;
	total_videos: number;
	videos: { uuid: string; description: string; thumb_url: string }[];
	created_at: string;
	updated_at: string;
};

export type TGetSponsorshipDetailsResponse = {
	code: number;
	data: TSponsorshipDetails;
};

export async function getSponsorshipDetailsAPI(id: string) {
	return api
		.get<TGetSponsorshipDetailsResponse>(`${routes.sponsoredDetails}/${id}`, {
			baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2`,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.log('Error in get sponsorship details API::', error);
			throw error;
		});
}

export async function duplicateSponsorshipAPI(id: string) {
	return api
		.post(
			routes.sponsoredDuplicate.replace(':id', id),
			{},
			{ baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2` },
		)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.log('Error in duplicate sponsorship API::', error);
			throw error;
		});
}

export async function sponsorshipDownloadAPI() {
	return api
		.get(routes.sponsoredDownload, { baseURL: `${process.env.NEXT_PUBLIC_API_URL}/api/v2` })
		.then((res) => {
			// Extract filename from content-disposition header if available
			const contentDisposition = res.headers['content-disposition'];
			const filename = contentDisposition
				? contentDisposition.split('filename=')[1].replace(/"/g, '')
				: 'sponsorship_download.csv';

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
