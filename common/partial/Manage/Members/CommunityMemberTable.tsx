import React, { FC, useEffect, useState } from 'react';
import classNames from 'classnames';
import Button from '@components/bootstrap/Button';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import Badge from '@components/bootstrap/Badge';
import Icon from '@components/icon/Icon';
import Tooltips from '@components/bootstrap/Tooltips';
import { TableColumns } from '@common/partial/Manage/Members/type';
import SvgCustomSort from '@components/icon/svg-icons/CustomSort';
import { TPaginationConfig } from '@type/common/pagination-config-type';
import { TMember, useManageCommunitiesStore } from '@providers/stores/Manage/communities';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { hasPermission } from '@common/function/permissionUtils';
import TableCellWithAvatar from '@common/partial/TableCellWithAvatar';
import RemoveModeratorModal from './RemoveModeratorModal';
import useSortableData from '../../../../hooks/useSortableData';

interface ICommunityMemberTableProps {
	data: any[];
	paginationConfig: TPaginationConfig;
	setPaginationConfig: (arg: TPaginationConfig) => void;
	updateMembersCount: () => void;
}

const CommunityMemberTable: FC<ICommunityMemberTableProps> = ({
	data,
	paginationConfig,
	setPaginationConfig,
	updateMembersCount,
}) => {
	const { track } = useRudderEvents();
	const { requestSort, sortConfig } = useSortableData(data);
	const { community, removeMemberFromMembers } = useManageCommunitiesStore();
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [itemToRemove, setItemToRemove] = useState<any>(null);

	const memberType = (type: number) => {
		const typeProperties: any = {
			1: { color: 'info', icon: 'AccountCircle', text: 'Owner' },
			2: { color: 'info', icon: 'AccountCircle', text: 'Member' },
			3: { color: 'primary', icon: 'PeopleOutline', text: 'Admin' },
		};

		const properties = typeProperties[type];

		if (properties) {
			return (
				<Badge className='fw-medium border-radius-4' isLight color={properties.color}>
					<Icon icon={properties.icon} /> {properties.text}
				</Badge>
			);
		}

		return <span>--</span>;
	};

	const handleOnRemove = (item: any) => {
		setItemToRemove(item);
		setIsModalOpen(true);
	};

	const roleActions: { [key: number]: { title: string; description: string } } = {
		3: {
			title: 'Remove as Admin',
			description: 'This will still be a member in the community.',
		},
		2: {
			title: 'Remove Member',
			description: 'This will no longer be a part of the the community.',
		},
		1: {
			title: 'Remove Leader',
			description: '',
		},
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
		<>
			<RemoveModeratorModal
				communityId={community?.community_id ?? ''}
				memberId={itemToRemove?.member_id}
				title={roleActions[itemToRemove?.role]?.title ?? ''}
				description={roleActions[itemToRemove?.role]?.description ?? ''}
				isOpen={isModalOpen}
				setIsOpen={setIsModalOpen}
				onSuccess={() => {
					removeMemberFromMembers({
						id: itemToRemove.member_id,
						role: itemToRemove.role,
					});
					track('LeaderRemoved', {
						leader_name: itemToRemove.name,
					});
					updateMembersCount();
					setIsModalOpen(false);
				}}
			/>

			<div className='border border-radius-12'>
				<table className='table table-custom'>
					<thead>
						<tr>
							{TableColumns.map((column) => (
								<th
									key={column.key}
									onClick={() => {
										if (column.sort) {
											requestSort(column.key);
										}
									}}
									aria-label={column.action ? 'action-col' : ''}>
									{column.label}
									{column.sort && (
										// eslint-disable-next-line react/jsx-no-useless-fragment
										<>
											{sortConfig && sortConfig.key === column.key ? (
												<SvgCustomSort
													sortDir={sortConfig.direction ?? ''}
												/>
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
						{data.map((i: TMember, index: number) => {
							return (
								<tr key={index?.toString()}>
									<td>
										{i.is_member ? (
											<TableCellWithAvatar
												avatarImage={{
													url: validateAvatar(
														i.is_member ? i.is_avatar : true,
														i.is_member
															? i.profile_image_s || i.profile_image
															: 'owl',
													),
													fallback: 'user',
												}}
												title={i.name}
												subTitlePrefix='@'
												subTitle={i.nickname}
												toolTipText={i?.name?.length < 20 ? '' : i.name}
												showToolTipIcon={false}
												hasTextTruncate
											/>
										) : (
											<TableCellWithAvatar
												avatarImage={{
													url: validateAvatar(
														i.is_member ? i.is_avatar : true,
														i.is_member
															? i.profile_image_s || i.profile_image
															: 'owl',
													),
													fallback: 'user',
												}}
												titlePrefix={i.mobile ? '+' : ''}
												title={i.mobile ? i.mobile : i.email}
												toolTipText={i?.email || i?.mobile}
												showToolTipIcon={false}
												hasTextTruncate
											/>
										)}
									</td>

									<td>{memberType(i.is_member ? i.role : 0)}</td>

									<td style={{ maxWidth: '200px' }}>
										<Tooltips
											title={i.bio}
											placement='top'
											className={classNames('mb-3', {
												'd-none': i?.bio?.length < 140 || !i?.bio?.length,
											})}>
											<span className='text-overflow-clamp-2 text-gray-900 fs-14px'>
												{i.bio ?? '--'}
											</span>
										</Tooltips>
									</td>

									<td aria-label='action-col' className='text-end'>
										{i.is_member && (
											<Dropdown direction='start'>
												<DropdownToggle hasIcon={false}>
													<Button className='px-2 border-radius-12 border-0 action-button'>
														<Icon
															icon='MoreHoriz'
															className='action-button-icon'
														/>
													</Button>
												</DropdownToggle>
												<DropdownMenu className='py-2'>
													<DropdownItem>
														<Button
															isLight
															icon='Delete'
															onClick={() => handleOnRemove(i)}
															isDisable={
																!hasPermission(
																	'community_members',
																	'delete',
																) || i.role === 1
															}>
															{roleActions[i.role].title ??
																'Unknown Role'}
														</Button>
													</DropdownItem>
												</DropdownMenu>
											</Dropdown>
										)}
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>
		</>
	);
};

export default CommunityMemberTable;
