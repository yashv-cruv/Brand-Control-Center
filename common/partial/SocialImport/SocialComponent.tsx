import { EXTERNAL_LINKS } from '@common/data/externalLinks';
import { CustomInstagram, CustomTiktok, CustomYoutube } from '@components/icon/svg-icons';

export const staticSocialMedia = [
	{
		id: 'youtube',
		icon: <CustomYoutube className='text-black-50' />,
		urlTemplate: `${EXTERNAL_LINKS.SOCIAL.YOUTUBE}/@{username}`,
	},
	{
		id: 'instagram',
		icon: <CustomInstagram className='text-black-50' />,
		urlTemplate: `${EXTERNAL_LINKS.SOCIAL.INSTAGRAM}/{username}`,
	},
	{
		id: 'tiktok',
		icon: <CustomTiktok className='text-black-50' />,
		urlTemplate: `${EXTERNAL_LINKS.SOCIAL.TIKTOK}/@{username}`,
	},
];

export const getIconAndUrlByPlatform = (platform: string, handle: string) => {
	const socialMedia = staticSocialMedia.find((item) => item.id === platform);
	if (socialMedia) {
		const url = socialMedia.urlTemplate.replace('{username}', handle);
		return (
			<div className='m-0 text-gray-700 d-flex gap-3 align-items-center'>
				{socialMedia.icon} {url}
			</div>
		);
	}
	return null;
};
