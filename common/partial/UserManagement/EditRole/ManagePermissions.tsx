import React, { useEffect, useState } from 'react';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import PermissionsTable from '@common/partial/PermissionsTable';
import { IPermissionData } from '@common/partial/PermissionsTable/types';
import { hasPermission } from '@common/function/permissionUtils';
import { getRolesAPI, updateRoleAPI } from '@lib/api/roles';
import RoleDropdown from '../RoleDropdown';
import { dashboardPagesMenu } from '../../../../menu';
import { TRole } from '../type';
import ActionModal from '../ActionModal';
import { PermissionUpdateNote } from '../UserRoles/AlertMessagets';

const ManagePermissions: React.FC<{ roleId: string }> = ({ roleId }) => {
	const router = useBrandRouter();
	const [isSubmitting, setSubmitting] = useState(false);
	const [roles, setRoles] = useState<TRole[]>([]);
	const [permissions, setPermissions] = useState<IPermissionData | {}>({});
	const [selectedRole, setSelectedRole] = useState<TRole>();
	const [isPermissionChangeModalOpen, setIsPermissionChangeModalOpen] = useState<{
		isOpen: boolean;
		data?: TRole;
	}>({ isOpen: false });

	const getRoles = async () => {
		await getRolesAPI({ page_no: 1, limit: 100 })
			.then(({ code, data }) => {
				if (code === 200) {
					const defaultRole = data.roles
						.filter((role: TRole) => role.role !== 'Owner')
						.find((role: TRole) => role._id === roleId);

					const filteredRoles =
						data?.roles?.filter((role: TRole) => role.role !== 'Owner') || [];
					setRoles(filteredRoles);
					setSelectedRole(defaultRole);
					setPermissions(defaultRole?.permissions);
				}
			})
			.catch(() => setRoles([]));
	};

	const handleSavePermissions = async (redirectTo?: string) => {
		setSubmitting(true);
		const payload = {
			_id: selectedRole?._id as string,
			permissions,
		};
		await updateRoleAPI(payload)
			.then(async ({ code, data }) => {
				if (code === 200) {
					showNotification(
						'Role Permissions Changed',
						`Role permission changed successfully for ${data?.role || ''}`,
					);
					if (redirectTo) {
						await router.push(redirectTo);
					} else {
						// Update the roles state by replacing the target role with the updated data
						const targetRoleIndex = roles.findIndex((role) => role._id === roleId);
						if (targetRoleIndex !== -1) {
							const updatedRolesList = [...roles];
							updatedRolesList[targetRoleIndex] = data;
							setRoles(updatedRolesList);
						}
					}
				}
			})
			.catch(() => showNotification('Error', 'Something went wrong. Please try again later.'))
			.finally(() => setSubmitting(false));
	};

	const hasUpdated = (updatedData: unknown) => {
		const originalData = roles?.find(
			(item: { _id: string }) => item._id === selectedRole?._id,
		)?.permissions;
		if (!originalData || !updatedData) {
			return false;
		}
		if (JSON.stringify(originalData) === JSON.stringify(updatedData)) {
			return false;
		}
		// Check at-least one permission assgined
		if (updatedData) {
			return Object.values(updatedData)?.some(
				(item) => item?.create || item?.edit || item?.delete || item?.view,
			);
		}
		return true;
	};

	const handleSelect = (role: TRole, bypassConfirmation?: boolean) => {
		if (hasUpdated(permissions) && !bypassConfirmation) {
			setIsPermissionChangeModalOpen({ isOpen: true, data: role });
		} else {
			setSelectedRole(role);
			setPermissions({ ...role.permissions });
		}
	};

	useEffect(() => {
		getRoles();

		return () => {
			setRoles([]);
			setPermissions({});
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	/* Loader */
	if (Object.values(permissions)?.length === 0 || !permissions) {
		return (
			<Card stretch className='rounded-4'>
				<CardBody className='align-content-center text-center'>
					<Spinner color='primary' />
				</CardBody>
			</Card>
		);
	}

	/* Content */
	return (
		<Card stretch className='rounded-4'>
			<CardHeader className='justify-content-start gap-3'>
				<CardLabel>
					<CardTitle tag='h4' className='h5 text-nowrap'>
						Manage Permissions for
					</CardTitle>
				</CardLabel>
				<div style={{ width: '300px' }}>
					<RoleDropdown
						selected={selectedRole?.role || ''}
						isDefault={selectedRole?.is_default}
						onChange={handleSelect}
						roles={roles}
						createRolePath={router.generatePath(
							`/${dashboardPagesMenu.settings.subMenu.manageUserRoles.path}`,
						)}
						permission='manage_user_roles'
					/>
				</div>
			</CardHeader>
			<CardBody isScrollable className='pt-0'>
				{!selectedRole?.is_default && <PermissionUpdateNote />}
				<PermissionsTable
					data={permissions}
					getPemissions={setPermissions}
					isViewOnly={
						!hasPermission('manage_user_roles', 'edit')
							? true
							: selectedRole?.is_default
					}
					currentRoleId={selectedRole?._id}
				/>

				<ActionModal
					isOpen={isPermissionChangeModalOpen.isOpen}
					setIsOpen={() => setIsPermissionChangeModalOpen({ isOpen: false })}
					onCancel={() => {
						if (isPermissionChangeModalOpen?.data) {
							handleSelect(isPermissionChangeModalOpen.data, true);
						}
						setIsPermissionChangeModalOpen({ isOpen: false });
					}}
					onSuccess={async () => {
						await handleSavePermissions();
						if (isPermissionChangeModalOpen?.data) {
							handleSelect(isPermissionChangeModalOpen.data, true);
						}
						setIsPermissionChangeModalOpen({ isOpen: false });
					}}
					action='confirm_permission_change'
				/>
			</CardBody>
			<CardFooter className='border-top'>
				<CardFooterRight>
					<Button
						color='primary'
						isLink
						className='px-3'
						isDisable={isSubmitting}
						onClick={() => router.back()}>
						Cancel
					</Button>
					<Button
						isDisable={isSubmitting || !hasUpdated(permissions)}
						color='primary'
						className='px-3'
						onClick={() =>
							handleSavePermissions(
								dashboardPagesMenu.settings.subMenu.manageUserRoles.path,
							)
						}>
						{isSubmitting && <Spinner isSmall className='me-2' />}
						Save
					</Button>
				</CardFooterRight>
			</CardFooter>
		</Card>
	);
};

export default ManagePermissions;
