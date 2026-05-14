import { useEffect, ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { PUBLIC_PATHS } from '@providers/optionsProvider';
import { useOptionsStore } from '@providers/store';
import { initializeAppData } from '@lib/appInitializer';

interface Props {
	children: ReactNode;
}

export const PermissionsProvider = ({ children }: Props) => {
	const { brand, user, brandInfo, permissions, setPermissions, setBrandInfo, setFonts } =
		useOptionsStore();
	const pathName = usePathname();

	useEffect(() => {
		const fetchData = async () => {
			if (!brand?.brand_id || !user?.access_token) return;
			console.log('Fetching permissions and brand info...', permissions);
			const hasNoPermissions = !permissions || Object.values(permissions).length === 0;
			const hasNoBrandInfo = Object.keys(brandInfo).length === 0;
			console.log('hasNoPermissions:', hasNoPermissions, 'hasNoBrandInfo:', hasNoBrandInfo);
			// Check permissions and brand info is exists
			if (hasNoPermissions || hasNoBrandInfo) {
				const initializeRes = await initializeAppData();

				setPermissions(
					initializeRes?.permissions?.permissions || {},
					initializeRes?.permissions?.role,
				);
				setBrandInfo(initializeRes?.brandInfo);
				setFonts(initializeRes?.fonts);
			}
		};
		fetchData();
	}, [
		// authToken,
		user?.access_token,
		brand?.brand_id,
		permissions,
		brandInfo,
		setPermissions,
		setBrandInfo,
		setFonts,
	]);

	// Check is PUBLIC PAGE or not if public page so return children for render page content other
	if (Object.values(permissions).length === 0 && !PUBLIC_PATHS.includes(pathName)) return null;

	return children;
};
