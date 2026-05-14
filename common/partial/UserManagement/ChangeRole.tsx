import React, { FC, useEffect, useState } from 'react';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import Button from '@components/bootstrap/Button';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Spinner from '@components/bootstrap/Spinner';
import { changeBrandUserRoleAPI } from '@lib/api/roles';
import showNotification from '@components/extras/showNotification';
import { useBrandRouter } from '@hooks/useBrandRouter';
import PermissionsTable from '../PermissionsTable';
import { IPermissionData } from '../PermissionsTable/types';
import RoleDropdown from './RoleDropdown';
import { TRole } from './type';
import { PermissionUpdateNote } from './UserRoles/AlertMessagets';
import { dashboardPagesMenu } from '../../../menu';

type TUserDetails = {
	user_id: string;
	role_id: string;
	email: string;
};

interface IChangeRoleDrawerProps {
	roles: TRole[];
	userDetails: TUserDetails | null;
	isOpen: boolean;
	setIsOpen: (val: boolean) => void;
	updateList: () => Promise<void>;
}

const ChangeRoleDrawer: FC<IChangeRoleDrawerProps> = ({
	roles,
	userDetails,
	isOpen,
	setIsOpen,
	updateList,
}) => {
	const router = useBrandRouter();
	const defaultRoleIndex = roles?.findIndex((role: TRole) => role?._id === userDetails?.role_id);

	const [selectedRole, setSelectedRole] = useState<TRole>(roles[defaultRoleIndex || 0]);
	const [permissions, setPermissions] = useState<IPermissionData | {}>({});
	const [isSubmitting, setIsSubmitting] = useState(false);

	const onRoleChange = (arg: any) => {
		setSelectedRole(arg);
		setPermissions(arg.permissions);
	};

	const handleChangesSave = async (userId?: string, newRoleId?: string) => {
		if (!userId || !newRoleId) return;
		try {
			setIsSubmitting(true);
			await changeBrandUserRoleAPI({
				user_id: userId,
				new_role_id: newRoleId,
			});
			await updateList();
			showNotification(
				'Role Changed Successfully',
				`Role changed successfully for ${userDetails?.email}`,
			);
			setIsOpen(false);
		} catch (error: any) {
			showNotification(
				'Error',
				error?.response?.data?.message || 'Something went wrong. Please try again later.',
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	useEffect(() => {
		setSelectedRole(roles[defaultRoleIndex]);
		setPermissions(roles[defaultRoleIndex]?.permissions);

		return () => {
			setPermissions({});
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [defaultRoleIndex]);

	return (
		<OffCanvas
			customWidth='800px'
			setOpen={setIsOpen}
			isOpen={isOpen}
			titleId='ChangeRoleDrawerTitle'
			isBodyScroll
			placement='end'>
			<OffCanvasHeader setOpen={setIsOpen}>
				<OffCanvasTitle id='ChangeRoleDrawerTitle' className='fw-semibold text-gray-900'>
					Change Role
				</OffCanvasTitle>
			</OffCanvasHeader>

			<OffCanvasBody className='pt-0'>
				<div className='col-md-12 mb-3'>
					<FormGroup
						id='email'
						label='User Email'
						currentCharLength={userDetails?.email?.length || 0}
						charLength={50}>
						<Input
							type='text'
							name='email'
							value={userDetails?.email || ''}
							placeholder='Enter email'
							disabled
						/>
					</FormGroup>
				</div>

				<div className='col-12 mb-4'>
					<label htmlFor='email' className='form-label text-gray-600'>
						Assign as
					</label>
					<RoleDropdown
						selected={selectedRole?.role}
						onChange={onRoleChange}
						createRolePath={router.generatePath(
							`/${dashboardPagesMenu.settings.subMenu.manageUserRoles.path}`,
						)}
						roles={roles}
						permission='manage_user_roles'
					/>
				</div>

				{!selectedRole?.is_default && <PermissionUpdateNote />}
				<PermissionsTable data={permissions} isViewOnly currentRoleId={selectedRole?._id} />
			</OffCanvasBody>

			<div className='p-3'>
				<Button
					color='primary'
					isDisable={isSubmitting || userDetails?.role_id === selectedRole?._id}
					onClick={() => handleChangesSave(userDetails?.user_id, selectedRole?._id)}>
					{isSubmitting && <Spinner isSmall inButton />}
					Change
				</Button>
				<Button
					color='primary'
					isLink
					isDisable={isSubmitting}
					onClick={() => setIsOpen(false)}>
					Cancel
				</Button>
			</div>
		</OffCanvas>
	);
};

export default ChangeRoleDrawer;
