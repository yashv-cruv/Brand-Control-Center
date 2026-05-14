import React from 'react';
import Button from '@components/bootstrap/Button';
import EmbedIcon from '@assets/icons/embed.svg';
import IOSIcon from '@assets/icons/ios.svg';
import AndroidIcon from '@assets/icons/android.svg';
import MobileWebIcon from '@assets/icons/mobile-web.svg';

export const PLATFORMS = [
	{
		id: 'web',
		label: 'Web',
		renderIcon: () => <img src={EmbedIcon} alt='web' width={24} height={24} />,
	},
	{
		id: 'mobileweb',
		label: 'Mobile Web',
		renderIcon: () => <img src={MobileWebIcon} alt='mobile web' width={18} height={18} />,
	},
	{
		id: 'ios',
		label: 'iOS',
		renderIcon: () => <img src={IOSIcon} alt='ios' width={24} height={24} />,
	},
	{
		id: 'android',
		label: 'Android',
		renderIcon: () => <img src={AndroidIcon} alt='android' width={24} height={24} />,
	},
];

interface PlatformTabsProps {
	activeTab: string;
	onTabChange: (tabId: string) => void;
}

const PlatformTabs: React.FC<PlatformTabsProps> = ({ activeTab, onTabChange }) => {
	return (
		<div className='d-flex overflow-y-scroll gap-2 border-bottom mb-4 sdk-tabs'>
			{PLATFORMS.map(({ id: platformId, label, renderIcon }) => (
				<Button
					key={platformId}
					className={`text-primary p-2 rounded-0 d-flex align-items-center gap-1 ${
						activeTab === platformId ? 'active' : ''
					}`}
					onClick={() => onTabChange(platformId)}>
					{renderIcon()}
					{label}
				</Button>
			))}
		</div>
	);
};

export default PlatformTabs;
