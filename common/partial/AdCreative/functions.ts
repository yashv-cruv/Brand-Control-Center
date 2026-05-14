import { AdCreativeItem } from '@common/partial/AdCreative/type';

// Function to Filter social ids which is social items checked
export const getAdCreativeData = (res: any) => {
	return res?.data?.adCreatives.map((item: AdCreativeItem) => ({
		id: item._id,
		tag_id: item.tag_id,
		title: item.name,
		gtmId: item.gtm_id,
		dimensions: '300×600',
		delay: item.cta.delay,
		posts: item.videos.length,
		redirectProfile: item.config.disable_profile_redirect,
		autoSwipe: item.config.auto_swipe,
		isActive: item.status === 1 ? true : false,
	}));
};
