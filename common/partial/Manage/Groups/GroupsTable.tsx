import { FC, useEffect, useState } from 'react';
import classNames from 'classnames';
import { useClipboard } from 'use-clipboard-copy';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import showNotification from '@components/extras/showNotification';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import { formatDate } from '@common/function/dateAndTimeFormatter';
import { TPaginationConfig } from '@type/common/pagination-config-type';
import SvgCustomSort from '@components/icon/svg-icons/CustomSort';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import { hasPermission } from '@common/function/permissionUtils';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { deleteLoopAPI } from '@lib/api/loop';
import TableCellWithAvatar from '@common/partial/TableCellWithAvatar';
import useSortableData from '@hooks/useSortableData';
import { CommonGroupDeleteMessageComponent } from '@common/partial/GenericsComponents';
import { dashboardPagesMenu } from '../../../../menu';
import { GROUPS_TABLE_COLUMNS } from './helpers';
import { IGroup } from './type';

interface IGroupsTableProps {
	data: IGroup[];
	paginationConfig: TPaginationConfig;
	setPaginationConfig: (arg: TPaginationConfig) => void;
	deleteGroup: (groupId: string) => void;
	onResponse: () => void;
}

const GroupsTable: FC<IGroupsTableProps> = ({
	data,
	paginationConfig,
	setPaginationConfig,
	deleteGroup,
	onResponse,
}) => {
	const router = useBrandRouter();
	const clipboard = useClipboard();
	const { sortConfig } = useSortableData(data);

	const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [itemToDelete, setItemToDelete] = useState<{ name: string; chat_id: string } | null>(
		null,
	);

	const domain = process.env.NEXT_PUBLIC_BRAND_SUBDOMAIN;

	// Custom sort handler that works with the pagination config
	const customRequestSort = (
		key:
			| 'loop'
			| 'community'
			| 'leader'
			| 'date_created'
			| 'members'
			| 'subscribers'
			| 'posts'
			| null,
	) => {
		if (paginationConfig.sortBy === key) {
			if (paginationConfig.sortDir === 'asc') {
				// Change from ascending to descending
				setPaginationConfig({
					...paginationConfig,
					sortBy: key,
					sortDir: 'desc',
				});
			} else {
				// Reset to no sorting if already descending
				setPaginationConfig({
					...paginationConfig,
					sortBy: null,
					sortDir: null,
				});
			}
		} else {
			// New column, start with ascending
			setPaginationConfig({
				...paginationConfig,
				sortBy: key,
				sortDir: 'asc',
			});
		}
	};

	const handleShareURL = (shareURL: string) => {
		clipboard.copy(shareURL);
		showNotification('Link Copied!', '');
	};

	const handleRowClick = (e: React.MouseEvent, groupId: string) => {
		e.preventDefault();
		const groupPath = `${dashboardPagesMenu.manage.subMenu.groups.path}/${groupId}`;
		if (e.ctrlKey || e.metaKey) {
			window.open(router.generatePath(groupPath), '_blank');
		} else {
			router.push(groupPath);
		}
	};

	// Keep sortConfig in sync with paginationConfig
	useEffect(() => {
		if (
			sortConfig &&
			(sortConfig.key !== paginationConfig.sortBy ||
				sortConfig.direction !== paginationConfig.sortDir)
		) {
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
				isOpen={isDeleteModalOpen}
				config={{
					...modalConfigs.deleteGroup,
					message: (
						<CommonGroupDeleteMessageComponent
							message={modalConfigs.deleteGroup.message}
						/>
					),
				}}
				items={{
					name: itemToDelete?.name,
					id: itemToDelete?.chat_id,
				}}
				isLoading={isLoading}
				onClose={() => setIsDeleteModalOpen(false)}
				onProceed={(id: any) => {
					setIsLoading(true);
					deleteLoopAPI(id)
						.then((res) => {
							if (res.code === 200) {
								setIsDeleteModalOpen(false);
								deleteGroup(itemToDelete?.chat_id ?? '');
								showNotification(
									'Group deleted',
									`You deleted the ${itemToDelete?.name}`,
								);
								onResponse();
							}
						})
						.catch(() => showNotification('Error', 'Oops, something went wrong!'))
						.finally(() => setIsLoading(false));
				}}
			/>
			<div className='border border-radius-12'>
				<table className='table table-custom'>
					<thead>
						<tr>
							{GROUPS_TABLE_COLUMNS.map((column: any) => (
								<th
									key={column.key}
									onClick={() => {
										if (column.isSort) {
											customRequestSort(column.key);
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
											{paginationConfig.sortBy === column.key ? (
												<SvgCustomSort sortDir={paginationConfig.sortDir} />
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
						{data.map((group) => (
							<tr
								key={group.chat_id}
								className='cursor-pointer'
								onClick={(e) => handleRowClick(e, group.chat_id)}>
								<td aria-label='group.name'>
									<TableCellWithAvatar
										title={group.name}
										subTitle={group.description}
										redirectTo={group.share_url}
										toolTipText='Open group in new tab'
										hasTextTruncate
									/>
								</td>
								<td aria-label={group.community.name}>
									<TableCellWithAvatar
										avatarImage={{
											url: group.community.dp_s,
											fallback: 'community',
										}}
										title={group.community.name}
										subTitle={group.community.handle}
										subTitlePrefix='@'
										redirectTo={`https://${group.brand.subdomain}${domain}/community/${group.community.slug}`}
										toolTipText='Open Community in new tab'
										hasTextTruncate
									/>
								</td>
								<td aria-label={group?.leader?.name ?? '--'}>
									<TableCellWithAvatar
										avatarImage={{
											url: validateAvatar(
												group.leader.is_avatar,
												group.leader.profile_image_s,
											),
											fallback: 'user',
										}}
										title={group?.leader?.name ?? '--'}
										subTitle={group.leader.nickname}
										subTitlePrefix='@'
										redirectTo={`https://${group.brand.subdomain}${domain}/profile/${group.leader.nickname}`}
										toolTipText='Open Brand profile in new tab'
									/>
								</td>
								<td aria-label='brand-destination'>
									<TableCellWithAvatar
										avatarImage={{
											url: validateAvatar(
												typeof group?.brand?.logo !== 'string',
												group?.brand?.logo,
											),
											fallback: 'user',
										}}
										title={group?.brand?.name}
										subTitle={group?.brand?.nickname}
										subTitlePrefix='@'
										redirectTo={`https://${group?.brand?.subdomain}${domain}/profile/${group?.brand?.nickname}`}
										toolTipText='Open brand profile in new tab'
									/>
								</td>
								<td>{formatDate(group.created_at, 'DD MMM, YYYY')}</td>
								<td>
									{!hasPermission('groups', 'edit') ? (
										group.no_of_videos
									) : (
										<TableCellWithAvatar
											title={group.no_of_videos?.toString()}
											linkTarget='_self'
											redirectTo={router.generatePath(
												`${dashboardPagesMenu.manage.subMenu.groups.path}/${group.chat_id}`,
												{ activeTab: 'Posts' },
											)}
											toolTipText='Edit posts'
											showToolTipIcon={false}
										/>
									)}
								</td>
								<td>
									{!hasPermission('groups', 'edit') ? (
										group.no_of_members
									) : (
										<TableCellWithAvatar
											title={group.no_of_members?.toString()}
											linkTarget='_self'
											redirectTo={router.generatePath(
												`${dashboardPagesMenu.manage.subMenu.groups.path}/${group.chat_id}`,
												{ activeTab: 'Members' },
											)}
											toolTipText='Edit members'
											showToolTipIcon={false}
										/>
									)}
								</td>
								<td>{group.no_of_subscribers}</td>
								<td aria-label='action-col' onClick={(e) => e.stopPropagation()}>
									<Dropdown>
										<DropdownToggle hasIcon={false}>
											<Button
												icon='MoreHoriz'
												color='dark'
												isLight
												rounded={1}
											/>
										</DropdownToggle>
										<DropdownMenu size='sm' isAlignmentEnd>
											<DropdownItem>
												<Button
													isLight
													icon='Edit'
													rounded={1}
													isDisable={!hasPermission('groups', 'edit')}
													tag='a'
													to={router.generatePath(
														`${dashboardPagesMenu.manage.subMenu.groups.path}/${group.chat_id}`,
													)}>
													Edit Group
												</Button>
											</DropdownItem>
											<DropdownItem>
												<Button
													isLight
													rounded={1}
													icon='Share'
													onClick={() => handleShareURL(group.share_url)}>
													Share
												</Button>
											</DropdownItem>
											<DropdownItem isDivider />
											<DropdownItem>
												<Button
													isLight
													rounded={1}
													icon='Delete'
													isDisable={!hasPermission('groups', 'delete')}
													onClick={() => {
														setItemToDelete({
															name: group.name,
															chat_id: group.chat_id,
														});
														setIsDeleteModalOpen(true);
													}}>
													Delete Group
												</Button>
											</DropdownItem>
										</DropdownMenu>
									</Dropdown>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</>
	);
};

export default GroupsTable;
