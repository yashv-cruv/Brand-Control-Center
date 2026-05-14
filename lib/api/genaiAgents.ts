import api from '../axios-middleware';
import routes from '../constants';

export async function getSubAgents(brand_id: string) {
	return api
		.get(
			process.env.NEXT_PUBLIC_CURRENT_ENV === 'qa'
				? process.env.NEXT_PUBLIC_AGENTS_URL + routes.getSubAgents
				: routes.getSubAgents,
			{
				params: {
					brand_id,
				},
			},
		)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function responseFeedback(payload: any) {
	return api
		.post(
			process.env.NEXT_PUBLIC_CURRENT_ENV === 'qa'
				? process.env.NEXT_PUBLIC_AGENTS_URL + routes.responseFeedback
				: routes.responseFeedback,
			payload,
		)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getBrandSessions(brand_id: number) {
	return api
		.get(
			`${
				process.env.NEXT_PUBLIC_CURRENT_ENV === 'qa'
					? process.env.NEXT_PUBLIC_AGENTS_URL + routes.getBrandSessions
					: routes.getBrandSessions
			}/${brand_id.toString()}`,
		)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function deleteSession(payload: any) {
	return api
		.delete(
			process.env.NEXT_PUBLIC_CURRENT_ENV === 'qa'
				? process.env.NEXT_PUBLIC_AGENTS_URL + routes.deleteSession
				: routes.deleteSession,
			{
				data: payload,
			},
		)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function updateSessionTitle(payload: any) {
	return api
		.put(
			process.env.NEXT_PUBLIC_CURRENT_ENV === 'qa'
				? process.env.NEXT_PUBLIC_AGENTS_URL + routes.updateSessionTitle
				: routes.updateSessionTitle,
			payload,
		)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getChatHistory(session_id: string) {
	return api
		.get(
			`${
				process.env.NEXT_PUBLIC_CURRENT_ENV === 'qa'
					? process.env.NEXT_PUBLIC_AGENTS_URL + routes.getChatHistory
					: routes.getChatHistory
			}/${session_id}`,
		)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function createSession(payload: any) {
	return api
		.post(
			process.env.NEXT_PUBLIC_CURRENT_ENV === 'qa'
				? process.env.NEXT_PUBLIC_AGENTS_URL + routes.createSession
				: routes.createSession,
			payload,
		)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function migrateGAISession(payload: {
	session_id: string;
	brand_id: string;
	user_id: string;
}) {
	return api
		.post(
			`${
				process.env.NEXT_PUBLIC_CURRENT_ENV === 'qa'
					? process.env.NEXT_PUBLIC_AGENTS_URL + routes.migrateGAISession
					: routes.migrateGAISession
			}`,
			payload,
		)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}
