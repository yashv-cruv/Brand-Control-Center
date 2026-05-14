import React, { FC, useCallback, useState } from 'react';
import PropTypes from 'prop-types';
import Modal, {
	ModalBody,
	ModalFooter,
	ModalHeader,
	ModalTitle,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import {
	brandOwnershipTransferAPI,
	brandOwnershipTransferCancelAPI,
	brandOwnershipTransferResendAPI,
	changeBrandUserRoleAPI,
	deleteRoleAPI,
	removeBrandUserRoleAPI,
} from '@lib/api/roles';
import showNotification from '@components/extras/showNotification';
import Icon from '@components/icon/Icon';
import { useOptionsStore } from '@providers/store';
import { logout } from '@common/auth';
import { TActionType } from './type';
import { TRole } from './BrandUser/type';
import { errorMessages } from '../../../public/locales/errors';

interface IActionModalProps {
	roles?: TRole[];
	action: TActionType;
	isOpen: boolean;
	items?: { id?: string; roleId?: string; noOfUsers?: number };
	setIsOpen(val: boolean): void;
	onSuccess?: () => Promise<void> | void;
	setBrandUsers?: React.Dispatch<React.SetStateAction<any[]>>;
	onCancel?: () => void;
}

const ActionModal: FC<IActionModalProps> = ({
	roles,
	action,
	isOpen,
	items,
	setIsOpen,
	onSuccess,
	setBrandUsers,
	onCancel,
}) => {
	const [isLoading, setIsLoading] = useState(false);
	const brandName = useOptionsStore.getState().brand?.name;

	const getModalTitle = useCallback(() => {
		switch (action) {
			case 'transfer_ownership':
				return 'Transfer Ownership Confirmation';
			case 'resend_transfer_ownership':
				return 'Resend Transfer Ownership Confirmation';
			case 'cancel_ownership':
				return 'Cancel Ownership Transfer?';
			case 'remove':
				return 'Remove User?';
			case 'role_deletion':
				return 'Delete Role?';
			case 'confirm_role_deletion':
				return 'Delete Role?';
			case 'confirm_role_change':
				return 'Confirm Role Change?';
			case 'confirm_permission_change':
				return 'Confirm Permission Change';
			case 'leave':
				return (
					<>
						Leave <b className='fw-bold text-black'>{brandName}</b>
					</>
				);
			default:
				return '';
		}
	}, [action, brandName]);

	const getBodyContent = useCallback(() => {
		switch (action) {
			case 'transfer_ownership':
				return 'Are you sure you want to transfer ownership to this user? They will receive an email to accept the ownership. If they do not accept, you will remain the owner. This action cannot be undone once accepted.';
			case 'resend_transfer_ownership':
				return `The selected user will receive an email to accept ownership. They have 7 days to accept the request. If not accepted, you will remain the owner.Do you want to resend request?`;
			case 'cancel_ownership':
				return 'Are you sure you want to cancel this ownership transfer? The request will be withdrawn, and the current ownership will remain unchanged.';
			case 'remove':
				return `Are you sure you want to remove this user? They will lose access to all brand-related resources immediately.`;
			case 'role_deletion':
				return (
					<>
						<span className='fw-semibold'>
							This role has {items?.noOfUsers} participants*.
						</span>{' '}
						Please reassign all users before you can delete the role.
					</>
				);
			case 'confirm_role_deletion':
				return 'Are you sure you want to delete this role? This action cannot be undone.';
			case 'confirm_role_change':
				return `Are you sure you want to change this user's role? This update will take effect immediately.`;
			case 'confirm_permission_change':
				return 'Once you change the permission without saving the previous premissions in this request, it will be cleared and cannot be restored.';
			case 'leave':
				return (
					<>
						You will no longer be able to manage{' '}
						<b className='fw-bold text-black'>{brandName}</b> and will be logged out
					</>
				);
			default:
				return '';
		}
	}, [action, items, brandName]);

	const getActionButtonText = useCallback(() => {
		switch (action) {
			case 'transfer_ownership':
				return 'Transfer';
			case 'resend_transfer_ownership':
				return 'Resend';
			case 'cancel_ownership':
				return 'Confirm';
			case 'remove':
			case 'role_deletion':
			case 'confirm_role_deletion':
				return 'Remove';
			case 'confirm_role_change':
				return 'Change';
			case 'confirm_permission_change':
				return 'Save Changes';
			case 'leave':
				return 'Leave';
			default:
				return '';
		}
	}, [action]);

	const actionConfig: Record<
		string,
		{
			api: (payload: { user_id: string }) => Promise<any>;
			successMessage: string;
		}
	> = {
		transfer_ownership: {
			api: brandOwnershipTransferAPI,
			successMessage: 'Ownership Transfer Successfully',
		},
		resend_transfer_ownership: {
			api: brandOwnershipTransferResendAPI,
			successMessage: 'Resend Ownership Transfer Successfully',
		},
		cancel_ownership: {
			api: brandOwnershipTransferCancelAPI,
			successMessage: 'Cancel Ownership Successfully',
		},
		remove: {
			api: removeBrandUserRoleAPI,
			successMessage: 'User Removed Successfully',
		},
		leave: {
			api: removeBrandUserRoleAPI,
			successMessage: `${useOptionsStore().user?.email} removed as admin from ${brandName}`,
		},
	};

	const handleConfirm = (id: string) => {
		if (action === 'confirm_role_deletion') {
			setIsLoading(true);
			deleteRoleAPI({ role_ids: [id] })
				.then(({ code }) => {
					if (code === 200) {
						onSuccess?.();
						setIsOpen(false);
					}
				})
				.catch(() => {
					showNotification('Error', 'Something went wrong. Please try again later.');
				})
				.finally(() => setIsLoading(false));
			return;
		}

		if (action === 'confirm_role_change') {
			const userId = items?.id;
			const roleId = items?.roleId;

			if (!userId || !roleId) return;
			setIsLoading(true);
			changeBrandUserRoleAPI({ user_id: userId, new_role_id: roleId })
				.then((res) => {
					if (res.code !== 200) return;

					const selectedRole = roles?.find((role) => role._id === roleId);
					if (!selectedRole) return;

					setBrandUsers?.((prevUsers) =>
						prevUsers.map((user) =>
							user?.user_id === userId
								? {
										...user,
										role_key: selectedRole.role,
										role_id: selectedRole._id,
								  }
								: user,
						),
					);

					onSuccess?.();
					setIsOpen(false);
				})
				.catch((error) => {
					const errorCode = (error as any)?.response?.data?.code;
					showNotification(
						'Error',
						errorCode
							? errorMessages[errorCode]
							: 'Something went wrong. Please try again later.',
					);
				})
				.finally(() => setIsLoading(false));
		}

		if (!action || !(action in actionConfig)) {
			return;
		}

		setIsLoading(true);

		const { api, successMessage } = actionConfig[action];

		api({ user_id: id })
			.then(async ({ code }) => {
				if (code === 200) {
					onSuccess?.();
					setIsOpen(false);
					showNotification(
						<>
							<Icon icon='Check' color='success' size='lg' className='me-2' />
							{successMessage}
						</>,
						'',
					);
					if (action === 'leave') {
						await logout();
					}
				}
			})
			.catch((error: any) => {
				if (error.response.data.code === '5296') {
					showNotification('', error.response.data.message);
				} else if (error.response.data.code === '5297') {
					showNotification('', error.response.data.message);
				} else {
					showNotification('Error', 'Something went wrong. Please try again later.');
				}
			})
			.finally(() => setIsLoading(false));
	};

	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			isCentered
			titleId='delete-loop-modal'
			isAnimation={false}>
			<ModalHeader setIsOpen={setIsOpen} className='align-items-start px-4 pt-4'>
				<ModalTitle
					tag='h4'
					className='fw-semibold mt-2 text-black fs-18px'
					id='delete-loop-modal'>
					{getModalTitle()}
				</ModalTitle>
			</ModalHeader>
			<ModalBody className='px-4'>
				<h5 className='fs-6 fw-medium text-black'>{getBodyContent()}</h5>
			</ModalBody>
			<ModalFooter>
				<Button
					isLink
					color='primary'
					onClick={() => {
						if (onCancel) {
							onCancel();
						} else {
							setIsOpen(false);
						}
					}}
					isDisable={isLoading}>
					Cancel
				</Button>
				<Button
					color={action === 'leave' ? 'danger' : 'info'}
					onClick={() => {
						handleConfirm(items?.id || '');
					}}
					isDisable={isLoading || action === 'role_deletion'}>
					{isLoading && <Spinner color='light' isSmall inButton />}
					{getActionButtonText()}
				</Button>
			</ModalFooter>
		</Modal>
	);
};

ActionModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	setIsOpen: PropTypes.func.isRequired,
	items: PropTypes.shape({
		id: PropTypes.string.isRequired,
		roleId: PropTypes.string.isRequired,
		noOfUsers: PropTypes.number.isRequired,
	}).isRequired,
};

export default ActionModal;
