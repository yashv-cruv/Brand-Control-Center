import React, { useCallback, useState } from 'react';
import classNames from 'classnames';
import dayjs from 'dayjs';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import Avatar from '@components/Avatar';
import Spinner from '@components/bootstrap/Spinner';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import { useOptionsStore } from '@providers/store';
import { hasPermission } from '@common/function/permissionUtils';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { TUserPaginationConfig, TUserReqQueued } from '../type';
import { RenderBadge, RequestDisplayCell } from './TableCells';
import useSortableData from '../../../../hooks/useSortableData';

type Column = {
	key: string;
	label: string;
	isSort: boolean;
	style: React.CSSProperties;
	checkbox?: boolean;
};

type TableProps = {
	data: TUserReqQueued[];
	columns: Column[];
	processUserRequestAction: (row: any[], isApproved?: boolean) => void;
	selectedRows: any[];
	onRowSelect: (rows: any) => void;
	noOfData: number;
	requestType: number;
	setPaginationConfig: (updater: (prev: TUserPaginationConfig) => TUserPaginationConfig) => void;
};

type TApproveRejectButtons = {
	onApprove: () => void;
	onReject: () => void;
	loadingApprove: boolean;
};

const ApproveRejectButtons = ({ onApprove, onReject, loadingApprove }: TApproveRejectButtons) => {
	return (
		<>
			<Button
				color='dark'
				isLight
				className='padding-left-8 padding-right-8 '
				onClick={onApprove}
				isDisable={
					!hasPermission('user_requests', ['create', 'edit'], true) || loadingApprove
				}>
				{loadingApprove ? <Spinner inButton isSmall /> : <Icon icon='Check' size='lg' />}
			</Button>
			<Button
				color='dark'
				isLight
				className='padding-left-8 padding-right-8'
				isDisable={!hasPermission('user_requests', 'delete')}
				onClick={onReject}>
				<Icon icon='Delete' size='lg' />
			</Button>
		</>
	);
};

const UserRequestsQueuedTable: React.FC<TableProps> = ({
	data,
	columns,
	processUserRequestAction,
	selectedRows,
	onRowSelect,
	noOfData,
	requestType,
	setPaginationConfig,
}) => {
	const { items, requestSort, sortConfig } = useSortableData(data);

	const [reqToDelete, setReqToDelete] = useState<{ isOpen: boolean; data: string | null }>({
		isOpen: false,
		data: null,
	});
	const [loadingState, setLoadingState] = useState<Record<number, 'approve' | 'reject' | null>>(
		{},
	);
	const brandName = useOptionsStore()?.brand?.name ?? '';
	const isCreator = requestType === 1;
	const [isLoading, setIsLoading] = useState(false);

	const selectedRowsCount = selectedRows.length;
	const allSelected = data.length > 0 && selectedRowsCount === data.length;
	const isIndeterminate = selectedRowsCount > 0 && selectedRowsCount < data.length;

	const toggleSelectAll = () => {
		if (allSelected) {
			onRowSelect([]);
		} else {
			onRowSelect([...data]);
		}
	};

	const RenderTableRows = useCallback(
		({ rows }: any) => {
			if (noOfData === 0 || rows?.length === 0) {
				return (
					<tr>
						<td colSpan={5} className='p-3 text-center'>
							No data found
						</td>
					</tr>
				);
			}

			const getNestedValue = (obj: any, key: string) => {
				return key.split('.').reduce((acc, part) => acc?.[part], obj);
			};

			const toggleRowSelection = (item: any) => {
				const keyMapping: Record<number, string> = {
					1: 'id', // For Creator
					2: 'community.uuid', // For Community
					3: 'group.uuid', // For Group
				};
				const key = keyMapping[requestType];

				if (key) {
					const itemKeyValue = getNestedValue(item, key);
					const itemUserDetailsUuid = item?.user_details?.uuid;
					const isMatched = selectedRows.some(
						(row) =>
							getNestedValue(row, key) === itemKeyValue &&
							row?.user_details?.uuid === itemUserDetailsUuid,
					);

					if (isMatched) {
						// Remove the item from the selectedRows
						onRowSelect(
							selectedRows.filter(
								(row) =>
									getNestedValue(row, key) !== itemKeyValue ||
									row?.user_details?.uuid !== itemUserDetailsUuid,
							),
						);
					} else {
						// Add the item to the selectedRows
						onRowSelect((prev: any[]) => [...prev, item]);
					}
				}
			};

			const handleApprove = async (item: any, index: number) => {
				setLoadingState((prev) => ({ ...prev, [index]: 'approve' }));
				await processUserRequestAction([item], true);
				setLoadingState((prev) => ({ ...prev, [index]: null }));
			};

			const handleReject = (item: any) => {
				setReqToDelete({ isOpen: true, data: item });
			};

			return rows.map((request: any, index: number) => {
				const {
					brand,
					user_details: userDetails,
					created_at: createdAt,
					community,
					group,
					type,
				} = request;

				let isSelected = false;
				if (requestType === 1) {
					isSelected = selectedRows.some((item) => item?.id === request?.id);
				}
				if (requestType === 2) {
					isSelected = selectedRows.some(
						(item) =>
							item?.community?.uuid === request?.community?.uuid &&
							item?.user_details?.uuid === request?.user_details?.uuid,
					);
				}
				if (requestType === 3) {
					isSelected = selectedRows.some(
						(item) =>
							item?.group?.uuid === request?.group?.uuid &&
							item?.user_details?.uuid === request?.user_details?.uuid,
					);
				}

				const avatarSrc = validateAvatar(
					userDetails?.is_avatar,
					userDetails?.profile_image,
				);
				const requestedBy = userDetails?.email || `@${userDetails?.nickname}`;

				return (
					<tr key={index?.toString()} className='cursor-default'>
						<td aria-label='Select Row'>
							<input
								type='checkbox'
								className='w-16px h-16px'
								checked={isSelected}
								id={index.toString()}
								disabled={
									!hasPermission(
										'user_requests',
										['create', 'edit', 'delete'],
										true,
									)
								}
								onChange={() => toggleRowSelection(request)}
							/>
						</td>
						<td>
							<span className='text-gray-900 text-nowrap'>
								{createdAt ? dayjs(createdAt).format('MMM DD, YYYY, hh:mm A') : '-'}
							</span>
						</td>
						<td aria-label='Request Message'>
							<div className='inline-block text-gray-700'>
								<div className='d-flex align-items-center justify-content-start gap-2'>
									<Avatar src={avatarSrc} color='light' size={40} border={1} />
									<p className='m-0 p-0'>
										<RequestDisplayCell
											requestType={type}
											requestedBy={requestedBy}
											brand={{
												name: brandName,
												share_url: request?.share_url,
											}}
											community={{
												name: community?.name,
												share_url: community?.share_url || '',
											}}
											group={{
												name: group?.name,
												share_url: group?.share_url || '',
											}}
										/>
									</p>
								</div>
							</div>
						</td>

						{!isCreator && (
							<td>
								<div className='inline-block text-gray-700'>
									<div className='d-flex align-items-center justify-content-start gap-2'>
										<Avatar
											src={brand?.logo}
											color='light'
											size={40}
											border={1}
										/>
										<p className='m-0 p-0'>
											<p className='m-0 p-0'>{brand?.name}</p>
											<small className='text-gray-600'>
												{brand?.nickname}
											</small>
										</p>
									</div>
								</div>
							</td>
						)}

						<td aria-label='Request Type'>
							<RenderBadge type={type} />
						</td>
						{/* eslint-disable-next-line jsx-a11y/control-has-associated-label */}
						<td onClick={(e) => e.stopPropagation()}>
							<div className='d-flex gap-3'>
								<ApproveRejectButtons
									onApprove={() => handleApprove(request, index)}
									onReject={() => handleReject(request)}
									loadingApprove={loadingState[index] === 'approve'}
								/>
							</div>
						</td>
					</tr>
				);
			});
		},
		[
			brandName,
			isCreator,
			loadingState,
			noOfData,
			onRowSelect,
			processUserRequestAction,
			requestType,
			selectedRows,
		],
	);

	const onSort = useCallback(
		(key: string) => {
			setPaginationConfig((prev) => ({
				...prev,
				sort_by: key,
				sort_dir: sortConfig?.direction,
			}));
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[sortConfig?.direction],
	);

	return (
		<>
			<GenericModal
				isOpen={reqToDelete.isOpen}
				config={modalConfigs.deleteUserRequest}
				isLoading={isLoading}
				onClose={() => setReqToDelete({ isOpen: false, data: null })}
				onProceed={async () => {
					setIsLoading(true);
					const res: any = await processUserRequestAction([reqToDelete.data ?? '']);
					setIsLoading(false);
					if (res === 'success') setReqToDelete({ isOpen: false, data: null });
				}}
			/>

			<div className='border border-radius-12'>
				<table className='table table-custom'>
					<thead>
						<tr>
							{columns.map((column) => (
								<th
									key={column.key}
									style={{
										...column.style,
										minWidth: '8px',
									}}
									className={classNames('p-3 text-gray-800 bg-gray-200', {
										'cursor-pointer': column.isSort,
									})}
									onClick={(e) => {
										e.stopPropagation();
										if (column.isSort) {
											requestSort(column.key);
											onSort(column.key);
										}
									}}
									scope='col'>
									<div className='d-flex gap-1 align-items-center fw-semibold'>
										{column.checkbox ? (
											<input
												className='w-16px h-16px'
												type='checkbox'
												checked={allSelected}
												disabled={
													!hasPermission(
														'user_requests',
														['create', 'edit', 'delete'],
														true,
													)
												}
												ref={(el) => {
													if (el) el.indeterminate = isIndeterminate;
												}}
												onChange={toggleSelectAll}
											/>
										) : (
											<span>{column.label}</span>
										)}
									</div>
								</th>
							))}
						</tr>
					</thead>

					<tbody>
						<RenderTableRows rows={items} />
					</tbody>
				</table>
			</div>
		</>
	);
};

export default UserRequestsQueuedTable;
