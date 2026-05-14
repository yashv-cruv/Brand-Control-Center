import { SocialArrayItem, SocialData, TransformedSocialData } from './type';

export const transformSocialData = (data: SocialData[] = []): TransformedSocialData[] => {
	return data.map((item) => ({
		inputValue: item.handle,
		value: item.platform,
		id: item.social_id,
		isDisable: true,
	}));
};

export const createSocialArray = (handles: TransformedSocialData[] = []): SocialArrayItem[] => {
	return handles.map((handle) => ({
		handle: handle.inputValue,
		platform: handle.value,
	}));
};

export const filterNewSocialHandle = (handles: TransformedSocialData[] = []): SocialArrayItem[] => {
	return handles.map((handle) => ({
		handle: handle.inputValue,
		platform: handle.value,
		...(handle.id ? { social_id: handle.id } : {}), // Include social_id only if handle.id exists
	}));
};

export const filterAddNewSocialHandle = (handles = [], existing = []) => {
	return handles
		.filter((h: any) => {
			const found = existing.find(
				(ex: any) =>
					ex.value === h.value &&
					ex.inputValue.trim().toLowerCase() === h.inputValue.trim().toLowerCase(),
			);
			return !found; // keep only NEW handles
		})
		.map((h: any) => ({
			handle: h.inputValue,
			platform: h.value,
			...(h.id && { social_id: h.id }),
		}));
};
