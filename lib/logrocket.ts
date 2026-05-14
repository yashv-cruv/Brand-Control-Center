import { useOptionsStore } from '@providers/store';
import LogRocket from 'logrocket';

const initLogRocket = () => {
	const LOG_ROCKET_KEY_FIRST_HALF = process.env.NEXT_PUBLIC_LOG_ROCKET_KEY_FIRST_HALF;
	const LOG_ROCKET_KEY_SECOND_HALF = process.env.NEXT_PUBLIC_LOG_ROCKET_KEY_SECOND_HALF;

	if (typeof window !== 'undefined') {
		const currentDate = new Date();
		const dayOfMonth = currentDate.getDate();

		let logRocketKey: string | undefined;

		if (dayOfMonth <= 15) {
			logRocketKey = LOG_ROCKET_KEY_FIRST_HALF;
		} else {
			logRocketKey = LOG_ROCKET_KEY_SECOND_HALF;
		}

		if (logRocketKey && process.env.NEXT_PUBLIC_CURRENT_ENV === 'prod') {
			LogRocket.init(logRocketKey);
		}
	}
};

export const identifyUserWithLogRocket = () => {
	const selectedBrand = useOptionsStore.getState().brand;
	if (selectedBrand && process.env.NEXT_PUBLIC_CURRENT_ENV === 'prod') {
		LogRocket.identify(selectedBrand.brand_id.toString(), {
			brand_id: selectedBrand.brand_id,
			name: selectedBrand.name,
		});
		// LogRocket.identify(JSON.parse(selectedBrand)?.brandId, {
		// 	brand_id: JSON.parse(selectedBrand)?.brandId,
		// 	name: JSON.parse(selectedBrand)?.name,
		// });
	}
};

export default initLogRocket;
