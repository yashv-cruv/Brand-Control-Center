import api from '@lib/axios-middleware';
import routes from '@lib/constants';

export async function getBrandEmailTemplates() {
	return api
		.get(routes.brandEmailTemplate, {})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function getEmailTemplateDetail(params: { [key: string]: unknown }) {
	return api
		.get(routes.emailTemplate, { params })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function updateEmailTemplate(payload: any, template_id: string) {
	delete payload.template_id;
	return api
		.put(`${routes.brandEmailTemplate}/${template_id}`, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}
