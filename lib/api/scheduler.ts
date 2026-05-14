import api from '@lib/axios-middleware';
import routes from '@lib/constants';

/**
 * Fetch all schedulers
 * ------------------------------------------------------------------
 * GET /schedulers
 *
 * @returns List of schedulers
 */
export async function getSchedulersListAPI() {
	return api
		.get(`${routes.scheduler}s?source=social_import`)
		.then((res) => res.data)
		.catch((error) => {
			console.error('GET SCHEDULERS LIST ERROR ::', error);
			throw error;
		});
}

/**
 * Fetch a single scheduler (detailed view)
 * ------------------------------------------------------------------
 * GET /scheduler
 *
 * @param id - Scheduler identifier passed as query params
 * @returns Scheduler details
 */
export async function getSchedulerAPI(id: any) {
	return api
		.get(routes.scheduler, { params: id })
		.then((res) => res.data)
		.catch((error) => {
			console.error('GET SCHEDULER ERROR ::', error);
			throw error;
		});
}

/**
 * Create a new scheduler
 * ------------------------------------------------------------------
 * POST /scheduler
 *
 * @param payload - Scheduler creation payload
 * @returns Created scheduler data
 */
export async function postSchedulerAPI(payload: any) {
	return api
		.post(routes.scheduler, payload)
		.then((res) => res.data)
		.catch((error) => {
			console.error('CREATE SCHEDULER ERROR ::', error);
			throw error;
		});
}

/**
 * Update an existing scheduler
 * ------------------------------------------------------------------
 * PATCH /scheduler
 *
 * @param payload - Scheduler update payload
 * @returns Updated scheduler data
 */
export async function updateSchedulerAPI(payload: any, id: string) {
	return api
		.patch(routes.scheduler, payload, { params: { schedule_id: id } })
		.then((res) => res.data)
		.catch((error) => {
			console.error('UPDATE SCHEDULER ERROR ::', error);
			throw error;
		});
}

/**
 * Delete a scheduler
 * ------------------------------------------------------------------
 * DELETE /scheduler
 *
 * @param payload - Scheduler identifier or delete params
 * @returns Deletion response
 */
export async function deleteSchedulerAPI(payload: any) {
	return api
		.delete(routes.scheduler, { params: payload })
		.then((res) => res.data)
		.catch((error) => {
			console.error('DELETE SCHEDULER ERROR ::', error);
			throw error;
		});
}

/**
 * Check scheduler title uniqueness
 * ------------------------------------------------------------------
 * GET /scheduler/check-title
 *
 * @param payload - Title and optional scheduler id
 * @returns Validation result indicating uniqueness
 */
export async function getSchedulerTitleCheckedAPI(payload: any) {
	return api
		.get(`${routes.scheduler}/check-title`, { params: payload })
		.then((res) => res.data)
		.catch((error) => {
			console.error('CHECK SCHEDULER TITLE ERROR ::', error);
			throw error;
		});
}

export async function bulkPostSchedulerAPI(payload: any) {
	return api
		.post(routes.postScheduler, payload)
		.then((res) => res.data)
		.catch((error) => {
			console.error('CHECK SCHEDULER TITLE ERROR ::', error);
			throw error;
		});
}

export async function bulkPatchSchedulerAPI(payload: any) {
	return api
		.patch(routes.postScheduler, payload)
		.then((res) => res.data)
		.catch((error) => {
			console.error('CHECK SCHEDULER TITLE ERROR ::', error);
			throw error;
		});
}
