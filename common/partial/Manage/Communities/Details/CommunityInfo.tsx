import React, { FC, useState } from 'react';
import { createUseStyles } from 'react-jss';
import classNames from 'classnames';
import { useClipboard } from 'use-clipboard-copy';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import { CardLabel, CardSubTitle, CardTitle } from '@components/bootstrap/Card';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import Icon from '@components/icon/Icon';
import { useManageCommunitiesStore } from '@providers/stores/Manage/communities';
import { defaultImg, onImageError } from '@common/function/onImageError';
import showNotification from '@components/extras/showNotification';
import { updateQueryParams } from '@common/function/handleQueryParam';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { hasPermission } from '@common/function/permissionUtils';
import { deleteCommunityAPI } from '@lib/api/community';
import { modalConfigs } from '@common/data/modalConfigs';
import GenericModal from '@components/GenericModal';
import { capitalizeFirstLetter } from '@common/partial/PermissionsTable/helper';
import { dashboardPagesMenu } from '../../../../../menu';

interface ICommunityInfoProps {
	activeTab: string;
	setActiveTab(args: string): void;
}

const useStyles = createUseStyles({
	bannerImg: {
		aspectRatio: 16 / 4,
	},
	communityLogo: {
		height: '64px',
		width: '64px',
		left: '16px',
		top: '27px',
		border: '2px solid #fff',
	},
	brandDetailsContainer: {
		padding: '4px 8px 4px 4px',
		borderRadius: '50px',
		backgroundColor: '#FAFAFA',
	},
});

const CommunityInfo: FC<ICommunityInfoProps> = ({ activeTab, setActiveTab }) => {
	const router = useBrandRouter();
	const clipboard = useClipboard();
	const styles = useStyles();
	const { community, stats, deleteCommunity } = useManageCommunitiesStore();

	const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
	const [isLoading, setIsLoading] = useState(false);

	const handleTabChange = (tabName: string) => {
		updateQueryParams([{ key: 'activeTab', value: tabName }]);
		setActiveTab(tabName);
	};

	const TAB_CONFIGS = [
		{ key: 'Details', label: 'Details', visible: true, count: null },
		{ key: 'General', label: 'General', visible: true, count: null },
		{
			key: 'Groups',
			label: 'Groups',
			visible: hasPermission('groups', 'view'),
			count: stats.groups,
		},
		{
			key: 'Members',
			label: 'Members',
			visible: hasPermission('community_members', 'view'),
			count: stats.members,
		},
	];

	return (
		<>
			<GenericModal
				isOpen={isDeleteModalOpen}
				config={modalConfigs.deleteCommunity}
				items={{
					name: community?.name,
					id: community?.community_id,
				}}
				isLoading={isLoading}
				onClose={() => setIsDeleteModalOpen(false)}
				onProceed={(id: any) => {
					setIsLoading(true);
					deleteCommunityAPI(id)
						.then((data) => {
							if (data.code === 200) {
								setIsDeleteModalOpen(false);
								deleteCommunity(community?.community_id ?? '');
								router.replace(dashboardPagesMenu.manage.subMenu.communities.path);
							}
						})
						.catch(() => showNotification('Error', 'Oops, something went wrong!'))
						.finally(() => setIsLoading(false));
				}}
			/>

			<div className='position-relative mb-4'>
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img
					src={getWebpUrlForImage(community?.banner) || defaultImg('communityBanner')}
					alt='community-banner'
					className={`object-fit-cover border-radius-8 w-100 ${styles.bannerImg}`}
					onError={(e) => onImageError(e, 'communityBanner')}
				/>

				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img
					src={getWebpUrlForImage(community?.dp) || defaultImg('communityBanner')}
					alt='community-logo'
					className={classNames(
						'bg-light position-absolute rounded-circle',
						styles.communityLogo,
					)}
					onError={(e) => onImageError(e, 'community')}
				/>

				<div className='d-flex gap-3 mt-2 justify-content-end'>
					<Button
						icon='Share'
						color='primary'
						isOutline
						className='hover'
						rounded={1}
						onClick={() => {
							clipboard.copy(community?.share_url);
							showNotification('Link copied!', '');
						}}
					/>

					<Dropdown direction='down'>
						<DropdownToggle hasIcon={false}>
							<Button icon='MoreHoriz' color='dark' isLight rounded={1} />
						</DropdownToggle>
						<DropdownMenu className='mt-2' isAlignmentEnd>
							<DropdownItem>
								<Button
									isLight
									rounded={1}
									icon='Delete'
									isDisable={!hasPermission('communities', 'delete')}
									onClick={() => setIsDeleteModalOpen(true)}>
									Delete Community
								</Button>
							</DropdownItem>
						</DropdownMenu>
					</Dropdown>
				</div>
			</div>

			<div className='row mb-3 justify-content-between'>
				<div className='col align-content-center'>
					<CardLabel>
						<CardTitle className='wb-break-all text-overflow-clamp-1'>
							{community?.name}
						</CardTitle>
					</CardLabel>
				</div>
				<div className='col-auto'>
					<div className='d-flex align-items-center justify-content-center gap-2 px-2 py-1 border-radius-30 bg-light-100 text-gray-600'>
						<Icon icon={community?.type === 1 ? 'LockOpenOutline' : 'LockOutline'} />
						{community?.type === 1 ? 'Public' : 'Private'}
					</div>
				</div>
			</div>

			<div className='row'>
				<div className='col-12 mb-2'>
					<div
						className={classNames(
							'd-flex gap-2 align-items-center align-self-stretch',
							styles.brandDetailsContainer,
						)}>
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							src={community?.brand?.logo || defaultImg('user')}
							alt='brand-logo'
							className='brandLogo-0-2-93 h-16px object-fit-fill rounded-circle w-16px'
							onError={(e) => onImageError(e, 'user')}
						/>
						<span className='fw-medium'>{community?.brand?.name}</span>
					</div>
				</div>

				<div className='col-12 mb-2'>{community?.description}</div>

				<div className='col-12 d-flex gap-3'>
					{Object.entries(stats).map(([label, count]) => (
						<CardLabel>
							<CardTitle tag='span' className='h5 me-1'>
								{count}
							</CardTitle>
							<CardSubTitle tag='span' className='fw-medium text-black-50'>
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

export default CommunityInfo;
