import api from '../axios-middleware';
import routes from '../constants';

export async function associatedBrandsAPI() {
	return api
		.get(routes.associatedBrands)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function searchBrandsAPI(payload: any) {
	return api
		.get(routes.searchBrands, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			return error;
		});
}

export async function associateBrandsAPI(payload: any) {
	return api
		.post(routes.associateBrands, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function associateBrandsEditAPI(payload: any) {
	return api
		.patch(routes.associateBrands, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function createConsumerAPI(payload: any) {
	return api
		.post(routes.createConsumer, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}

export async function checkUserExistsAPI(payload: any) {
	return api
		.get(routes.checkUserExists, payload)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			return error;
		});
}

export async function getBrandStatsAPI(payload: any) {
	return api
		.post(routes.associateBrandsStatistics, {
			associate_brand_ids: payload,
		})
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			throw error;
		});
}
