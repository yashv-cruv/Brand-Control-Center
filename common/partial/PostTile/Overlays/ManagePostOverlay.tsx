'use client';

import React from 'react';
import classNames from 'classnames';
import { useClipboard } from 'use-clipboard-copy';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import Button from '@components/bootstrap/Button';
import showNotification from '@components/extras/showNotification';
import { hasPermission } from '@common/function/permissionUtils';
import { usePostTileStyles } from '../styles';
import { ProfileDetails } from './ProfileDetails';
import { ChannelBottomLayout } from './Layouts';
import { CommunityGroupInfoCard } from '../../CommunityGroupInfoCard';
import { Checkbox, ViewButton } from './Components';
import { IManagePostOverlay } from './types';

const ManagePostOverlay = ({ checkbox, postDetails, paths, deleteAction }: IManagePostOverlay) => {
	const { id, shareUrl, community, group, metadata } = postDetails;

	const clipboard = useClipboard();
	const classes = usePostTileStyles();

	return (
		<>
			<div className='position-absolute w-100 top-0' aria-label='Tile Topbar'>
				<div
					className='d-flex align-items-center justify-content-between'
					style={{ padding: 10 }}>
					<Checkbox {...checkbox} />

					<Dropdown className={classes.fadeInOnHover}>
						<DropdownToggle hasIcon={false}>
							<Button icon='MoreHoriz' color='light' isLight />
						</DropdownToggle>
						<DropdownMenu isAlignmentEnd>
							<DropdownItem>
								<Button icon='Edit' rounded={1} tag='a' to={paths.editPost}>
									Edit Post
								</Button>
							</DropdownItem>
							<DropdownItem>
								<Button
									icon='Share'
									rounded={1}
									onClick={() => {
										clipboard.copy(shareUrl);
										showNotification('Link copied!', '');
									}}>
									Share
								</Button>
							</DropdownItem>
							<DropdownItem>
								<Button
									isLight
									rounded={1}
									icon='ContentCopy'
									onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
										e.stopPropagation();
										clipboard.copy(id);
										showNotification('Video ID copied to clipboard', '');
									}}>
									Copy Video ID
								</Button>
							</DropdownItem>
							<DropdownItem isDivider />
							<DropdownItem>
								<Button
									icon='Delete'
									rounded={1}
									isDisable={!hasPermission('posts', 'delete')}
									onClick={() => deleteAction()}>
									Delete Post
								</Button>
							</DropdownItem>
						</DropdownMenu>
					</Dropdown>
				</div>
			</div>
			<div
				className={`position-absolute w-100 bottom-0 ${classes.cardBottomInfo}`}
				aria-label='Tile Bottom Bar'
				style={{
					background: 'linear-gradient(0deg, #000 11.56%, rgba(0, 0, 0, 0.00) 99.56%)',
				}}>
				<ProfileDetails className='p-3' titlePrefix='@' {...metadata} />
			</div>
			<div
				className={classNames('position-absolute w-100', classes.animatedDiv)}
				aria-label='Tile Animated Section'>
				<div className='d-flex flex-fill flex-column align-items-center gap-5'>
					<ViewButton tag='a' to={paths.editPost} />

					{community && group && (
						<ChannelBottomLayout className='w-100'>
							<CommunityGroupInfoCard
								community={community}
								group={group}
								size='md'
								style={{ minHeight: '112px' }}
							/>
						</ChannelBottomLayout>
					)}
				</div>
			</div>
		</>
	);
};

export { ManagePostOverlay };
