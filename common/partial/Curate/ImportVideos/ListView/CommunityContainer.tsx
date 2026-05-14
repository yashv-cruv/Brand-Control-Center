import React, { useState } from 'react';
import { createUseStyles } from 'react-jss';
import classNames from 'classnames';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import CustomClips from '@common/partial/OnboardSteps/BuildCommunities/CustomClips';
import { defaultImg, onImageError } from '@common/function/onImageError';
import Personalization from '@assets/img/personalization.png';
import Avatar from '@components/Avatar';
import Card from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';
import ClipboardCopyIcon from '@components/ClipboardCopyIcon';
import Tooltips from '@components/bootstrap/Tooltips';
import { generateShareUrl } from '@common/function/generateShareUrl';
import NoResultsState from '@common/partial/CommonNoResult';
import ImportStatusAlertMessages from '@common/partial/Engage/Activity/ImportStatusAlertMessages';
import { ImportStatusData } from '@common/partial/EngageEngine/type';
import GroupContainer from './GroupContainer';
import { useModal } from '../../../../../context/modalHandlerContext';
import UpdateCommunityDrawer from '../../ViewPostDetails/UpdateCommunityDrawer';
import { CommunityListHeader } from './CommunityListHeader';
import UpdateGroupDrawer from '../../ViewPostDetails/UpdateGroupDrawer';
import { useCurateActivity } from '../../Context/Activity';
import { isFilterApplied } from '../helpers';

const useStyles = createUseStyles({
	communityContainer: {
		// marginLeft: 30,
		marginTop: 10,
		position: 'relative',
		'&::before': {
			content: '""',
			position: 'absolute',
			top: 40,
			left: 20,
			width: '1px',
			height: 'calc(100% - 86px)',
			backgroundColor: '#DEE2E6',
		},
	},
	groupContainer: {
		position: 'relative',
		'&::before': {
			content: '""',
			position: 'absolute',
			top: '50%',
			left: '-31px',
			width: '30px',
			height: '30px',
			backgroundColor: 'transparent',
			borderBottom: '1px solid #DEE2E6',
			borderLeft: '1px solid #DEE2E6',
			borderBottomLeftRadius: '12px',
			transform: 'translateY(-50%)',
			marginTop: '-15px',
		},
	},
	publicClip: {
		gap: '4px',
		color: '#5C4FB3',
		display: 'flex',
		padding: '4px 8px',
		alignItems: 'center',
		lineHeight: 'normal',
		borderRadius: '50px',
		backgroundColor: '#F0EFFB',
		height: '32px',
	},
});

interface ICurateCommunityView {
	importStatusData: ImportStatusData;
}

// eslint-disable-next-line consistent-return
const CurateCommunityView: React.FC<ICurateCommunityView> = ({ importStatusData }) => {
	const { openModal } = useModal();
	const classes = useStyles();
	const {
		filterConfig,
		setCommunityDetails,
		communityDetails,
		fetchingCommunityDetails: isFetchingDetails,
	} = useCurateActivity();

	const [isGroupId, setIsGroupId] = useState('');

	if (isFetchingDetails) {
		return (
			<div className='d-flex align-items-center justify-content-center h-100 w-100'>
				<Spinner color='info' />
			</div>
		);
	}

	if (!communityDetails && isFilterApplied(filterConfig) && !isFetchingDetails) {
		return (
			<>
				<CommunityListHeader currentCommunityId={filterConfig.communityId ?? ''} />
				<NoResultsState />
			</>
		);
	}

	if (!communityDetails)
		return (
			<div className='h-100 d-flex align-items-center justify-content-center p-3 bg-gray-100'>
				<div className='bg-gray-100 rounded-1 text-center'>
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img
						src={Personalization}
						alt='Personalization'
						className='w-100'
						style={{ maxWidth: '1000px', margin: '0 auto' }}
					/>
				</div>
			</div>
		);

	if (communityDetails)
		return (
			<>
				<CommunityListHeader currentCommunityId={filterConfig.communityId ?? ''} />
				{filterConfig?.statusFilter === 'processing' && (
					<ImportStatusAlertMessages importStatusData={importStatusData} />
				)}
				<div className={classes.communityContainer}>
					{/* Community Header */}

					<UpdateCommunityDrawer
						communityId={communityDetails.id ?? ''}
						onUpdateSuccess={({ name, handle, description, profile_image }) => {
							if (communityDetails) {
								setCommunityDetails({
									...communityDetails,
									name,
									handle,
									description,
									profile_image,
								});
							}
						}}
					/>
					{isGroupId && (
						<UpdateGroupDrawer
							groupId={isGroupId}
							// currentCommunityId={currentCommunityDetails?.id ?? ''}
						/>
					)}
					<div className='d-flex justify-content-between'>
						<div className='d-flex gap-3'>
							<Avatar
								src={
									getWebpUrlForImage(communityDetails?.profile_image) ||
									defaultImg('community')
								}
								size={40}
								placeholder={defaultImg('community')}
								onError={(e) => onImageError(e, 'user')}
							/>
							<div>
								<h5 className='fw-semibold'>
									{communityDetails?.name}{' '}
									{communityDetails.is_new && (
										<Tooltips
											title='This new community has been curated by AI and will be created once you approve a video.'
											placement='top'
											className='mb-3'>
											<Icon
												icon='AutoFixHigh'
												color='info'
												className='mx-2 cursor-pointer'
												size='lg'
											/>
										</Tooltips>
									)}
									{filterConfig.statusFilter === 'pending' ? (
										<Icon
											icon='Edit'
											className='ms-2 cursor-pointer'
											size='lg'
											onClick={() => openModal('update-community')}
										/>
									) : (
										<ClipboardCopyIcon
											type='button'
											content={generateShareUrl(
												'community',
												communityDetails.slug,
											)}
										/>
									)}
								</h5>
								<p className='text-gray-900 fw-medium mb-2'>
									@{communityDetails?.handle}
								</p>
								<p className='text-gray-700 small'>
									{communityDetails?.description}
								</p>
							</div>
						</div>
						{communityDetails?.type === 1 && (
							<div>
								<CustomClips type='public' />
							</div>
						)}
					</div>
					{/* Group Content Based on Status */}
					{communityDetails?.loops.map((group) => (
						<GroupContainer
							key={group.id}
							group={group}
							editGroupId={(id: string) => {
								if (id === group.id) {
									openModal('update-group');
									if (id) setIsGroupId(id);
								}
							}}
						/>
					))}

					{/* Add Group Card */}
					<Card
						className={classNames(
							'border p-3 mb-4 bg-gray-100 border-radius-12 shadow-none margin-left-50',
							classes.groupContainer,
						)}>
						<Button
							className='bg-transparent w-auto p-0 text-start d-flex align-items-center gap-2 border-0'
							onClick={() => {
								const selectedCommunity = {
									id: communityDetails.id,
									name: communityDetails.name,
									type: communityDetails.type,
								};
								openModal(
									'group',
									communityDetails
										? JSON.stringify(selectedCommunity)
										: undefined,
								);
							}}>
							<p className='align-items-center d-flex justify-content-center m-0 border-radius-12 w-40px h-40px bg-light-200'>
								<Icon icon='Add' size='2x' color='primary' />
							</p>
							Create a new Group
						</Button>
					</Card>
				</div>
			</>
		);
};

export default CurateCommunityView;
