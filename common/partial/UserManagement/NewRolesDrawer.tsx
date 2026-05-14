import React, { FC, useCallback, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import PropTypes from 'prop-types';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import Button from '@components/bootstrap/Button';
import EmailTag from '@components/post-onboard/EmailTag';
import Icon from '@components/icon/Icon';
import { createRoleAPI } from '@lib/api/roles';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import RoleForm from './RoleForm';
import { TNewRoleFormValues } from './type';
import PermissionsTable from '../PermissionsTable';
import { ROLE_CREAION_CONFIG } from '../PermissionsTable/helper';
import { PermissionUpdateNote } from './UserRoles/AlertMessagets';

interface ICreateNewRole {
	isOpen: boolean;
	setIsOpen(val: boolean): void;
	onSuccess?: () => Promise<void>;
	formData?: { role: string; description: string; permissions: unknown };
	isViewOnly?: boolean;
}

type TRoleDetails = {
	role: string;
	description: string;
	permissions: { [key: string]: Record<string, unknown> };
};

const CreateNewRole: FC<ICreateNewRole> = ({
	isOpen,
	setIsOpen,
	onSuccess,
	formData,
	isViewOnly = false,
}) => {
	const [steps, setSteps] = useState(1);
	const [emailList, setEmailList] = useState<{ label: string; value: string }[]>([]);
	const [roleDetails, setRoleDetails] = useState<TRoleDetails | null>(null);
	const [permissions, setPermissions] = useState<any>(ROLE_CREAION_CONFIG);
	const [isCreating, setIsCreating] = useState(false);

	const onClose = () => {
		setSteps(1);
		setEmailList([]);
		setRoleDetails(null);
		setPermissions({ ...ROLE_CREAION_CONFIG });
		// eslint-disable-next-line @typescript-eslint/no-use-before-define
		formikNewRoles.resetForm();
		setIsOpen(false);
	};

	const validationSchema = Yup.object({
		name: Yup.string()
			.required('Role name is required')
			.min(3, 'Minimum 3 characters are required for the role name')
			.max(50, 'Maximum 50 characters are allowed for the role name')
			.test('not-only-spaces', 'Invalid role name', (value: string) => value?.trim() !== ''),
		description: Yup.string()
			.required('Role description is required')
			.max(160, 'Maximum 160 characters are allowed for the description')
			.test(
				'not-only-spaces',
				'Invalid description name',
				(value: string) => value?.trim() !== '',
			),
	});

	const formikNewRoles = useFormik<TNewRoleFormValues>({
		initialValues: {
			name: formData?.role || '',
			description: formData?.description || '',
		},
		validationSchema,
		validateOnChange: true,
		validateOnBlur: true,
		enableReinitialize: true,
		onSubmit: (values) => {
			setRoleDetails({
				role: values.name,
				description: values.description,
				permissions,
			});
			setSteps(2);
		},
	});

	const handleCreateRole = useCallback(() => {
		if (!roleDetails) return;

		setIsCreating(true);
		createRoleAPI({ ...roleDetails, emails: emailList.map((item) => item.value) })
			.then(async ({ code }) => {
				if (code === 200) {
					if (onSuccess) await onSuccess();
					showNotification(
						'Role Created and Invitation Sent',
						'New role has been successfully created and invitation emails have been sent to assigned users.',
					);
					onClose();
				}
			})
			.catch((error) => {
				const errorMessage = error?.response?.data?.message;
				showNotification(
					'Error',
					errorMessage || 'Something went wrong. Please try again later.',
				);
			})
			.finally(() => setIsCreating(false));
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [roleDetails, emailList, onSuccess]);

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
			titleId='upcomingEdit'
			isBodyScroll
			placement='end'>
			<OffCanvasHeader setOpen={onClose}>
				{steps === 1 && (
					<OffCanvasTitle id='inviteDrawerTitle' className='fw-semibold text-gray-900'>
						{isViewOnly ? 'Role Details' : 'Create New Role'}
					</OffCanvasTitle>
				)}
				{steps === 2 && (
					<OffCanvasTitle id='inviteDrawerTitle' className='fw-semibold text-gray-900'>
						<Icon
							icon='KeyboardBackspace'
							size='2x'
							className='me-2'
							onClick={() => setSteps(1)}
						/>
						Assign Role
					</OffCanvasTitle>
				)}
			</OffCanvasHeader>
			<OffCanvasBody className='pt-0'>
				{steps === 1 && (
					<div className='pt-3'>
						<RoleForm formik={formikNewRoles} isViewOnly={isViewOnly} />
						<label htmlFor='email' className='form-label text-gray-600'>
							Set Permissions
						</label>

						<PermissionUpdateNote />
						<PermissionsTable
							data={isViewOnly ? formData?.permissions : permissions}
							getPemissions={setPermissions}
							isViewOnly={isViewOnly}
						/>
					</div>
				)}
				{steps === 2 && (
					<div className='col-12 mb-4'>
						<div className='d-flex justify-content-between align-items-center mb-2'>
							<label htmlFor='email' className='form-label text-gray-600 m-0'>
								Assign to
							</label>
						</div>
						<EmailTag
							onChipAdd={setEmailList}
							chips={emailList}
							required={() => false}
						/>
					</div>
				)}
			</OffCanvasBody>
			<div className={isViewOnly ? 'd-none' : 'p-3'}>
				{steps === 1 && !isViewOnly && (
					<Button
						onClick={formikNewRoles.handleSubmit}
						isDisable={
							!formikNewRoles.dirty ||
							!formikNewRoles.isValid ||
							!hasAtleastOnePermission()
						}
						type='submit'
						color='primary'>
						Next
					</Button>
				)}
				{steps === 2 && !isViewOnly && (
					<Button
						type='submit'
						color='primary'
						isDisable={isCreating || emailList.length === 0}
						onClick={handleCreateRole}>
						{isCreating && <Spinner inButton isSmall />}
						Create
					</Button>
				)}
				<Button
					type='button'
					color='primary'
					className='ms-3'
					isLink
					onClick={() => {
						setIsOpen(false);
						setSteps(1);
					}}>
					Cancel
				</Button>
			</div>
		</OffCanvas>
	);
};
CreateNewRole.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
};
export default CreateNewRole;
