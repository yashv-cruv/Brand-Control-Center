import { useOptionsStore } from '@providers/store';
import { CommunityGroupMap } from '@common/partial/SocialImport/Scheduler/type';
import { TAuthorisationFormValues, TQueryParams } from '@common/partial/SocialImport/type';
import api from '../axios-middleware';
import routes from '../constants';

/**
 * Validate an RSS URL before importing.
 * Sends the URL to the backend and checks whether the RSS feed is valid.
 */
export async function checkRssUrlAPI(payload: any) {
	return api
		.post(routes.checkRssUrl, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

/**
 * Upload RSS file(s) to the server.
 * Used when importing RSS via file upload.
 */
export async function uploadRssUrlAPI({ files }: { files: any }) {
	const preparedPayload = {
		brand_id: useOptionsStore.getState().brand?.brand_id,
		files,
		source: files[0].source,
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

/**
 * Import RSS content directly without scheduling.
 * This triggers an immediate RSS import with auto publish posting type.
 */
export async function onlyImportRssUrlAPI({
	task_id,
	community_group_mapping,
	query_params,
	authorization,
	field_mapping,
	source,
}: {
	task_id: string;
	community_group_mapping?: CommunityGroupMap[];
	query_params?: TQueryParams;
	authorization?: TAuthorisationFormValues;
	field_mapping?: any;
	source: 'xml' | 'rss' | 'json';
}) {
	const preparedPayload = {
		brand_id: useOptionsStore.getState().brand?.brand_id,
		imported_by: useOptionsStore?.getState()?.user?.email,
		posting: { posting_type: 'auto_publish' },
		task_id,
		community_group_mapping,
		query_params,
		authorization,
		field_mapping,
		source,
	};
	return api
		.post(routes.eeUImport, preparedPayload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('Error in upload video API::', error);
			throw error;
		});
}

/**
 * Fetch the list of RSS schedulers.
 * Returns all schedulers created for RSS upload/import.
 */
export async function getRssSchedulersListAPI() {
	return api
		.get(`${routes.scheduler}s?source=uploads_rss`)
		.then((res) => res.data)
		.catch((error) => {
			console.error('GET SCHEDULERS LIST ERROR ::', error);
			throw error;
		});
}

/**
 * Fetch the available video field mappings for RSS import.
 * Posts the given payload to retrieve field mapping options used to map RSS/XML/JSON fields to video fields.
 */
export async function getMapVideoFieldsAPI(payload: any) {
	return api
		.post(routes.mapVideoFields, payload)
		.then((res) => res.data)
		.catch((error) => {
			console.error('GET MAP VIDEO FIELDS ERROR ::', error);
			throw error;
		});
}
