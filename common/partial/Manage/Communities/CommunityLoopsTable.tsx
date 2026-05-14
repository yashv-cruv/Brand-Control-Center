import React, { FC, useState } from 'react';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import showNotification from '@components/extras/showNotification';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import NoResultsState from '@common/partial/CommonNoResult';
import Tooltips from '@components/bootstrap/Tooltips';
import { hasPermission } from '@common/function/permissionUtils';
import EmptyState from '@common/partial/CommonEmptyState';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { deleteLoopAPI } from '@lib/api/loop';
import TableCellWithAvatar from '@common/partial/TableCellWithAvatar';
import { generateShareUrl } from '@common/function/generateShareUrl';
import { CommonGroupDeleteMessageComponent } from '@common/partial/GenericsComponents';
import CreateGroupDrawer from '../Loops/CreateGroupDrawer';
import GroupPinLimitReachedModal from '../Loops/GroupPinLimitReachedModal';
import { dashboardPagesMenu } from '../../../../menu';

interface ICommunityMemberTableProps {
	data: any[];
	searchInputVal: string;
	deleteLoop: (id: string) => void;
	pinOrUnpinLoop: (id: string, action: 'pin' | 'unpin' | 'forcePin') => Promise<void>;
	isPinLimitReached: boolean;
	isLoading: boolean;
	onOpenModal: () => void;
}

const CommunityLoopsTable: FC<ICommunityMemberTableProps> = ({
	data,
	searchInputVal,
	deleteLoop,
	pinOrUnpinLoop,
	isPinLimitReached,
	isLoading,
	onOpenModal,
}) => {
	const router = useBrandRouter();
	const [deleteModalConfig, setDeleteModalConfig] = useState<any>({ isOpen: false, item: null });
	const [isOpenGrpPinLimitModal, setIsOpenGrpPinLimitModal] = useState(false);
	const [isLoadingDelete, setIsLoadingDelete] = useState(false);
	const [pin, setPin] = useState('');

	const handlePinOrUnpin = (loopId: string, action: 'pin' | 'unpin' | 'forcePin') => {
		if (isPinLimitReached && action === 'pin') {
			setPin(loopId);
			setIsOpenGrpPinLimitModal(true);
		} else {
			pinOrUnpinLoop(loopId, action);
		}
	};

	const handleRowClick = (e: React.MouseEvent, groupId: string) => {
		e.preventDefault();
		const communityGroupPath = `${dashboardPagesMenu.manage.subMenu.groups.path}/${groupId}`;
		if (e.ctrlKey || e.metaKey) {
			window.open(router.generatePath(communityGroupPath), '_blank');
		} else {
			router.push(communityGroupPath);
		}
	};

	return (
		<>
			<GenericModal
				isOpen={deleteModalConfig.isOpen}
				config={{
					...modalConfigs.deleteGroup,
					message: (
						<CommonGroupDeleteMessageComponent
							message={modalConfigs.deleteGroup.message}
						/>
					),
				}}
				items={{
					name: deleteModalConfig?.item?.group?.group_name,
					id: deleteModalConfig?.item?.chat_id,
				}}
				isLoading={isLoadingDelete}
				onClose={() => setDeleteModalConfig({ isOpen: false, item: null })}
				onProceed={(id: any) => {
					setIsLoadingDelete(true);
					deleteLoopAPI(id)
						.then((res) => {
							if (res.code === 200) {
								deleteLoop(deleteModalConfig?.item?.chat_id || '');
								setDeleteModalConfig({ isOpen: false, item: null });
								showNotification(
									'Group deleted',
									`You deleted the ${deleteModalConfig?.item?.group?.group_name}`,
								);
							}
						})
						.catch(() => showNotification('Error', 'Oops, something went wrong!'))
						.finally(() => setIsLoadingDelete(false));
				}}
			/>
			<CreateGroupDrawer />

			<GroupPinLimitReachedModal
				isOpen={isOpenGrpPinLimitModal}
				setIsOpen={setIsOpenGrpPinLimitModal}
				pinGoup={async () => {
					await pinOrUnpinLoop(pin, 'forcePin');
					setIsOpenGrpPinLimitModal(false);
					setPin('');
				}}
				isLoading={isLoading}
			/>

			{searchInputVal === '' && data.length === 0 && (
				<EmptyState
					iconName='Moderators'
					title='There are no groups!'
					subTitle='All available groups will appear here.'
					action={{
						label: 'Create Group',
						props: {
							isLight: true,
							icon: 'Add',
							isDisable: !hasPermission('groups', 'create'),
							onClick: () => onOpenModal(),
						},
					}}
				/>
			)}

			<NoResultsState isShown={searchInputVal !== '' && data.length === 0} />

			{data?.length > 0 && (
				<div className='border border-radius-12'>
					<table className='table table-custom'>
						<thead>
							<tr className='text-start'>
								<th scope='col'>#</th>
								<th scope='col' className='w-30'>
									Groups
								</th>
								<th scope='col' className='w-20'>
									Created By
								</th>
								<th scope='col'>Posts</th>
								<th scope='col'>Views</th>
								<th scope='col'>Subscribers</th>
								<th scope='col'>Members</th>
								<th scope='col' aria-label='action-col' />
							</tr>
						</thead>
						<tbody>
							{data.map((i, index) => (
								<tr
									key={i.chat_id}
									className='text-start'
									onClick={(e) => handleRowClick(e, i.chat_id)}>
									<td>{index + 1}</td>
									<td aria-label={i?.group?.group_name}>
										<TableCellWithAvatar
											title={i?.group?.group_name}
											subTitle={i?.group?.group_description}
											redirectTo={i.share_url}
											toolTipText='Open group in new tab'
											hasTextTruncate
										/>
									</td>
									<td>
										{i?.group?.members
											.filter((member: any) => member.role === 1)
											.map((leader: any, idx: number) => (
												<TableCellWithAvatar
													key={idx?.toString()}
													avatarImage={{
														url: validateAvatar(
															leader.is_avatar,
															leader.profile_image,
														),
														fallback: 'user',
													}}
													titlePrefix='@'
													title={leader.username}
													redirectTo={generateShareUrl(
														'profile',
														leader.username,
													)}
													toolTipText='Open user profile in new tab'
													hasTextTruncate
												/>
											))}
									</td>
									<td aria-label={i?.group?.no_of_videos}>
										<TableCellWithAvatar
											title={i?.group?.no_of_videos?.toString()}
											toolTipText='Edit posts'
											linkTarget='_self'
											redirectTo={router.generatePath(
												`${dashboardPagesMenu.manage.subMenu.groups.path}/${i.chat_id}`,
												{ activeTab: 'Posts' },
											)}
											showToolTipIcon={false}
										/>
									</td>
									<td>{i?.group?.no_of_views}</td>
									<td>{i?.group?.no_of_subscribers}</td>
									<td aria-label={i?.group?.no_of_members}>
										<TableCellWithAvatar
											title={i?.group?.no_of_members?.toString()}
											toolTipText='Edit members'
											linkTarget='_self'
											redirectTo={router.generatePath(
												`${dashboardPagesMenu.manage.subMenu.groups.path}/${i.chat_id}`,
												{ activeTab: 'Members' },
											)}
											showToolTipIcon={false}
										/>
									</td>
									<td
										className='text-end'
										aria-label='action-col'
										onClick={(e) => e.stopPropagation()}>
										<div className='d-inline-flex'>
											<Tooltips
												title={i?.position ? 'Unpin Group' : 'Pin Group'}
												placement='top'
												className='mb-3'>
												<Button
													className='pin-button'
													color={i?.position === null ? 'light' : 'info'}
													isLink
													icon={
														i?.position === null
															? 'PushPin1'
															: 'PushPin1Filled'
													}
													onClick={() =>
														handlePinOrUnpin(
															i?.chat_id,
															i?.position ? 'unpin' : 'pin',
														)
													}
													isDisable={
														!hasPermission('groups', 'edit') ||
														isLoading
													}
												/>
											</Tooltips>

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
															isDisable={
																!hasPermission('groups', 'edit')
															}
															tag='a'
															to={router.generatePath(
																`${dashboardPagesMenu.manage.subMenu.groups.path}/${i.chat_id}`,
															)}>
															Edit Group
														</Button>
													</DropdownItem>
													<DropdownItem isDivider />
													<DropdownItem>
														<Button
															isLight
															icon='Delete'
															i18nIsDynamicList
															isDisable={
																!hasPermission('groups', 'delete')
															}
															onClick={() =>
																setDeleteModalConfig({
																	isOpen: true,
																	item: i,
																})
															}>
															Delete Group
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
			)}
		</>
	);
};

export default CommunityLoopsTable;
