import User from '@assets/images/user-placeholder.png';
import { getWebpUrlForImage } from '../getWebpUrlForImage';

export function validateAvatar(isAvatar: boolean, str: string) {
	if (!str) {
		return User;
	}

	if (isAvatar) {
		return `${process.env.NEXT_PUBLIC_MEDIA_URL}/webapp_assets/assets/avatar/${str}.gif`;
	}

	return getWebpUrlForImage(str);
}
