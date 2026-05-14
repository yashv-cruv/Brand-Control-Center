import React, { FC, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useClipboard } from 'use-clipboard-copy';
import classNames from 'classnames';
import dayjs from 'dayjs';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import Button from '@components/bootstrap/Button';
import showNotification from '@components/extras/showNotification';
import Icon from '@components/icon/Icon';
import SvgCustomSort from '@components/icon/svg-icons/CustomSort';
import { hasPermission } from '@common/function/permissionUtils';
import { useOptionsStore } from '@providers/store';
import { userInviteResendAPI } from '@lib/api/roles';
import useSortableData from '../../../../hooks/useSortableData';
import TableRoleDropdown from './RoleDropdown';
import { TBrandUser, TRole, TPaginationConfig } from './type';
import { getBrandUsersColumn } from './helper';

interface IBrandUserTableProps {
	data: TBrandUser[];
	onSetItem: (item: any, kind: string) => void;
	paginationConfig: TPaginationConfig;
	setPaginationConfig: (arg: TPaginationConfig) => void;
	roles?: TRole[];
	kind?: string;
	onChangeRole?: (userId: string, newRoleId: string) => void;
	isOwnership?: boolean;
}

const BrandUserTable: FC<IBrandUserTableProps> = ({
	data,
	roles = [],
	onSetItem,
	paginationConfig,
	setPaginationConfig,
	kind,
	onChangeRole,
	isOwnership,
}) => {
	const clipboard = useClipboard();
	const { user, role } = useOptionsStore();

	const { requestSort, sortConfig } = useSortableData(data);
	const [processingIndex, setProcessingIndex] = useState(new Set<string>());

	const handleRoleChange = async (index: string, userId: string, newRoleId: string) => {
		if (!onChangeRole) return;
		setProcessingIndex((prev) => new Set(prev).add(index));
		try {
			await onChangeRole(userId, newRoleId);
		} finally {
			setProcessingIndex((prev) => {
				const newSet = new Set(prev);
				newSet.delete(index);
				return newSet;
			});
		}
	};

	const resendInvite = (userId: string) => {
		userInviteResendAPI({ user_id: userId })
			.then(({ code }) => {
				if (code === 200) {
					showNotification('Success', 'Invite resent successfully!');
				} else {
					showNotification('Error', 'Failed to resend invite!');
				}
			})
			.catch(() => showNotification('Error', 'Failed to resend invite!'));
	};

	useEffect(() => {
		if (sortConfig) {
			setPaginationConfig({
				...paginationConfig,
				sortBy: sortConfig?.key,
				sortDir: sortConfig?.direction,
			});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [sortConfig]);

	return (
		<div className='border border-radius-12'>
			<table className='table table-custom'>
				<thead>
					<tr>
						{getBrandUsersColumn(kind).map((column: any) => (
							<th
								key={column.key}
								onClick={() => {
									if (column.isSort) {
										requestSort(column.key);
									}
								}}
								style={{ ...column.style, minWidth: '8px' }}
								aria-label={column.action ? 'action-col' : `${column.key}-col`}
								className={classNames('bg-gray-200 py-3 px-3 text-gray-800', {
									'cursor-pointer': column.isSort,
								})}
								scope='col'>
								{column.label}

								{column.isSort && (
									// eslint-disable-next-line react/jsx-no-useless-fragment
									<>
										{sortConfig && sortConfig.key === column.key ? (
											<SvgCustomSort sortDir={sortConfig.direction ?? ''} />
										) : (
											<SvgCustomSort />
										)}
									</>
								)}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{data.map((item, index) => {
						return (
							<tr key={index?.toString()}>
								<td>
									<p className='text-gray-900 mb-0'>
										{item.email}{' '}
										<span className='text-gray-600'>
											{item.status === 2 ? '(Pending)' : ''}
											{item.email === user?.email ? '(You)' : ''}
										</span>
									</p>
								</td>
								{kind !== 'edit' && (
									<td aria-label='dropdown' className='text-gray-900'>
										{item.status === 2 || user?.email === item.email ? (
											<span className='fw-medium'>{item.role_key}</span>
										) : (
											<TableRoleDropdown
												roles={roles}
												selectedRole={{
													role: item?.role_key,
													role_id: item?.role_id,
												}}
												onSelect={(roleId: string) =>
													handleRoleChange(
														index?.toString(),
														item.user_id,
														roleId,
													)
												}
												isProcessing={processingIndex.has(
													index?.toString(),
												)}
											/>
										)}
									</td>
								)}
								<td>
									<span className='text-gray-900'>{item?.contact ?? '-'}</span>
								</td>
								<td>
									<span className='text-gray-600'>
										{item?.joined_at
											? dayjs(item?.joined_at).format('MMMM D, YYYY')
											: '-'}
									</span>
								</td>
								<td
									className='text-end'
									aria-label='action-col'
									onClick={(e) => e.stopPropagation()}>
									<Dropdown>
										<DropdownToggle hasIcon={false}>
											<Button
												icon='MoreHoriz'
												color='dark'
												isLight
												rounded={1}
											/>
										</DropdownToggle>
										<DropdownMenu isAlignmentEnd>
											{kind !== 'edit' && (
												<>
													{!isOwnership &&
														item.status !== 2 &&
														item.role_key !== 'Owner' &&
														role === 'Owner' && (
															<DropdownItem>
																<Button
																	isLight
																	isDisable={
																		isOwnership &&
																		!hasPermission(
																			'manage_brand_users',
																			'edit',
																		)
																	}
																	onClick={() =>
																		onSetItem(
																			item,
																			'transfer_ownership',
																		)
																	}>
																	<Icon
																		icon='CustomTransfer'
																		size='lg'
																	/>
																	Transfer ownership
																</Button>
															</DropdownItem>
														)}
													{isOwnership &&
														item.status !== 2 &&
														item.role_key !== 'Owner' &&
														item.is_ownership_transfer_initiated &&
														role === 'Owner' && (
															<>
																<DropdownItem>
																	<Button
																		isDisable={
																			!hasPermission(
																				'manage_brand_users',
																				'edit',
																			)
																		}
																		isLight
																		onClick={() =>
																			onSetItem(
																				item,
																				'resend_transfer_ownership',
																			)
																		}>
																		<Icon
																			icon='CustomTransfer'
																			size='lg'
																		/>
																		Resend Transfer ownership
																	</Button>
																</DropdownItem>
																<DropdownItem>
																	<Button
																		isDisable={
																			!hasPermission(
																				'manage_brand_users',
																				'edit',
																			)
																		}
																		isLight
																		onClick={() =>
																			onSetItem(
																				item,
																				'cancel_ownership',
																			)
																		}>
																		<Icon
																			icon='Block'
																			size='lg'
																		/>
																		Cancel Ownership Transfer
																	</Button>
																</DropdownItem>
															</>
														)}

													<DropdownItem>
														<Button
															isLight
															onClick={() => {
																clipboard.copy(item.email);
																showNotification(
																	'Email Copied!',
																	item.email,
																);
															}}>
															<Icon icon='ContentCopy' size='lg' />
															Copy Email
														</Button>
													</DropdownItem>
												</>
											)}
											{kind === 'edit' && role === 'Owner' && (
												<DropdownItem>
													<Button
														isLight
														isDisable={
															item.status === 2 &&
															!hasPermission(
																'manage_brand_users',
																'edit',
															)
														}
														onClick={() =>
															onSetItem(item, 'change_role')
														}>
														<Icon icon='CustomExchange' size='lg' />
														Change role
													</Button>
												</DropdownItem>
											)}
											{item.role_key !== 'Owner' &&
												user?.email !== item.email && (
													<DropdownItem>
														<Button
															isLight
															isDisable={
																!hasPermission(
																	'manage_brand_users',
																	'delete',
																)
															}
															onClick={() =>
																onSetItem(item, 'remove')
															}>
															<Icon icon='Delete' size='lg' />
															Remove user
														</Button>
													</DropdownItem>
												)}
											{item.status === 1 &&
												user?.email === item.email &&
												item.role_key !== 'Owner' && (
													<DropdownItem>
														<Button
															isLight
															onClick={() => {
																onSetItem(item, 'leave');
															}}>
															<Icon icon='DoDisturbOn' size='lg' />
															Leave brand
														</Button>
													</DropdownItem>
												)}
											{item.status === 2 && (
												<DropdownItem>
													<Button
														isLight
														isDisable={
															!hasPermission(
																'manage_brand_users',
																['create', 'edit'],
																true,
															)
														}
														onClick={() => resendInvite(item.user_id)}>
														<Icon icon='Refresh' size='lg' />
														Resend Invite
													</Button>
												</DropdownItem>
											)}
										</DropdownMenu>
									</Dropdown>
								</td>
							</tr>
						);
					})}
				</tbody>
			</table>
		</div>
	);
};

BrandUserTable.propTypes = {
	// @ts-ignore
	data: PropTypes.arrayOf(
		PropTypes.shape({
			_id: PropTypes.string.isRequired,
			email: PropTypes.string.isRequired,
			role: PropTypes.number.isRequired,
			status: PropTypes.number,
		}),
	).isRequired,
	onSetItem: PropTypes.func.isRequired,
	// @ts-ignore
	paginationConfig: PropTypes.shape({
		page: PropTypes.number.isRequired,
		pageSize: PropTypes.number.isRequired,
		sort_by: PropTypes.string,
		sort_dir: PropTypes.string,
	}).isRequired,
	setPaginationConfig: PropTypes.func.isRequired,
};

export default BrandUserTable;
