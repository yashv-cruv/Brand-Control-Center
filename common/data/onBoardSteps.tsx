import Embedicon from '@assets/icons/embed.svg';
import IOSicon from '@assets/icons/ios.svg';
import Androidicon from '@assets/icons/android.svg';
import Reacticon from '@assets/icons/react.svg';
import Fluttericon from '@assets/icons/flutter.svg';
import Angularicon from '@assets/icons/angular.svg';

export type TSDKTabs = {
	title: string;
	id: string;
	tabID: string;
	icon: string;
	isPlacementEnabled?: boolean;
};

export const TABS_SDK: TSDKTabs[] = [
	{
		title: 'Web',
		id: 'web_embed',
		tabID: 'TAB_1',
		icon: Embedicon,
		isPlacementEnabled: true,
	},
	{
		title: 'iOS',
		id: 'ios',
		tabID: 'TAB_2',
		icon: IOSicon,
		isPlacementEnabled: true,
	},
	{
		title: 'Android',
		id: 'android',
		tabID: 'TAB_3',
		icon: Androidicon,
		isPlacementEnabled: true,
	},
	{
		title: 'React Native',
		id: 'react_native',
		tabID: 'TAB_4',
		icon: Reacticon,
		isPlacementEnabled: false,
	},
	{
		title: 'Flutter',
		id: 'flutter',
		tabID: 'TAB_5',
		icon: Fluttericon,
		isPlacementEnabled: false,
	},
	{
		title: 'Angular',
		id: 'angular',
		tabID: 'TAB_6',
		icon: Angularicon,
		isPlacementEnabled: false,
	},
];
