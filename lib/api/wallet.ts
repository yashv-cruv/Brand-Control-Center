import api from '@lib/axios-middleware';
import routes from '@lib/constants';
import showNotification from '@components/extras/showNotification';

export async function getWalletBalanceAPI() {
	return api
		.get(routes.walletBalance)
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET WALLET BALANCE BALANCE ERROR::', error);
			throw error;
		});
}

export async function walletRechargeAPI({ amount }: { amount: number }) {
	return api
		.post(routes.walletRecharge, { amount, redirect_url: window.location.href })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			showNotification('Oops! Something went wrong.', '');
			console.error('WALLET RECHARGE ERROR::', error);
			throw error;
		});
}

export async function getTransactionsAPI(payload: any) {
	return api
		.get(routes.walletTransactions, { params: { ...payload } })
		.then(({ data }) => {
			return data;
		})
		.catch((error) => {
			console.error('GET TRASACTION LIST ERROR::', error);
			throw error;
		});
}

export async function getPaymentMethodsAPI(payload: any) {
	return api
		.get(routes.walletPaymentMethods, { params: { ...payload } })
		.then((res) => {
			return res.data;
		})
		.catch((error) => {
			console.error('GET PAYMENT METHODS ERROR::', error);
			throw error;
		});
}
