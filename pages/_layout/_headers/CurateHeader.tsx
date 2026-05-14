import React from 'react';
// import CommonWalletDrawer from '@common/partial/CommonWalletDrawer';
import NovuIntegration from '@components/NovuIntegration';
import Header, { HeaderLeft, HeaderRight } from '../../../layout/Header/Header';
import Navigation from '../../../layout/Navigation/Navigation';
import { dashboardPagesMenu } from '../../../menu';
import useDeviceScreen from '../../../hooks/useDeviceScreen';

const CurateHeader = () => {
	// @ts-ignore
	const deviceScreen = useDeviceScreen();

	return (
		<Header>
			<HeaderLeft>
				<Navigation
					menu={{ ...dashboardPagesMenu.curate.subMenu }}
					id='header-top-menu'
					horizontal={
						!!deviceScreen?.width &&
						deviceScreen.width >= Number(process.env.NEXT_PUBLIC_MOBILE_BREAKPOINT_SIZE)
					}
				/>
			</HeaderLeft>
			{/* Commented Temporary to hide Wallet in the production */}
			<HeaderRight>
				{/* <CommonWalletDrawer /> */}
				<NovuIntegration />
			</HeaderRight>
		</Header>
	);
};

export default CurateHeader;
