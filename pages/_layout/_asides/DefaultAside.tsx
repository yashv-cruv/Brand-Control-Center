import React, { useCallback, useContext } from 'react';
import { useOptionsStore } from '@providers/store';
import {
	getAllowedPermissionGroups,
	permissionConfig,
} from '@common/partial/PermissionsTable/helper';
import Brand from '../../../layout/Brand/Brand';
import Navigation from '../../../layout/Navigation/Navigation';
import User from '../../../layout/User/User';
import { getMenuForBrandType } from '../../../menu';
import ThemeContext from '../../../context/themeContext';
import Aside, { AsideBody, AsideFoot, AsideHead } from '../../../layout/Aside/Aside';

const DefaultAside = () => {
	const { asideStatus, setAsideStatus } = useContext(ThemeContext);
	const { permissions, brandInfo } = useOptionsStore();
	const brandType = brandInfo?.type;

	/* Ensure that all required steps are completed before enabling the others */
	const hasStepsCompleted = ['brand_elements', 'category_selection'].every((key) =>
		brandInfo?.completed_onboarding_steps?.some(({ step }: { step: string }) => step === key),
	);

	const getBrandMenu = useCallback(() => getMenuForBrandType(brandType), [brandType]);

	const getPermittedBrandMenu = useCallback(() => {
		if (!permissions || Object.keys(permissions).length === 0) return {};

		const allowedPermissionIds = getAllowedPermissionGroups(permissions, permissionConfig);
		return Object.fromEntries(
			Object.entries(getBrandMenu()).filter(([, { permissionId }]) =>
				allowedPermissionIds.includes(permissionId),
			),
		);
	}, [getBrandMenu, permissions]);

	// Return null if no permitted menu items
	if (!getPermittedBrandMenu() || Object.keys(getPermittedBrandMenu()).length === 0) return null;

	// Removed "Build" key if requiredSteps are not completed
	const disabledMenuIds = Object.values(getPermittedBrandMenu())
		.filter((item) => item.id !== 'build')
		.map((item) => item.id);

	return (
		<Aside>
			<AsideHead>
				<Brand asideStatus={asideStatus} setAsideStatus={setAsideStatus} />
			</AsideHead>
			<AsideBody>
				<Navigation
					menu={getPermittedBrandMenu()}
					id='aside-dashboard'
					disabledMenus={hasStepsCompleted ? [] : disabledMenuIds}
				/>
			</AsideBody>
			<AsideFoot>
				<User />
			</AsideFoot>
		</Aside>
	);
};

export default DefaultAside;
