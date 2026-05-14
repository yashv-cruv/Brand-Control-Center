export const validateHandle = (platform: string, handle: string): boolean => {
	switch (platform) {
		case 'youtube':
			return /^[A-Za-z0-9_.-]{3,30}$/.test(handle);
		case 'tiktok':
			return /^[A-Za-z][A-Za-z0-9_.]{3,24}$/.test(handle);
		case 'instagram':
			return /^[A-Za-z0-9_.]{2,30}$/.test(handle);
		default:
			return false;
	}
};

type SocialHandlesType = {
	value: string;
	inputValue: string;
	socialId: string;
	isDisable?: boolean;
};

export const getHandleChanges = (
	initialHandles: SocialHandlesType[],
	currentHandles: SocialHandlesType[],
) => {
	const initialHandlesMap = new Map(initialHandles.map((handle) => [handle.socialId, handle]));
	const currentHandlesMap = new Map(currentHandles.map((handle) => [handle.socialId, handle]));

	const addedHandles = currentHandles.filter((handle) => !handle.socialId);
	const updatedHandles = currentHandles.filter((handle) => {
		const initialHandle = initialHandlesMap.get(handle.socialId);
		return (
			initialHandle &&
			(initialHandle.inputValue !== handle.inputValue || initialHandle.value !== handle.value)
		);
	});
	const deletedHandles = initialHandles.filter(
		(handle) => !currentHandlesMap.has(handle.socialId),
	);
	const unchangedHandles = currentHandles.filter((handle) => {
		const initialHandle = initialHandlesMap.get(handle.socialId);
		return (
			initialHandle &&
			initialHandle.inputValue === handle.inputValue &&
			initialHandle.value === handle.value
		);
	});

	return { addedHandles, updatedHandles, deletedHandles, unchangedHandles };
};
