import api from '../axios-middleware';
import routes from '../constants';

export type TGetAssociateBrandsApiPayload = {
	limit: number;
	page_no: number;
	query_string?: string;
};

export async function getAssociateBrandsAPI(payload: TGetAssociateBrandsApiPayload) {
	return api
		.get(routes.associateBrands, {
			params: payload,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function associateBrandPrefillDetail(id: any) {
	return api
		.get(`${routes.associateBrandPrefillDetail}?consumer_brand_id=${id}`)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function associateBrandDetailsAPI(id: any) {
	return api
		.get(`${routes.associateBrandDetails}?consumer_brand_id=${id}`)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}
