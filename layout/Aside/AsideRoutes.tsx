import React from 'react';
import Mounted from '@components/Mounted';
import { useBrandRouter } from '@hooks/useBrandRouter';
import asides from '../../routes/asideRoutes';
import { pathToRoute } from '../../helpers/helpers';

const AsideRoutes = () => {
	const { pathname, getPathWithoutBrandId } = useBrandRouter();

	const PAGE = asides.find((key) => {
		const wildcardTrimIndex = key.path.length - 2;
		// eslint-disable-next-line no-unsafe-optional-chaining
		return key.path.substring(wildcardTrimIndex) === '/*'
			? pathname.includes(key.path.substring(0, wildcardTrimIndex))
			: key.path === pathToRoute(getPathWithoutBrandId());
	});

	if (PAGE) return <Mounted>{PAGE?.element}</Mounted>;
	return null;
};

export default AsideRoutes;

// BEFORE IMPLEMENTED BRAND_ID INTO PATH
// const PAGE = asides.find((key) => {
// 		// eslint-disable-next-line no-unsafe-optional-chaining
// 		return key.path.substring(key.path?.length - 2) === '/*'
// 			? // eslint-disable-next-line no-unsafe-optional-chaining
// 			  router.pathname.includes(key.path.substring(0, key.path?.length - 2))
// 			: key.path === pathToRoute(router.pathname);
// 	});
