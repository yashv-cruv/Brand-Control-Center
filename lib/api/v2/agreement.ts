import { apiV2 } from '@lib/axios-middleware';
import routes from '@lib/constants';

export async function getAgreementDetailsAPI() {
	return apiV2
		.get(routes.agreementDetails)
		.then((res) => {
			if (res.status === 200) {
				return res.data.data;
			}
			return {};
		})
		.catch((error) => {
			throw new Error('Error in get agreement details v2 api::', error);
		});
}

export async function getAgreementStatusAPI() {
	return apiV2
		.get(routes.agreementStatus)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in get agreement details v2 api::', error);
		});
}

export async function postOfflineAgreementAPI(payload: any) {
	return apiV2
		.post(routes.offlineAgreement, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw new Error('Error in get brand assets v2 api::', error);
		});
}

export async function postTermsAcceptAPI(payload: any) {
	const token = localStorage.getItem('auth-token');
	const apiEndpoint = `${process.env.NEXT_PUBLIC_API_URL}/api/v2${routes.termsAccept}`;
	try {
		const response = await fetch(apiEndpoint, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify(payload),
		});

		if (!response.ok) {
			throw new Error(`Accept terms ${response.status}`);
		}

		const result = await response.json();
		return { data: result.data };
	} catch (error) {
		console.error('Accept terms ERROR::', error);
		throw error;
	}
}
