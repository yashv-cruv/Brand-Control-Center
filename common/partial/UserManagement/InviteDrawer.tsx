import React, { FC, useCallback, useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import { createRoleAPI, getRolesAPI, inviteBrandUsersAPI } from '@lib/api/roles';
import RoleForm from './RoleForm';
import InviteForm from './InviteForm';
import { TInviteFormValues, TNewRoleFormValues, TRole } from './type';
import PermissionsTable from '../PermissionsTable';
import { ROLE_CREAION_CONFIG } from '../PermissionsTable/helper';
import { PermissionUpdateNote } from './UserRoles/AlertMessagets';

interface IInviteDrawerProps {
	isOpen: boolean;
	setIsOpen: (val: boolean) => void;
	onResponse: () => void;
}

const InviteDrawer: FC<IInviteDrawerProps> = ({ isOpen, setIsOpen, onResponse }) => {
	const [steps, setSteps] = useState(1);
	const [emailList, setEmailList] = useState<string[]>([]);
	const [roles, setRoles] = useState<TRole[]>([]);
	const [selectedRole, setSelectedRole] = useState<any>({});
	const [permissions, setPermissions] = useState<any>(ROLE_CREAION_CONFIG);
	const [isInviteLoader, setIsInviteLoader] = useState(false);
	const [isCreateRoleLoader, setIsCreateRoleLoader] = useState(false);

	const getRoles = (newRole?: any) => {
		getRolesAPI({ page_no: 1, limit: 100 })
			.then(({ code, data }) => {
				if (code === 200) {
					const filteredRoles =
						data?.roles?.filter((role: TRole) => role.role !== 'Owner') || [];

					setRoles(filteredRoles);
					if (newRole) {
						setSelectedRole(newRole);
						setPermissions(
							data?.roles?.find((item: TRole) => item._id === newRole._id)
								?.permissions || {},
						);
					} else {
						setSelectedRole(filteredRoles[0]);
						setPermissions(
							data?.roles?.find((item: TRole) => item._id === data.roles[0]._id)
								?.permissions || {},
						);
					}
				}
			})
			.catch(() => setRoles([]));
	};

	useEffect(() => {
		if (isOpen) {
			getRoles();
			setEmailList([]);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isOpen]);

	const validationSchema = Yup.object({
		name: Yup.string()
			.required('Role name is required')
			.min(3, 'Minimum 3 characters are required for the role name')
			.max(50, 'Maximum 50 characters are allowed for the role name')
			.test(
				'valid-format',
				'Invalid role name. Only single spaces between words are allowed.',
				(value: string) =>
					!!value &&
					value.trim() === value && // no leading/trailing spaces
					!/\s{2,}/.test(value), // no multiple spaces between words
			),
		description: Yup.string()
			.required('Role description is required')
			.max(160, 'Maximum 160 characters are allowed for the description')
			.test(
				'valid-format',
				'Invalid role description. Only single spaces between words are allowed.',
				(value: string) => !!value && value.trim() === value && !/\s{2,}/.test(value),
			),
	});

	const formikNewRoles = useFormik<TNewRoleFormValues>({
		initialValues: {
			name: '',
			description: '',
		},
		validationSchema,
		validateOnChange: true,
		validateOnBlur: true,
		onSubmit: (values) => {
			const payload = {
				role: values.name,
				description: values.description,
				permissions,
				emails: [],
			};
			setIsCreateRoleLoader(true);
			createRoleAPI({ ...payload })
				.then(({ code, data }) => {
					if (code === 200) {
						showNotification(
							<>
								<Icon icon='Check' color='success' size='lg' className='me-2' /> New
								role has been added
							</>,
							'',
						);
						setRoles((prev: any) => [...prev, data]);
						setSelectedRole(data);
						getRoles(data);
						setSteps(1);
					}
				})
				.catch((error) => {
					const errorMessage = error?.response?.data?.message;
					showNotification(
						'Error',
						errorMessage || 'Something went wrong. Please try again later.',
					);
				})
				.finally(() => setIsCreateRoleLoader(false));
		},
	});

	const formikInvite = useFormik<TInviteFormValues>({
		initialValues: {
			emails: [],
			role: selectedRole?.role,
		},
		onSubmit: () => {
			const payload = {
				emails: emailList.map((item: any) => item.value),
				role_id: selectedRole._id,
			};
			setIsInviteLoader(true);
			inviteBrandUsersAPI(payload)
				.then(({ code }) => {
					if (code === 200) {
						showNotification(
							<>
								<Icon icon='Check' color='success' size='lg' className='me-2' /> New
								Invitation Sent
							</>,
							'',
						);
						setIsOpen(false);
						onResponse();
						setEmailList([]);
					}
				})
				.catch((error) => {
					const errorMessage = error?.response?.data?.message;
					showNotification(
						'Error',
						errorMessage || 'Something went wrong. Please try again later.',
					);
				})
				.finally(() => setIsInviteLoader(false));
		},
	});

	const onClose = () => {
		setEmailList([]);
		setRoles([]);
		setPermissions({});
		setSelectedRole({});
		formikInvite.resetForm();
		formikNewRoles.resetForm();
		setSteps(1);
		setIsOpen(false);
	};

	const hasAtleastOnePermission = useCallback(() => {
		if (!permissions) return false;
		return Object.values(permissions)?.some(
			(item: any) => item?.create || item?.edit || item?.delete || item?.view,
		);
	}, [permissions]);

	return (
		<OffCanvas
			customWidth='800px'
			setOpen={onClose}
			isOpen={isOpen}
			titleId='inviteDrawerTitle'
			isBodyScroll
			placement='end'>
			<OffCanvasHeader setOpen={onClose}>
				{steps === 1 && (
					<OffCanvasTitle id='inviteDrawerTitle' className='fw-semibold text-gray-900'>
						Invite Users
					</OffCanvasTitle>
				)}
				{steps === 2 && (
					<OffCanvasTitle id='inviteDrawerTitle' className='fw-semibold text-gray-900'>
						<Icon
							icon='KeyboardBackspace'
							size='2x'
							className='me-2'
							onClick={() => {
								setSteps(1);
								setPermissions(selectedRole?.permissions);
							}}
						/>
						Create New Role
					</OffCanvasTitle>
				)}
			</OffCanvasHeader>

			<OffCanvasBody className='pt-0'>
				{steps === 1 && (
					<>
						<InviteForm
							emailList={emailList}
							setEmailList={setEmailList}
							selectedRole={selectedRole}
							setSelectedRole={(role) => {
								setSelectedRole(role);
								setPermissions(
									roles?.find((item) => item._id === role._id)?.permissions || {},
								);
							}}
							onCreateNewRole={() => {
								setPermissions(ROLE_CREAION_CONFIG);
								setSteps(2);
								formikNewRoles.resetForm();
							}}
							roles={roles}
						/>
						{!selectedRole?.is_default && <PermissionUpdateNote />}
						<PermissionsTable
							data={permissions}
							isViewOnly
							currentRoleId={selectedRole?._id}
						/>
					</>
				)}
				{steps === 2 && (
					<>
						<RoleForm formik={formikNewRoles} />
						<label htmlFor='email' className='form-label text-gray-600'>
							Set Permissions
						</label>
						<PermissionUpdateNote />
						<PermissionsTable
							data={permissions}
							getPemissions={setPermissions}
							currentRoleId={selectedRole?._id}
						/>
					</>
				)}
			</OffCanvasBody>
			<div className='p-3'>
				{steps === 1 && (
					<Button
						onClick={formikInvite.handleSubmit}
						type='submit'
						color='primary'
						isDisable={isInviteLoader || emailList.length === 0}>
						{isInviteLoader && <Spinner isSmall className='me-2' />} Invite
					</Button>
				)}
				{steps === 2 && (
					<Button
						onClick={formikNewRoles.handleSubmit}
						type='submit'
						color='primary'
						isDisable={
							!formikNewRoles.dirty ||
							!formikNewRoles.isValid ||
							!hasAtleastOnePermission()
						}>
						{isCreateRoleLoader && <Spinner isSmall className='me-2' />} Create
					</Button>
				)}
				<Button
					type='button'
					color='primary'
					className='ms-3'
					isLink
					onClick={() => {
						setIsOpen(false);
						formikInvite.resetForm();
						formikNewRoles.resetForm();
						setSelectedRole(roles[0]);
					}}>
					Cancel
				</Button>
			</div>
		</OffCanvas>
	);
};

export default InviteDrawer;
