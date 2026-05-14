import { ReactNode, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { groupPermissions, permissionConfig } from '@common/partial/PermissionsTable/helper';
import Spinner from '@components/bootstrap/Spinner';
import { checkPermissions } from './helpers';
import { useOptionsStore } from './store';
import { removeBrandIdFromPath } from '../helpers';

interface PermissionHandlerProps {
	children: ReactNode;
}

const PermissionHandler = ({ children }: PermissionHandlerProps) => {
	const { asPath, replace } = useRouter();
	const { permissions: brandPermissions } = useOptionsStore();
	const permissions = groupPermissions(brandPermissions, permissionConfig);

	const [isLoading, setIsLoading] = useState(true);
	const [isAllowed, setIsAllowed] = useState(false);

	const checkRoutePermission = useCallback(() => {
		// If the path is /403, we don't need to check permissions
		if (asPath === '/403') {
			setIsLoading(false);
			setIsAllowed(true);
			return;
		}

		// Check: Object have no keys then allow to current route
		if (!permissions || Object.keys(permissions).length === 0) {
			setIsLoading(false);
			setIsAllowed(true);
			return;
		}

		setIsLoading(true);
		let allowed = true;
		checkPermissions(removeBrandIdFromPath(asPath), permissions, (path: string) => {
			allowed = false;
			replace(path);
		});
		setIsAllowed(allowed);
		setIsLoading(false);
	}, [asPath, permissions, setIsLoading, replace]);

	useEffect(() => {
		checkRoutePermission();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [asPath]);

	if (isLoading) {
		return (
			<div className='w-100 h-100 d-flex align-items-center justify-content-center'>
				<Spinner color='primary' />
			</div>
		);
	}

	// If the user is not allowed to access the route, we don't render the children
	// and redirect them to the 403 page
	if (!isAllowed) {
		return null;
	}

	return children;
};

export default PermissionHandler;
