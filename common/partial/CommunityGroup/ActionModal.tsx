'use client';

import React, { useState } from 'react';
import Button from '@components/bootstrap/Button';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Modal, { ModalBody, ModalFooter, ModalHeader } from '@components/bootstrap/Modal';
import Icon from '@components/icon/Icon';
import { CommunityCard } from './CommunityCard';
import { GroupCard } from './GroupCard';
import { Community, Group } from './type';
import { useModal } from '../../../context/modalHandlerContext';
import { dashboardPagesMenu } from '../../../menu';

interface ActionModalProps {
	variant?: 'creating' | 'success';
	type: 'community' | 'group';
	source: 'communities' | 'groups' | 'curate';
	community?: Community;
	group?: Group;
	open: boolean;
	setOpen: (open: boolean) => void;
}
export const ActionModal: React.FC<ActionModalProps> = ({
	type,
	variant = 'creating',
	source,
	community,
	group,
	open,
	setOpen,
}) => {
	const router = useBrandRouter();
	const { openModal, onDoneCallback, setOnDoneCallback } = useModal();
	const [submitting, setSubmitting] = useState(false);
	// Determine if we are on the social import page
	const showImportVideos =
		router.asPath.includes('import-videos') || router.asPath.includes('curate/activity');

	const handleSubmit = async () => {
		if (type === 'community') {
			// On group "Done", reopen move modal at SELECT_COMMUNITY (pass null → skips pre-select)
			const existingCb = onDoneCallback.current;
			setOnDoneCallback((_groupData: any) => existingCb?.(null));
			setOpen(false);
			// Pass community details as string to pre-select community in group creation modal
			openModal('group', JSON.stringify(community));
			return;
		}

		if (type === 'group') {
			setSubmitting(true);
			// Pass group details as string to pre-select group in social import videos page

			const path = router.generatePath(
				`/${dashboardPagesMenu.curate.subMenu.socialImport.path}?communityId=${group?.community?.id}&groupId=${group?.id}`,
			);
			await router.push(path).finally(() => {
				setSubmitting(false);
				setOpen(false);
			});
		}
	};

	return (
		<Modal
			isOpen={open}
			setIsOpen={setOpen}
			isCentered
			titleId={`${type} ${variant}`}
			isAnimation={false}>
			<ModalHeader setIsOpen={setOpen}> </ModalHeader>
			<ModalBody>
				{variant === 'creating' && (
					<div className='row gap-4 text-center'>
						<div className='col-12'>
							<Icon icon='CustomGenuin' size='4x' />
						</div>
						<div className='col-12'>
							<h4 className='fw-semibold'>
								Creating a {type === 'community' ? 'Community' : 'Group'}...
							</h4>
						</div>
					</div>
				)}

				{variant === 'success' && (
					<div className='row gap-4'>
						<div className='col-12'>
							<div className='d-flex flex-column align-items-center gap-3'>
								<Icon icon='CustomCheckCircle' color='success' size='5x' />
								<h5 className='fw-semibold m-0'>
									{type === 'community' ? 'Community' : 'Group'} has been created!
								</h5>
								<p className='fs-12px text-gray-600 m-0'>
									Import videos and get the discussion started.
								</p>
							</div>
						</div>

						<div className='col-12 px-5'>
							{type === 'community' ? (
								<CommunityCard
									community={community}
									style={{ minHeight: '250px' }}
								/>
							) : (
								<GroupCard group={group} />
							)}
						</div>
					</div>
				)}
			</ModalBody>
			{source === 'curate' && variant === 'success' ? (
				<ModalFooter className='gap-3'>
					{showImportVideos && (
						<Button
							color='primary'
							isLink
							onClick={handleSubmit}
							isDisable={submitting}>
							{type === 'community' ? 'Create Group' : 'Import Videos'}
						</Button>
					)}
					<Button
						color='primary'
						onClick={() => {
							if (onDoneCallback.current) {
								onDoneCallback.current(community ?? group ?? null);
								setOnDoneCallback(null);
							}
							setOpen(false);
						}}>
						Done
					</Button>
				</ModalFooter>
			) : (
				<ModalFooter> </ModalFooter>
			)}
		</Modal>
	);
};
