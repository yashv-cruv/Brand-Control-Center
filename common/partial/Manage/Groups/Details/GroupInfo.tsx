import React, { FC, useState } from 'react';
import { useClipboard } from 'use-clipboard-copy';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import Card, { CardLabel, CardSubTitle, CardTitle } from '@components/bootstrap/Card';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import Icon from '@components/icon/Icon';
import showNotification from '@components/extras/showNotification';
import Avatar from '@components/Avatar';
import { defaultImg, onImageError } from '@common/function/onImageError';
import { validateAvatar } from '@common/function/validation/validateAvatar';
import {
	privateCommunityLoopConfig as privateCommunityGroupConfig,
	publicCommunityLoopconfig as publicCommunityGroupconfig,
} from '@common/function/privacyConfig';
import { updateQueryParams } from '@common/function/handleQueryParam';
import { hasPermission } from '@common/function/permissionUtils';
import { capitalizeFirstLetter } from '@common/partial/PermissionsTable/helper';
import GenericModal from '@components/GenericModal';
import { modalConfigs } from '@common/data/modalConfigs';
import { deleteLoopAPI } from '@lib/api/loop';
import { CommonGroupDeleteMessageComponent } from '@common/partial/GenericsComponents';
import { IGroupDetails, IGroupStats } from '../type';
import { dashboardPagesMenu } from '../../../../../menu';
// import DeleteLoopModal from '../LoopDeleteModal';

interface IGroupInfoProps {
	groupDetails: IGroupDetails;
	stats: IGroupStats;
	activeTab: string;
	setActiveTab(args: string): void;
}

const GroupInfo: FC<IGroupInfoProps> = ({ groupDetails, stats, activeTab, setActiveTab }) => {
	const clipboard = useClipboard();
	const router = useBrandRouter();
	const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
	const [isLoading, setIsLoading] = useState(false);

	const groupPrivacyConfig =
		groupDetails?.community.type === 1
			? publicCommunityGroupconfig
			: privateCommunityGroupConfig;

	const findMatchingId = (ids: number[], key: 'action_id' | 'access_type_id') =>
		groupDetails?.actions.find((action) => ids.includes(action[key]))?.[key];

	const visibleTo = findMatchingId([3, 4], 'action_id');
	const visibleAccessType = findMatchingId([5, 6, 7, 8], 'access_type_id');

	const visibleToThis = groupPrivacyConfig
		.find((option) => option.id === visibleTo)
		?.access_types.find((item) => item.id === visibleAccessType);

	const handleTabChange = (tabName: string) => {
		updateQueryParams([{ key: 'activeTab', value: tabName }]);
		setActiveTab(tabName);
	};

	const TAB_CONFIGS = [
		{ key: 'Details', label: 'Details', visible: true, count: null },
		{
			key: 'Posts',
			label: 'Posts',
			visible: hasPermission('posts', 'view'),
			count: stats.posts,
		},
		{
			key: 'Members',
			label: 'Members',
			visible: hasPermission('group_members', 'view'),
			count: stats.members,
		},
		{
			key: 'Subscribers',
			label: 'Subscribers',
			visible: hasPermission('group_members', 'view'),
			count: stats.subscribers,
		},
	];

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
					name: groupDetails.group.group_name,
					id: groupDetails.chat_id,
				}}
				isLoading={isLoading}
				onClose={() => setIsDeleteModalOpen(false)}
				onProceed={(id: any) => {
					setIsLoading(true);
					deleteLoopAPI(id)
						.then((res) => {
							if (res.code === 200) {
								router.replace(dashboardPagesMenu.manage.subMenu.groups.path);
								setIsDeleteModalOpen(false);
							}
						})
						.catch(() => showNotification('Error', 'Oops, something went wrong!'))
						.finally(() => setIsLoading(false));
				}}
			/>

			<div className='d-flex flex-column mb-4 gap-2'>
				<div className='d-flex align-items-center justify-content-between gap-3'>
					<div className='flex-grow-1'>
						<CardLabel title={groupDetails?.group.group_name}>
							<CardTitle className='wb-break-all text-overflow-clamp-1'>
								{groupDetails?.group.group_name}
							</CardTitle>
						</CardLabel>
					</div>
					<div className='d-flex gap-3 justify-content-end'>
						<Button
							icon='Share'
							color='primary'
							isOutline
							className='hover'
							rounded={1}
							onClick={() => {
								clipboard.copy(groupDetails?.share_url);
								showNotification('Link Copied!', '');
							}}
						/>

						<Dropdown direction='down'>
							<DropdownToggle hasIcon={false}>
								<Button icon='MoreHoriz' color='dark' isLight rounded={1} />
							</DropdownToggle>
							<DropdownMenu isAlignmentEnd className='mt-2'>
								<DropdownItem>
									<Button
										icon='Delete'
										rounded={1}
										isDisable={!hasPermission('groups', 'delete')}
										onClick={() => {
											setIsDeleteModalOpen(true);
											// track('DeleteLoopClicked', {});
										}}>
										Delete Group
									</Button>
								</DropdownItem>
							</DropdownMenu>
						</Dropdown>
					</div>
				</div>
				<CardSubTitle className='small text-gray-600 d-flex align-items-center gap-1'>
					<Icon icon={visibleToThis?.icon} className='flex-shrink-0' /> Visible to{' '}
					{visibleToThis?.title.toLowerCase()}
				</CardSubTitle>
				<div className='col-12 mt-2 text-overflow-clamp-2'>
					{groupDetails?.group?.group_description}
				</div>
			</div>

			<div className='row'>
				<div className='col-12'>
					<Card shadow='none' borderSize={1} className='rounded-1 p-3 gap-3'>
						<div className='d-flex flex-column'>
							<small className='fw-medium text-gray-600 mb-1'>Created By</small>
							<div className='d-flex align-items-center gap-2'>
								<Avatar
									src={validateAvatar(
										groupDetails?.owner.is_avatar || false,
										groupDetails?.owner.profile_image || '',
									)}
									size={32}
									onError={(e) => onImageError(e, 'user')}
								/>
								<span className='text-gray-900 fw-medium'>
									@{groupDetails?.owner.username}
								</span>
							</div>
						</div>
						<div className='d-flex flex-column'>
							<small className='fw-medium text-gray-600 mb-1'>Posted in</small>
							<div className='d-flex align-items-center gap-2'>
								<Avatar
									src={groupDetails?.community?.dp || defaultImg('community')}
									size={32}
									onError={(e) => onImageError(e, 'community')}
								/>
								<span className='text-gray-900 fw-medium'>
									{groupDetails?.community?.name}
								</span>
								<Icon
									className='text-gray-600 w-16px h-16px'
									icon={
										groupDetails?.community?.type === 2
											? 'LockOutline'
											: 'LockOpenOutline'
									}
								/>
							</div>
						</div>
					</Card>
				</div>

				<div className='col-12 d-flex gap-3'>
					{Object.entries(stats).map(([label, count]) => (
						<CardLabel>
							<CardTitle tag='span' className='h6 me-1'>
								{count}
							</CardTitle>
							<CardSubTitle tag='small' className='fw-medium text-gray-600'>
								{capitalizeFirstLetter(label)}
							</CardSubTitle>
						</CardLabel>
					))}
				</div>
			</div>

			<div className='row g-3 mt-3'>
				{TAB_CONFIGS.filter(({ visible }) => visible).map(({ key, label, count }) => (
					<div className='col-12' key={key}>
						<Button
							className='w-100 p-3 text-start'
							color='primary'
							isLight={key !== activeTab}
							onClick={() => handleTabChange(key)}>
							{label} {count && count > 0 ? `(${count})` : ''}
						</Button>
					</div>
				))}
			</div>
		</>
	);
};

export default GroupInfo;
