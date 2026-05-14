import User from '@assets/images/user-placeholder.png';
import Community from '@assets/images/community-placeholder.png';
import CommunityBanner from '@assets/images/com-banner-placeholder.png';
import PostCardPlaceholderImage from '@assets/images/post-card-placeholder.png';
import HyperLinkPlaceholder from '@assets/images/hyperlink-placeholder.png';
import Group from '@assets/images/group-placeholder.png';

export const onImageError = (
	e: any,
	type: 'user' | 'postCard' | 'community' | 'communityBanner' | 'hyperlink' | 'group',
) => {
	let ImageName: any = '';

	switch (type) {
		case 'user':
			ImageName = User;
			break;
		case 'community':
			ImageName = Community;
			break;
		case 'communityBanner':
			ImageName = CommunityBanner;
			break;
		case 'postCard':
			ImageName = PostCardPlaceholderImage;
			break;
		case 'hyperlink':
			ImageName = HyperLinkPlaceholder;
			break;
		case 'group':
			ImageName = Group;
			break;
		default:
			ImageName = User;
	}

	e.target.onerror = null;
	e.target.src = ImageName;
};

export const defaultImg = (
	type: 'user' | 'postCard' | 'community' | 'communityBanner' | 'hyperlink' | 'group',
) => {
	let ImageName: any = '';

	switch (type) {
		case 'user':
			ImageName = User;
			break;
		case 'community':
			ImageName = Community;
			break;
		case 'communityBanner':
			ImageName = CommunityBanner;
			break;
		case 'postCard':
			ImageName = PostCardPlaceholderImage;
			break;
		case 'hyperlink':
			ImageName = HyperLinkPlaceholder;
			break;
		case 'group':
			ImageName = Group;
			break;
		default:
			ImageName = User;
	}

	return ImageName;
};
