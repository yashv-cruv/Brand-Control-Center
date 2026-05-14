import React, { FC, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { debounce } from 'lodash';
import Button from '@components/bootstrap/Button';
import Card, { CardBody, CardHeader, CardLabel, CardTitle } from '@components/bootstrap/Card';
import PaginationButtons from '@components/PaginationButtons';
import SearchInput from '@components/forms/SearchInput';
import Spinner from '@components/bootstrap/Spinner';
import NoResultsState from '@common/partial/CommonNoResult';
import { getBrandUsersAPI, getRolesAPI } from '@lib/api/roles';
import { hasPermission } from '@common/function/permissionUtils';
import InviteDrawer from '../InviteDrawer';
import ActionModal from '../ActionModal';
import { TActionType } from '../type';
import BrandUserTable from './BrandUserTable';
import { TBrandUser, TPaginationConfig, TRole } from './type';

type TActionModalState = {
	id: string;
	roleId?: string;
	action: TActionType;
} | null;

export const BrandUser: FC = () => {
	const { query } = useRouter();
	const { inviteUser } = query;
	const [isActionModalOpen, setIsActionModalOpen] = useState<TActionModalState>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [searchInputVal, setSearchInputVal] = useState('');
	const [brandUsers, setBrandUsers] = useState<TBrandUser[] | []>([]);
	const [noOfUsers, setNoOfUsers] = useState(0);
	const [roles, setRoles] = useState<TRole[] | []>([]);
	const [isInviteUsersDrawerOpen, setIsInviteUsersDrawerOpen] = useState(false);
	const [paginationConfig, setPaginationConfig] = useState<TPaginationConfig>({
		pageNo: 1,
		limit: 10,
		sortBy: null,
		sortDir: null,
		query: null,
	});
	const [isOwnership, setIsOwnership] = useState(false);

	useEffect(() => {
		if (inviteUser === 'true') {
			setIsInviteUsersDrawerOpen(true);
		} else {
			setIsInviteUsersDrawerOpen(false);
		}
	}, [inviteUser]);

	const getRoles = () => {
		getRolesAPI({ page_no: 1, limit: 100 })
			.then(({ code, data }) => {
				if (code === 200) {
					const filteredRoles = data.roles.map(({ permissions, ...rest }: any) => rest);
					setRoles(filteredRoles || []);
				}
			})
			.catch(() => setRoles([]));
	};

	const getBrandUsers = (config: TPaginationConfig) => {
		getBrandUsersAPI({
			page_no: config.pageNo,
			limit: config.limit,
			query_string: config.query,
			sort_by: config.sortBy,
			sort_dir: config.sortDir,
		})
			.then(({ code, data }) => {
				if (code === 200) {
					setBrandUsers(data.users);
					setNoOfUsers(data.pagination.total);
					setIsOwnership(data.is_ownership_transfer_initiated);
				}
			})
			.catch(() => {
				setBrandUsers([]);
				setNoOfUsers(0);
			})
			.finally(() => setIsLoading(false));
	};

	const debouncedUpdatePagination = useRef(
		debounce((value: string) => {
			setPaginationConfig((prevConfig) => ({
				...prevConfig,
				query: value,
				pageNo: 1,
			}));
		}, 400),
	).current;

	const handleSearch = (val: string) => {
		setSearchInputVal(val);
		setIsLoading(true);
		debouncedUpdatePagination(val);
	};

	useEffect(() => {
		getRoles();

		return () => {
			setBrandUsers([]);
			setRoles([]);
		};
	}, []);

	useEffect(() => {
		getBrandUsers(paginationConfig);
	}, [paginationConfig]);

	return (
		<>
			{/* Remove Brand User & Transfer Owner Modal */}
			<ActionModal
				roles={roles}
				action={isActionModalOpen?.action || null}
				isOpen={!!isActionModalOpen}
				setIsOpen={() => setIsActionModalOpen(null)}
				items={{ id: isActionModalOpen?.id, roleId: isActionModalOpen?.roleId }}
				setBrandUsers={setBrandUsers}
				onSuccess={() => {
					getBrandUsers(paginationConfig);
				}}
			/>

			{/* Invite Brand Users Drawer */}
			<InviteDrawer
				isOpen={isInviteUsersDrawerOpen}
				setIsOpen={setIsInviteUsersDrawerOpen}
				onResponse={() => {
					getBrandUsers(paginationConfig);
				}}
			/>

			<Card stretch className='mb-0 rounded-4'>
				<CardHeader>
					<CardLabel>
						<CardTitle tag='h4' className='h5'>
							Manage Brand Users {noOfUsers !== 0 && `(${noOfUsers})`}
						</CardTitle>
					</CardLabel>
					<div className='d-flex gap-3'>
						<SearchInput
							id='search-input'
							onChange={handleSearch}
							value={searchInputVal}
							placeholder='Search'
						/>
						<Button
							className='w-50 white-space-nowrap'
							icon='Add'
							color='primary'
							isLight
							isDisable={!hasPermission('manage_brand_users', 'create')}
							onClick={() => setIsInviteUsersDrawerOpen(true)}>
							Invite Users
						</Button>
					</div>
				</CardHeader>
				<CardBody className='pt-0' isScrollable>
					{isLoading && (
						<div className='h-100 d-flex justify-content-center align-items-center'>
							<Spinner color='primary' />
						</div>
					)}
					{!isLoading && searchInputVal === '' && brandUsers?.length === 0 && (
						<div className='d-flex flex-column align-items-center justify-content-center bg-l25-light rounded-1 h-100 gap-2 mt-4'>
							<div className='text-center'>
								<span className='mb-0 fw-medium'>No manage brand users found.</span>
								<br />
								<small className='text-muted'>
									All manage brand users will be displayed here.
								</small>
							</div>
							<Button
								className='border-radius-12'
								color='primary'
								isLight
								icon='Add'
								onClick={() => setIsInviteUsersDrawerOpen(true)}
								isDisable={!hasPermission('manage_brand_users', 'create')}>
								Invite Users
							</Button>
						</div>
					)}
					{/* No results found */}
					<NoResultsState
						isShown={!isLoading && searchInputVal !== '' && brandUsers?.length === 0}
					/>

					{!isLoading && brandUsers && brandUsers?.length > 0 && (
						<BrandUserTable
							data={brandUsers}
							roles={roles}
							onSetItem={(item: any, kind: any) => {
								setIsActionModalOpen({ id: item.user_id, action: kind });
							}}
							paginationConfig={paginationConfig}
							setPaginationConfig={setPaginationConfig}
							onChangeRole={(userId: string, newRoleId: string) => {
								setIsActionModalOpen({
									id: userId,
									roleId: newRoleId,
									action: 'confirm_role_change',
								});
							}}
							isOwnership={isOwnership}
						/>
					)}
				</CardBody>
				{noOfUsers > 0 && (
					<PaginationButtons
						data={noOfUsers}
						label='users'
						setCurrentPage={(pageNo: number) =>
							setPaginationConfig((prev) => ({ ...prev, pageNo }))
						}
						currentPage={paginationConfig.pageNo}
						perPage={paginationConfig.limit}
						setPerPage={(limit: number) =>
							setPaginationConfig((prev) => ({ ...prev, limit, pageNo: 1 }))
						}
					/>
				)}
			</Card>
		</>
	);
};
