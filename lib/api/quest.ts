import api from '../axios-middleware';
import routes from '../constants';

export async function getQuests(payload?: any) {
	return api
		.get(routes.getQuests, {
			params: payload,
		})
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function createQuest(payload: any) {
	return api
		.post(routes.createQuest, payload)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function changeQuestStatus(payload: { quest_id: string; is_active: boolean }) {
	return api
		.put(routes.changeQuestStatus, payload)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function publishQuest(payload: { quest_id: string }) {
	return api
		.put(`${routes.publishQuest}/${payload.quest_id}`)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getQuest(quest_id: string) {
	return api
		.get(`${routes.getQuest}/${quest_id}`)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function updateQuest(quest_id: string, payload: any) {
	return api
		.put(`${routes.updateQuest}/${quest_id}`, payload)
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			throw error;
		});
}
