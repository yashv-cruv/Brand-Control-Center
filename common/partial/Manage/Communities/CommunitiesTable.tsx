import { FC, useEffect, useState } from 'react';
import { useClipboard } from 'use-clipboard-copy';
import classNames from 'classnames';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Tooltips from '@components/bootstrap/Tooltips';
import Button from '@components/bootstrap/Button';
import showNotification from '@components/extras/showNotification';
import Icon from '@components/icon/Icon';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import { updateCommunityPosition } from '@common/function/assignCommunityPositions';
import { TCommunityProps, TableColumns } from '@common/partial/Manage/Communities/type';
import { useManageCommunitiesStore } from '@providers/stores/Manage/communities';
import SvgCustomSort from '@components/icon/svg-icons/CustomSort';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import { formatDate } from '@common/function/dateAndTimeFormatter';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { changeCommunitiesOrderAPI } from '@lib/api/onbordingstep';
import { TPaginationConfig } from '@type/common/pagination-config-type';
import { hasPermission } from '@common/function/permissionUtils';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { deleteCommunityAPI } from '@lib/api/community';
import TableCellWithAvatar from '@common/partial/TableCellWithAvatar';
import useSortableData from '../../../../hooks/useSortableData';
import { dashboardPagesMenu } from '../../../../menu';

interface ICommunitiesTable {
	paginationConfig: TPaginationConfig;
	setPaginationConfig: (arg: TPaginationConfig) => void;
	onResponse: () => void;
}

const CommunitiesTable: FC<ICommunitiesTable> = ({
	paginationConfig,
	setPaginationConfig,
	onResponse,
}) => {
	const { track } = useRudderEvents();

	const { communities, setCommunities, pinCommunities, setPinCommunities, deleteCommunity } =
		useManageCommunitiesStore();

	const router = useBrandRouter();
	const clipboard = useClipboard();
	const { sortConfig } = useSortableData(communities);

	const [isReordering, setIsReordering] = useState(false);
	const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
	const [itemToDelete, setItemToDelete] = useState<TCommunityProps | null>(null);
	const [isLoading, setIsLoading] = useState(false);

	const domain = process.env.NEXT_PUBLIC_BRAND_SUBDOMAIN;

	// Custom sort handler that works with the pagination config
	const customRequestSort = (key: any) => {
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

	const handlePinOrUnpin = (cmty: TCommunityProps) => {
		const removeUnpinCommunity = pinCommunities.filter(
			(com: any) => com.community_id !== cmty.community_id,
		);

		const assignPositionToCommunities = [
			...pinCommunities,
			{ ...cmty, position: pinCommunities.length + 1 },
		];

		const pinCommunity = assignPositionToCommunities.map(
			({ community_id }: TCommunityProps, index: number) => ({
				community_id,
				position: index + 1,
			}),
		);

		const unPinCommunity = removeUnpinCommunity.map(
			({ community_id }: TCommunityProps, index: number) => ({
				community_id,
				position: index + 1,
			}),
		);

		const payload = {
			communities: cmty.position !== null ? unPinCommunity : pinCommunity,
		};

		const lastCommunityPosition = payload.communities[payload.communities.length - 1]?.position;

		setIsReordering(true);
		changeCommunitiesOrderAPI(payload)
			.then((data: any) => {
				if (data.code === 200) {
					const action = typeof cmty?.position === 'number' ? 'unpinned' : 'pinned';
					showNotification('Success!', `Community successfully ${action}!`);

					if (cmty.position === null) {
						setPinCommunities(assignPositionToCommunities);
						setCommunities(
							updateCommunityPosition(
								communities,
								cmty.community_id,
								lastCommunityPosition,
							),
						);
					} else {
						setPinCommunities(unPinCommunity);
						setCommunities(
							updateCommunityPosition(communities, cmty.community_id, null),
						);
					}
				}
			})
			.catch((error: any) => {
				console.error('CHANGE COMMINITIES ORDER ERROR:: ', error);
			})
			.finally(() => setIsReordering(false));
	};

	const handleRowClick = (e: React.MouseEvent, communityId: string) => {
		e.preventDefault();
		const communityPath = `${dashboardPagesMenu.manage.subMenu.communities.path}/${communityId}`;
		if (e.ctrlKey || e.metaKey) {
			window.open(router.generatePath(communityPath), '_blank');
		} else {
			router.push(communityPath);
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
				config={modalConfigs.deleteCommunity}
				items={{
					name: itemToDelete?.name,
					id: itemToDelete?.community_id,
				}}
				isLoading={isLoading}
				onClose={() => setIsDeleteModalOpen(false)}
				onProceed={(id: any) => {
					setIsLoading(true);
					deleteCommunityAPI(id)
						.then((data) => {
							if (data.code === 200) {
								setIsDeleteModalOpen(false);
								deleteCommunity(itemToDelete?.community_id ?? '');
								showNotification(
									'Community deleted!',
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
				<table className='table table-custom mb-0'>
					<thead>
						<tr>
							{TableColumns.map((column) => (
								<th
									key={column.key}
									onClick={() => {
										if (column.sort) {
											customRequestSort(column.key);
										}
									}}
									style={{ minWidth: '8px' }}
									aria-label={column.action ? 'action-col' : `${column.key}-col`}
									className={classNames('bg-gray-200 py-3 px-3 text-gray-800', {
										'cursor-pointer': column.sort,
										'cursor-default': !column.sort,
									})}
									scope='col'>
									<div className='d-flex gap-1 align-items-center'>
										{column.label}
										{column.sort &&
											(paginationConfig.sortBy === column.key ? (
												<SvgCustomSort sortDir={paginationConfig.sortDir} />
											) : (
												<SvgCustomSort />
											))}
									</div>
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{communities.map((item: any) => (
							<tr
								key={item.id || item.community_id}
								onClick={(e) => handleRowClick(e, item.community_id)}>
								<td aria-label={item.name}>
									<TableCellWithAvatar
										avatarImage={{
											url: getWebpUrlForImage(item.dp_s),
											fallback: 'community',
										}}
										title={item.name}
										subTitle={item.handle}
										subTitlePrefix='@'
										redirectTo={item.share_url}
										toolTipText='Open Community in new tab'
										hasTextTruncate
									/>
								</td>
								<td className='p-3 text-gray-900' aria-label='Community actions'>
									<TableCellWithAvatar
										avatarImage={{
											url: validateAvatar(
												item.leader.is_avatar,
												item.leader.profile_image_s,
											),
											fallback: 'user',
										}}
										title={item.leader.name}
										subTitle={item.leader.nickname}
										subTitlePrefix='@'
										redirectTo={`https://${item?.brand?.subdomain}${domain}/profile/${item.leader.nickname}`}
										toolTipText='Open user in new tab'
										hasTextTruncate
									/>
								</td>
								<td className='p-3' aria-label='brand-destination'>
									<TableCellWithAvatar
										avatarImage={{
											url: validateAvatar(
												typeof item?.brand?.logo !== 'string',
												item?.brand?.logo,
											),
											fallback: 'user',
										}}
										title={item?.brand?.name}
										subTitle={item?.brand?.nickname}
										subTitlePrefix='@'
										redirectTo={`https://${item?.brand?.subdomain}${process.env.NEXT_PUBLIC_BRAND_SUBDOMAIN}/profile/${item?.brand?.nickname}`}
										toolTipText='Open brand profile in new tab'
										hasTextTruncate
									/>
								</td>
								<td className='p-3 text-gray-900'>
									{formatDate(item.created_at, 'DD MMM, YYYY')}
								</td>
								<td className='p-3'>
									{!hasPermission('communities', 'edit') ? (
										item.no_of_members
									) : (
										<TableCellWithAvatar
											title={item.no_of_members?.toString()}
											toolTipText='Edit members'
											linkTarget='_self'
											redirectTo={router.generatePath(
												`${dashboardPagesMenu.manage.subMenu.communities.path}/${item.community_id}`,
												{ activeTab: 'Members' },
											)}
											// redirectTo={`/${dashboardPagesMenu.manage.subMenu.communities.path}/${item.community_id}?activeTab=Members`}
											showToolTipIcon={false}
										/>
									)}
								</td>
								<td className='p-3'>
									{!hasPermission('communities', 'edit') ? (
										item.no_of_moderator
									) : (
										<TableCellWithAvatar
											title={item.no_of_moderator?.toString()}
											toolTipText='Edit admins'
											linkTarget='_self'
											redirectTo={router.generatePath(
												`${dashboardPagesMenu.manage.subMenu.communities.path}/${item.community_id}`,
												{ activeTab: 'General' },
											)}
											// redirectTo={`/${dashboardPagesMenu.manage.subMenu.communities.path}/${item.community_id}?activeTab=General`}
											showToolTipIcon={false}
										/>
									)}
								</td>
								<td className='p-3'>
									{!hasPermission('communities', 'edit') ? (
										item.no_of_loops
									) : (
										<TableCellWithAvatar
											title={item.no_of_loops?.toString()}
											toolTipText='Edit groups'
											linkTarget='_self'
											redirectTo={router.generatePath(
												`${dashboardPagesMenu.manage.subMenu.communities.path}/${item.community_id}`,
												{ activeTab: 'Groups' },
											)}
											// redirectTo={`/${dashboardPagesMenu.manage.subMenu.communities.path}/${item.community_id}?activeTab=Groups`}
											showToolTipIcon={false}
										/>
									)}
								</td>
								<td className='p-3'>
									{!hasPermission('communities', 'edit') ? (
										item.no_of_videos
									) : (
										<TableCellWithAvatar
											title={item.no_of_videos?.toString()}
											toolTipText='Edit groups'
											linkTarget='_self'
											redirectTo={router.generatePath(
												dashboardPagesMenu.manage.subMenu.posts.path,
												{ community_id: item.community_id },
											)}
											// redirectTo={`/manage/posts/?community_id=${item.community_id}`}
											showToolTipIcon={false}
										/>
									)}
								</td>
								<td className='p-3 text-gray-900'>
									<div className='d-flex justify-content-end'>
										<Tooltips
											title={
												item.position === null
													? 'Pin Community'
													: 'Unpin Community'
											}
											placement='top'
											className='mb-3'>
											<Button
												className='pin-button'
												color={item.position === null ? 'light' : 'info'}
												isLink
												icon={
													item.position === null
														? 'PushPin1'
														: 'PushPin1Filled'
												}
												aria-label={
													item.position === null
														? 'Pin Community'
														: 'Unpin Community'
												}
												isDisable={
													!hasPermission('communities', 'edit') ||
													isReordering
												}
												onClick={(
													e: React.MouseEvent<HTMLButtonElement>,
												) => {
													if (item.position === null) {
														track('CommunityPinned', {
															community_id: item.community_id,
															community_name: item.name,
														});
													} else {
														track('CommunityUnpinned', {
															community_id: item.community_id,
															community_name: item.name,
														});
													}
													e.stopPropagation();
													handlePinOrUnpin(item);
												}}
											/>
										</Tooltips>

										<Button
											className='border-0 p-0'
											onClick={(e: any) => e.stopPropagation()}>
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
													<DropdownItem className='px-2'>
														<Button
															isLight
															rounded={1}
															icon='Create'
															isDisable={
																!hasPermission(
																	'communities',
																	'edit',
																)
															}
															tag='a'
															to={router.generatePath(
																`${dashboardPagesMenu.manage.subMenu.communities.path}/${item.community_id}`,
															)}>
															Edit Community
														</Button>
													</DropdownItem>
													<DropdownItem className='px-2'>
														<Button
															isLight
															rounded={1}
															icon='Share'
															onClick={() => {
																clipboard.copy(item?.share_url);
																showNotification(
																	'Copied',
																	'Community URL copied!',
																);
															}}>
															Share
														</Button>
													</DropdownItem>
													<DropdownItem isDivider />
													<DropdownItem className='px-2'>
														<Button
															rounded={1}
															isLight
															icon='Delete'
															isDisable={
																!hasPermission(
																	'communities',
																	'delete',
																)
															}
															onClick={() => {
																setIsDeleteModalOpen(true);
																setItemToDelete(item);
																track('CommunityDeleted', {
																	community_name: item.name,
																	community_id: item.community_id,
																});
															}}>
															Delete Community
														</Button>
													</DropdownItem>
												</DropdownMenu>
											</Dropdown>
										</Button>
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

export default CommunitiesTable;
