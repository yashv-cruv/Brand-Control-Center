import React, { FC, useState, useCallback } from 'react';
import Modal, {
	ModalBody,
	ModalHeader,
	ModalTitle,
	ModalFooter,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';
import { deleteAvatarAPI, deleteAvatarAssetsAPI, updateAvatarStatusAPI } from '@lib/api/avatar';
import { useOptionsStore } from '@providers/store';
import Spinner from '@components/bootstrap/Spinner';
import { useManageAvatarStore } from '@providers/stores/Manage/avatar';
import showNotification from '@components/extras/showNotification';
import { useRouter } from 'next/router';
import { useRudderEvents } from '@providers/useRudderAnalytics';

interface IModeration {
	AvatarDetails: any;
}

const AvatarActionModal: FC<IModeration> = ({ AvatarDetails }) => {
	const { track } = useRudderEvents();
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);
	const {
		setActionModal,
		actionModal,
		existingAvatarDetails,
		updateAvatar,
		avatarListData,
		setAvatarListData,
	} = useManageAvatarStore();
	const brandId = useOptionsStore().brand?.brand_id;

	const getHeaderContent = useCallback(() => {
		switch (actionModal.action) {
			case 'delete_avatar':
			case 'delete_avatar_from_edit':
				return `Delete avatar ${
					actionModal.action === 'delete_avatar'
						? AvatarDetails?.name
						: existingAvatarDetails?.persona.name
				}?`;
			case 'active':
				return 'Set as Active';
			case 'inactive':
				return 'Set as Inactive';
			case 'remove_audio':
				return `Delete your voice ${existingAvatarDetails?.assets[1].asset_name}?`;
			case 'remove_image':
				return 'Delete your face?';
			case 'last_active_avatar':
				return 'Set as Inactive';
			default:
				return '';
		}
	}, [actionModal, AvatarDetails, existingAvatarDetails]);

	const getBodyContent = useCallback(() => {
		switch (actionModal.action) {
			case 'delete_avatar':
			case 'delete_avatar_from_edit':
				return 'Are you sure you want to delete your avatar? This action can’t be undone.';
			case 'active':
				return 'Setting this avatar as active will allow us to use it for video scheduling and other avatar-based videos. Are you sure you want to set this avatar as active?';
			case 'inactive':
				return 'Your scheduled video will stop.';
			case 'remove_audio':
				return 'Are you sure you want to delete this voice? This action can’t be undone.';
			case 'remove_image':
				return 'Are you sure you want to delete this face? This action can’t be undone.';
			case 'last_active_avatar':
				return "You can't set this avatar as inactive because it's your last active avatar. Doing this will stop video scheduling.";
			default:
				return '';
		}
	}, [actionModal]);

	const getActionButtonText = useCallback(() => {
		switch (actionModal.action) {
			case 'delete_avatar':
			case 'delete_avatar_from_edit':
			case 'remove_audio':
			case 'remove_image':
				return 'Delete';
			case 'active':
				return 'Active';
			case 'inactive':
				return 'Inactive';
			case 'last_active_avatar':
				return 'Ok';
			default:
				return '';
		}
	}, [actionModal]);

	const performAction = useCallback(async () => {
		setIsLoading(true);
		try {
			let res;
			switch (actionModal.action) {
				case 'active':
				case 'inactive':
					res = await updateAvatarStatusAPI({
						id: AvatarDetails?.id,
						brand_id: brandId,
						is_active: !AvatarDetails?.selected,
						is_library: AvatarDetails?.is_library,
					});
					if (res) {
						updateAvatar(AvatarDetails?.id, {
							selected: !AvatarDetails?.selected,
							id: res.data.id,
						});

						if (avatarListData.filter === 'active') {
							const updatedAvatars = avatarListData.avatars.filter(
								(avatar) => avatar.id !== AvatarDetails?.id,
							);
							setAvatarListData({
								avatars: updatedAvatars,
								active_avatars_count: avatarListData.active_avatars_count - 1,
							});
						} else {
							setAvatarListData({
								active_avatars_count:
									actionModal.action === 'inactive'
										? avatarListData.active_avatars_count - 1
										: avatarListData.active_avatars_count + 1,
							});
						}
					}
					break;
				case 'delete_avatar':
					res = await deleteAvatarAPI({ avatar_id: AvatarDetails?.id });
					if (res) {
						const updatedAvatars = avatarListData.avatars.filter(
							(avatar) => avatar.id !== AvatarDetails?.id,
						);
						setAvatarListData({ avatars: updatedAvatars });
					}
					break;
				case 'delete_avatar_from_edit':
					res = await deleteAvatarAPI({ avatar_id: existingAvatarDetails?.avatar_id });
					// Todo: Change path for this once this module is enabled for user
					if (res) router.push('../avatar');
					break;
				case 'remove_audio':
				case 'remove_image':
					await deleteAvatarAssetsAPI({
						avatar_id: existingAvatarDetails
							? existingAvatarDetails.avatar_id
							: AvatarDetails?.id,
						asset_id:
							actionModal.action === 'remove_image'
								? existingAvatarDetails?.assets[0].asset_id
								: existingAvatarDetails?.assets[1].asset_id,
					});
					if (actionModal.action === 'remove_image') {
						AvatarDetails.setFieldValue('profileUrl', '');
					} else if (actionModal.action === 'remove_audio') {
						AvatarDetails.setFieldValue('voiceUrl', '');
					}
					break;
				case 'last_active_avatar':
					setActionModal({ open: false, action: '' });
					break;
				default:
					break;
			}
			track('AvatarDeactivated', { avatar_name: AvatarDetails.name });
			setActionModal({ open: false, action: '' });
		} catch (err: any) {
			console.error('Error:', err);
			if (err.response?.data?.code === '1003') {
				showNotification('Oops, something went wrong!', 'Failed to remove avatar asset');
			}
		} finally {
			setIsLoading(false);
		}
	}, [
		actionModal,
		AvatarDetails,
		brandId,
		existingAvatarDetails,
		router,
		setActionModal,
		updateAvatar,
		avatarListData,
		setAvatarListData,
		track,
	]);

	return (
		<Modal
			setIsOpen={() => setActionModal({ open: false, action: '' })}
			isOpen={actionModal.open}
			titleId='auto-accept'
			isCentered
			isAnimation={false}>
			<div className='p-3'>
				<ModalHeader setIsOpen={() => setActionModal({ open: false, action: '' })}>
					<ModalTitle id='auto-accept' className='fw-semibold'>
						{getHeaderContent()}
					</ModalTitle>
				</ModalHeader>
				<ModalBody className='overflow-hidden'>
					<p className='text-black'>{getBodyContent()}</p>
				</ModalBody>
				<ModalFooter>
					{actionModal.action !== 'last_active_avatar' && (
						<Button
							color='primary'
							isLink
							onClick={() => {
								setActionModal({ open: false, action: '' });
								// track('SetAsInactiveCancelled', {});
							}}>
							Cancel
						</Button>
					)}
					<Button color='primary' onClick={performAction}>
						{isLoading ? <Spinner isSmall /> : getActionButtonText()}
					</Button>
				</ModalFooter>
			</div>
		</Modal>
	);
};

export default AvatarActionModal;
