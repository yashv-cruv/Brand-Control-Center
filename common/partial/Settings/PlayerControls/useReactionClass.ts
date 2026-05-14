import { useOptionsStore } from '@providers/store';
import { useMemo } from 'react';

const useReactionClass = (reactionType: string, type?: 'onboarding') => {
	const currentBrandId = useOptionsStore.getState().brand?.brand_id ?? 0;
	const isCustomBrand = process.env.NEXT_PUBLIC_FEED_REACT_CUSTOM_BRANDS.includes(
		currentBrandId?.toString(),
	);

	const fileName = useMemo(
		() => (type === 'onboarding' ? 'feed-reaction' : 'mobile-feed-reaction'),
		[type],
	);

	const reactionClass = useMemo(() => {
		if (reactionType === 'custom') {
			return isCustomBrand ? `${fileName}-custom` : `${fileName}-spark`;
		}
		return `${fileName}-${reactionType === 'thumbs_up' ? 'thumbsup' : reactionType}`;
	}, [reactionType, isCustomBrand, fileName]);

	const imageUrl = useMemo(
		() => `${process.env.NEXT_PUBLIC_MEDIA_URL}/BCC/assets/${reactionClass}.png`,
		[reactionClass],
	);

	return { imageUrl };
};

export default useReactionClass;
