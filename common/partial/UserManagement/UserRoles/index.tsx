import React, { FC, useEffect, useState } from 'react';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import Card, { CardBody, CardHeader, CardLabel, CardTitle } from '@components/bootstrap/Card';
import { getRolesAPI } from '@lib/api/roles';
import { hasPermission } from '@common/function/permissionUtils';
import CreateNewRole from '../NewRolesDrawer';
import ManageUserRolesTable from './ManageUserRolesTable';
import { TPaginationConfig } from './types';

export const UserRoles: FC = () => {
	const [isOpen, setIsOpen] = useState<boolean>(false);
	const [roles, setRoles] = useState([]);
	const [noOfRoles, setNoOfRoles] = useState(0);
	const [isFetching, setIsFetching] = useState(true);
	const [paginationConfig, setPaginationConfig] = useState<TPaginationConfig>({
		pageNo: 1,
		limit: 10,
		sortBy: null,
		sortDir: null,
	});

	const getRoles = async (config: TPaginationConfig) => {
		setIsFetching(true);
		await getRolesAPI({
			page_no: config.pageNo,
			limit: config.limit,
			sort_by: config.sortBy,
			sort_dir: config.sortDir,
		})
			.then(({ code, data }) => {
				if (code === 200) {
					setRoles(data.roles);
					setNoOfRoles(data.pagination.total);
				}
			})
			.catch(() => setRoles([]))
			.finally(() => setIsFetching(false));
	};

	useEffect(() => {
		getRoles(paginationConfig);

		return () => {
			setRoles([]);
		};
	}, [paginationConfig]);

	return (
		<>
			<CreateNewRole
				isOpen={isOpen}
				setIsOpen={setIsOpen}
				onSuccess={async () => {
					await getRoles({ pageNo: 1, limit: 10, sortBy: null, sortDir: null });
				}}
			/>
			<Card stretch className='mb-0 rounded-4'>
				<CardHeader>
					<CardLabel>
						<CardTitle tag='h4' className='h5'>
							Manage User Roles
						</CardTitle>
					</CardLabel>
					<Button
						icon='Add'
						color='primary'
						isLight
						onClick={() => setIsOpen(true)}
						isDisable={!hasPermission('manage_user_roles', 'create')}>
						New Role
					</Button>
				</CardHeader>
				<CardBody isScrollable className='pt-0'>
					{isFetching ? (
						<div className='w-100 h-100 text-center align-content-center'>
							<Spinner color='primary' />
						</div>
					) : (
						<ManageUserRolesTable
							data={roles}
							noOfRoles={noOfRoles}
							paginationConfig={paginationConfig}
							updatePagination={setPaginationConfig}
							onRoleDeleteSuccess={(arg) =>
								setRoles(roles?.filter((role: { _id: string }) => role._id !== arg))
							}
						/>
					)}
				</CardBody>
			</Card>
		</>
	);
};
