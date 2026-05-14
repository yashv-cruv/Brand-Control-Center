import React, { useCallback } from 'react';
import NovuIntegration from '@components/NovuIntegration';
import { filterSubMenuByPermissions } from '@common/partial/PermissionsTable/helper';
import { useOptionsStore } from '@providers/store';
import Header, { HeaderLeft, HeaderRight } from '../../../layout/Header/Header';
import Navigation from '../../../layout/Navigation/Navigation';
import { dashboardPagesMenu } from '../../../menu';
import useDeviceScreen from '../../../hooks/useDeviceScreen';

const MonetizeHeader = () => {
	const deviceScreen = useDeviceScreen();
	const { permissions } = useOptionsStore();

	const getPermittedSubMenu = useCallback(
		() =>
			filterSubMenuByPermissions(
				'Monetize',
				dashboardPagesMenu.monetize.subMenu,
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
				<NovuIntegration />
			</HeaderRight>
		</Header>
	);
};

export default MonetizeHeader;
