import React, { useCallback } from 'react';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import { filterSubMenuByPermissions } from '@common/partial/PermissionsTable/helper';
import { useOptionsStore } from '@providers/store';
import Header, { HeaderLeft, HeaderRight } from '../../../layout/Header/Header';
import Navigation from '../../../layout/Navigation/Navigation';
import { dashboardPagesMenu } from '../../../menu';
import useDeviceScreen from '../../../hooks/useDeviceScreen';

const ModerationHeader = () => {
	const deviceScreen = useDeviceScreen();
	const { permissions } = useOptionsStore();

	const getPermittedSubMenu = useCallback(
		() =>
			filterSubMenuByPermissions(
				'Moderate',
				dashboardPagesMenu.moderate.subMenu,
				permissions,
			),
		[permissions],
	);

	return (
		<Header>
			<HeaderLeft>
				<Navigation
					menu={getPermittedSubMenu()}
					id='header-top-menu'
					horizontal={
						!!deviceScreen?.width &&
						deviceScreen.width >= Number(process.env.NEXT_PUBLIC_MOBILE_BREAKPOINT_SIZE)
					}
				/>
			</HeaderLeft>
			<HeaderRight>
				<TopNavRightSideComponent />
			</HeaderRight>
		</Header>
	);
};

export default ModerationHeader;
