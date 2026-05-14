import React, { useMemo } from 'react';
import Mounted from '@components/Mounted';
import { useOptionsStore } from '@providers/store';
import { useBrandRouter } from '@hooks/useBrandRouter';
import { pathToRoute } from '../../helpers/helpers';
import { getHeaderForBrandType } from '../../routes/headerRoutes';

const HeaderRoutes = () => {
	const brandType = useOptionsStore?.getState()?.brandInfo?.type;
	const headers = useMemo(() => getHeaderForBrandType(brandType), [brandType]);
	const { getPathWithoutBrandId } = useBrandRouter();

	const PAGE = headers.find((key: any) => {
		// eslint-disable-next-line no-unsafe-optional-chaining
		return key.path.substring(key.path?.length - 2) === '/*'
			? // eslint-disable-next-line no-unsafe-optional-chaining
				getPathWithoutBrandId().includes(key.path.substring(0, key.path?.length - 2))
			: key.path === pathToRoute(getPathWithoutBrandId());
	});

	if (PAGE) return <Mounted>{PAGE?.element}</Mounted>;
	return null;
};

export default HeaderRoutes;

// BEFORE IMPLEMENTED BRAND_ID INTO PATH
// const PAGE = headers.find((key: any) => {
// 	// eslint-disable-next-line no-unsafe-optional-chaining
// 	return key.path.substring(key.path?.length - 2) === '/*'
// 		? // eslint-disable-next-line no-unsafe-optional-chaining
// 		  router.pathname.includes(key.path.substring(0, key.path?.length - 2))
// 		: key.path === pathToRoute(router.pathname);
// });
