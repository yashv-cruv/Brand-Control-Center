import React, { useCallback } from 'react';
import { useOptionsStore } from '@providers/store';
import TopNavRightSideComponent from '@common/partial/TopNavRightSideComponent';
import { filterSubMenuByPermissions } from '@common/partial/PermissionsTable/helper';
import Header, { HeaderLeft, HeaderRight } from '../../../layout/Header/Header';
import Navigation from '../../../layout/Navigation/Navigation';
import { getMenuForBrandType } from '../../../menu';
import useDeviceScreen from '../../../hooks/useDeviceScreen';

const ManageHeader = () => {
	const deviceScreen = useDeviceScreen();
	const brandType = useOptionsStore?.getState()?.brandInfo?.type;
	const permissions = useOptionsStore?.getState()?.permissions;

	const getBrandMenu = useCallback(() => getMenuForBrandType(brandType), [brandType]);
	const getPermittedBrandSubMenu = useCallback(
		() => filterSubMenuByPermissions('Manage', getBrandMenu()?.manage?.subMenu, permissions),
		[getBrandMenu, permissions],
	);

	return (
		<Header>
			<HeaderLeft>
				<Navigation
					menu={getPermittedBrandSubMenu()}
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

export default ManageHeader;
