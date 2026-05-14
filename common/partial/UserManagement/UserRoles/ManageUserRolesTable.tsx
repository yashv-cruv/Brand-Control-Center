import React, { useEffect, useState } from 'react';
import classNames from 'classnames';
import { useBrandRouter, generatePath } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import Icon from '@components/icon/Icon';
import PaginationButtons from '@components/PaginationButtons';
import SvgCustomSort from '@components/icon/svg-icons/CustomSort';
import { hasPermission } from '@common/function/permissionUtils';
import { useManageUserRolesTableStyles, userRolesColumns } from './helper';
import useSortableData from '../../../../hooks/useSortableData';
import ActionModal from '../ActionModal';
import { IActionButton, IManageUserRolesTable, TRole } from './types';
import CreateNewRole from '../NewRolesDrawer';
import { dashboardPagesMenu } from '../../../../menu';

type TModalState = {
	isOpen: boolean;
	action: 'role_deletion' | 'confirm_role_deletion' | null;
	itemToDelete?: { id: string; noOfUsers: number };
};

type TRoleDetails = {
	role: TRole['role'];
	description: TRole['description'];
	permissions: TRole['permissions'];
};

const ActionButton = ({ id, isDefault, onDelete, onViewDetails }: IActionButton) => {
	const classes = useManageUserRolesTableStyles();
	return (
		<Dropdown className={classes.dropdown}>
			<DropdownToggle hasIcon={false}>
				<Button icon='MoreHoriz' color='dark' isLight rounded={1} />
			</DropdownToggle>
			<DropdownMenu isAlignmentEnd>
				{isDefault ? (
					<DropdownItem>
						<Button isLight rounded={1} onClick={onViewDetails}>
							<Icon icon='RemoveRedEye' size='lg' />
							View Details
						</Button>
					</DropdownItem>
				) : (
					<>
						<DropdownItem>
							<Button
								isLight
								rounded={1}
								isDisable={!hasPermission('manage_user_roles', 'edit')}
								tag='a'
								to={generatePath(
									`${dashboardPagesMenu.settings.subMenu.manageUserRoles.path}/${id}`,
								)}
								// to={`/${dashboardPagesMenu.settings.subMenu.manageUserRoles.path}/${id}`}
							>
								<Icon icon='Edit' size='lg' />
								Edit role
							</Button>
						</DropdownItem>
						<DropdownItem>
							<Button
								isLight
								rounded={1}
								isDisable={!hasPermission('manage_user_roles', 'edit')}
								tag='a'
								to={generatePath(
									`/${dashboardPagesMenu.settings.subMenu.managePermissions.path}/${id}`,
								)}
								// to={`/${dashboardPagesMenu.settings.subMenu.managePermissions.path}/${id}`}
							>
								<Icon icon='FilterList' size='lg' />
								Manage Permissions
							</Button>
						</DropdownItem>
						<DropdownItem>
							<Button
								isLight
								rounded={1}
								onClick={onDelete}
								isDisable={!hasPermission('manage_user_roles', 'delete')}>
								<Icon icon='Delete' size='lg' />
								Delete role
							</Button>
						</DropdownItem>
					</>
				)}
			</DropdownMenu>
		</Dropdown>
	);
};

const ManageUserRolesTable = ({
	data,
	noOfRoles,
	paginationConfig,
	updatePagination,
	onRoleDeleteSuccess,
}: IManageUserRolesTable) => {
	const router = useBrandRouter();
	const { sortConfig, requestSort } = useSortableData(data);

	const [modalState, setModalState] = useState<TModalState>({ isOpen: false, action: null });
	const [roleDetails, setRoleDetails] = useState<TRoleDetails | null>(null);

	const handleRoleDeletion = (id: string, noOfUsers: number) => {
		setModalState({
			isOpen: true,
			action: noOfUsers > 0 ? 'role_deletion' : 'confirm_role_deletion',
			itemToDelete: { id, noOfUsers },
		});
	};

	const handleRoleDetails = (
		role: TRole['role'],
		description: TRole['description'],
		permissions: TRole['permissions'],
	) => {
		setRoleDetails({ role, description, permissions });
	};

	useEffect(() => {
		if (sortConfig) {
			updatePagination((prev) => ({
				...prev,
				sortBy: sortConfig?.key,
				sortDir: sortConfig?.direction,
			}));
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [sortConfig]);

	return (
		<div>
			{/* Delete Role Modal */}
			<ActionModal
				isOpen={modalState.isOpen}
				setIsOpen={() => setModalState({ isOpen: false, action: null })}
				action={modalState.action}
				items={modalState?.itemToDelete}
				onSuccess={() => onRoleDeleteSuccess(modalState.itemToDelete?.id || '')}
			/>

			{/* Role Details Modal */}
			<CreateNewRole
				isOpen={!!roleDetails}
				setIsOpen={() => setRoleDetails(null)}
				formData={roleDetails || undefined}
				isViewOnly
			/>

			<div className='border border-radius-12'>
				<table className='table table-custom'>
					<thead>
						<tr>
							{userRolesColumns.map((column, index) => {
								return (
									<th
										key={index?.toString()}
										onClick={() => {
											if (column.isSort) requestSort(column.key);
										}}>
										{column.label}
										{column.isSort &&
											(sortConfig && sortConfig.key === column.key ? (
												<SvgCustomSort
													sortDir={sortConfig.direction ?? ''}
												/>
											) : (
												<SvgCustomSort />
											))}
									</th>
								);
							})}
						</tr>
					</thead>
					<tbody>
						{data.map(
							({ _id, role, description, no_of_users, is_default, permissions }) => {
								return (
									<tr
										className={classNames({
											'cursor-default': role === 'Owner',
										})}
										key={_id}
										onClick={() => {
											if (role !== 'Owner') {
												router.push(
													`${dashboardPagesMenu.settings.subMenu.managePermissions.path}/${_id}`,
												);
											}
										}}>
										<td>{role}</td>
										<td className='wb-break-word'>{description}</td>
										<td>{no_of_users ?? '0'}</td>
										<td
											aria-label='action'
											className='text-end'
											onClick={(e: React.MouseEvent) => e.stopPropagation()}>
											<ActionButton
												id={_id}
												isDefault={is_default}
												onDelete={() =>
													handleRoleDeletion(_id, no_of_users)
												}
												onViewDetails={() =>
													handleRoleDetails(
														role,
														description,
														permissions,
													)
												}
											/>
										</td>
									</tr>
								);
							},
						)}
					</tbody>
				</table>
			</div>

			<PaginationButtons
				className='px-0'
				data={noOfRoles}
				label='roles'
				setCurrentPage={(pageNo: number) =>
					updatePagination((prev) => ({ ...prev, pageNo }))
				}
				currentPage={paginationConfig?.pageNo}
				perPage={paginationConfig?.limit}
				setPerPage={(limit: number) => {
					updatePagination((prev) => ({ ...prev, limit, pageNo: 1 }));
				}}
			/>
		</div>
	);
};

export default ManageUserRolesTable;
