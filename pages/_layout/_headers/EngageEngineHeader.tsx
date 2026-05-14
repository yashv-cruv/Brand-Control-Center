import React, { useCallback } from 'react';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import { filterSubMenuByPermissions } from '@common/partial/PermissionsTable/helper';
import { useOptionsStore } from '@providers/store';
import Header, { HeaderLeft, HeaderRight } from '../../../layout/Header/Header';
import Navigation from '../../../layout/Navigation/Navigation';
import { dashboardPagesMenu } from '../../../menu';
import useDeviceScreen from '../../../hooks/useDeviceScreen';

const EngageEngineHeader = () => {
	const deviceScreen = useDeviceScreen();
	const { permissions } = useOptionsStore();

	const getPermittedBrandSubMenu = useCallback(
		() => filterSubMenuByPermissions('Curate', dashboardPagesMenu.curate.subMenu, permissions),
		[permissions],
	);

	return (
		<Header>
			<HeaderLeft>
				<Navigation
					menu={{ ...getPermittedBrandSubMenu() }}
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
				<TopNavRightSideComponent />
			</HeaderRight>
		</Header>
	);
};

export default EngageEngineHeader;
