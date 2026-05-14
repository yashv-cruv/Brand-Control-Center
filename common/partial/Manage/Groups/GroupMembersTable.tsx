import React, { FC, useEffect, useState } from 'react';
import classNames from 'classnames';
import { useClipboard } from 'use-clipboard-copy';
import Button from '@components/bootstrap/Button';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import showNotification from '@components/extras/showNotification';
import SvgCustomSort from '@components/icon/svg-icons/CustomSort';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import { TPaginationConfig } from '@type/common/pagination-config-type';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { hasPermission } from '@common/function/permissionUtils';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { updateLoopAPI } from '@lib/api/loop';
import useSortableData from '@hooks/useSortableData';
import TableCellWithAvatar from '@common/partial/TableCellWithAvatar';
import { generateShareUrl } from '@common/function/generateShareUrl';
import { DEFAULT_PAGINATION_CONFIG } from './helpers';
import { IGroupMember } from './type';

interface IGroupMembersProps {
	data: IGroupMember[];
	totalMembersCount: number;
	groupId: string;
	paginationConfig: TPaginationConfig;
	setPaginationConfig: (arg: TPaginationConfig) => void;
	memberRemoved: (memberId: string) => void;
}

type RemoveMemberModalState = {
	isOpen: boolean;
	item: Pick<IGroupMember, 'member_id' | 'nickname'> | null;
};

const GroupMembersTable: FC<IGroupMembersProps> = ({
	data,
	totalMembersCount,
	groupId,
	paginationConfig,
	setPaginationConfig,
	memberRemoved,
}) => {
	const { track } = useRudderEvents();
	const clipboard = useClipboard();
	const { requestSort, sortConfig } = useSortableData(data);

	const [isLoading, setIsLoading] = useState(false);
	const [removeMemberModal, setRemoveMemberModal] = useState<RemoveMemberModalState>({
		isOpen: false,
		item: null,
	});

	const columns = [
		{ key: 'collaborator', label: 'Name', isSort: true },
		{ key: 'action', label: '', action: true },
	];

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
			<GenericModal
				isOpen={removeMemberModal.isOpen}
				config={modalConfigs.removeGroupMember}
				items={{
					id: removeMemberModal.item?.member_id,
				}}
				isLoading={isLoading}
				onClose={() => setRemoveMemberModal({ isOpen: false, item: null })}
				onProceed={(id: any) => {
					const payload = { members_removed: [id] };
					track('CollaboratorRemoved', { user_name: removeMemberModal.item?.nickname });
					setIsLoading(true);
					updateLoopAPI(payload, groupId)
						.then(({ code }) => {
							if (code === 200) {
								const tableRowsCount = data?.length;
								/* Fetch a new list if the last visible members is removed while more members exist but are not displayed */
								if (tableRowsCount === 1 && totalMembersCount > tableRowsCount) {
									setPaginationConfig(DEFAULT_PAGINATION_CONFIG);
								}
								memberRemoved(removeMemberModal.item?.member_id || '');
								showNotification(
									'Successful',
									`Remove Member @${removeMemberModal.item?.nickname}`,
								);
								setRemoveMemberModal({ isOpen: false, item: null });
							}
						})
						.finally(() => setIsLoading(false));
				}}
			/>
			<div className='border border-radius-12'>
				<table className='table table-custom'>
					<thead>
						<tr>
							{columns.map((column: any) => (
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
										'cursor-default': !column.isSort,
									})}
									scope='col'>
									{column.label}
									{column.isSort && (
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
						{data.map((member: IGroupMember & { mobile?: string; email?: string }) => (
							// eslint-disable-next-line react/no-array-index-key
							<tr key={member.member_id}>
								<td>
									{member.is_active_user ? (
										<TableCellWithAvatar
											avatarImage={{
												url: validateAvatar(
													member.is_avatar,
													member.profile_image_s || member.profile_image,
												),
												fallback: 'user',
											}}
											title={member.nickname}
											titlePrefix='@'
											subTitle={member?.name}
											redirectTo={generateShareUrl(
												'profile',
												member.nickname,
											)}
											toolTipText='Open user profile in new tab'
											hasTextTruncate
										/>
									) : (
										<TableCellWithAvatar
											title={
												member?.mobile ? member.mobile : member.email || ''
											}
											titlePrefix={member.mobile ? '+' : ''}
										/>
									)}
								</td>

								<td aria-label='action-col'>
									<div className='d-flex justify-content-end'>
										<Dropdown>
											<DropdownToggle hasIcon={false}>
												<Button
													icon='MoreHoriz'
													color='dark'
													isLight
													rounded={1}
												/>
											</DropdownToggle>
											<DropdownMenu>
												{member.is_active_user && (
													<>
														<DropdownItem>
															<Button
																isLight
																rounded={1}
																tag='a'
																icon='AccountCircle'
																href={member.share_url}
																target='_black'
																rel='noreferrer'
																onClick={() =>
																	track('ProfileViewed', {
																		user_name: member.name,
																	})
																}>
																View Profile
															</Button>
														</DropdownItem>
														<DropdownItem>
															<Button
																isLight
																rounded={1}
																icon='Share'
																onClick={() => {
																	clipboard.copy(
																		member.share_url,
																	);
																	showNotification(
																		'Link Copied!',
																		'',
																	);
																	track('ProfileShared', {
																		user_name: member?.name,
																	});
																}}>
																Share
															</Button>
														</DropdownItem>
														<DropdownItem isDivider />
													</>
												)}
												<DropdownItem>
													<Button
														isLight
														rounded={1}
														icon='Delete'
														isDisable={
															!hasPermission(
																'group_members',
																'delete',
															)
														}
														onClick={() => {
															setRemoveMemberModal({
																item: member,
																isOpen: true,
															});
															// handleOnRemove(member);
															// track('RemoveCollaboratorClicked', {});
														}}>
														Remove as Member
													</Button>
												</DropdownItem>
											</DropdownMenu>
										</Dropdown>
									</div>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</>
	);
};

export default GroupMembersTable;
