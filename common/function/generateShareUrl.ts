import { useOptionsStore } from '@providers/store';

export const generateShareUrl = (kind: 'community' | 'loop' | 'profile', slug: string) => {
	const brandSubdomain = useOptionsStore.getState().brand?.subdomain;

	return `https://${brandSubdomain}${process.env.NEXT_PUBLIC_BRAND_SUBDOMAIN}/${kind}/${slug}`;
};
