/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable jsx-a11y/media-has-caption */
import React, { FC, useRef, useState } from 'react';
import Modal, {
	ModalBody,
	ModalHeader,
	ModalTitle,
	ModalFooter,
} from '@components/bootstrap/Modal';
import Button from '@components/bootstrap/Button';
import { IAvatar } from '@type/pages/avatar-type';
import Icon from '@components/icon/Icon';
import { useOptionsStore } from '@providers/store';
import { updateAvatarStatusAPI } from '@lib/api/avatar';
import Spinner from '@components/bootstrap/Spinner';
import { useManageAvatarStore } from '@providers/stores/Manage/avatar';

interface IModeration {
	setIsOpen: (open: boolean) => void;
	isOpen: boolean;
	AvatarDetails: IAvatar | null | undefined;
}

const AvatarPreviewModal: FC<IModeration> = ({ setIsOpen, isOpen, AvatarDetails }) => {
	const [isPlaying, setIsPlaying] = useState<{ [key: string]: boolean }>({});
	const audioRefs = useRef<{ [key: string]: HTMLAudioElement | null }>({});
	const [isLoading, setIsLoading] = useState(false);
	const brandId = useOptionsStore().brand?.brand_id;
	const { updateAvatar, setAvatarListData, avatarListData } = useManageAvatarStore();

	const handlePlayPause = (id: string) => {
		Object.keys(audioRefs.current).forEach((key) => {
			if (key !== id && audioRefs.current[key]) {
				audioRefs.current[key]!.pause();
				setIsPlaying((prev) => ({ ...prev, [key]: false }));
			}
		});
		if (audioRefs.current[id]) {
			if (isPlaying[id]) {
				audioRefs.current[id]!.pause();
			} else {
				audioRefs.current[id]!.play();
			}
			setIsPlaying((prev) => ({ ...prev, [id]: !prev[id] }));
		}
	};

	const handleSubmit = async () => {
		setIsLoading(true);

		try {
			const res = await updateAvatarStatusAPI({
				id: AvatarDetails?.id,
				brand_id: brandId,
				is_active: !AvatarDetails?.selected,
				is_library: AvatarDetails?.is_library,
			});

			if (res) {
				updateAvatar(AvatarDetails?.id ?? '', {
					selected: !AvatarDetails?.selected,
					id: res.data.id,
				});
				setAvatarListData({
					active_avatars_count: avatarListData.active_avatars_count + 1,
				});
				setIsOpen(false);
			}
		} catch (err) {
			console.error('Error:', err);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<Modal
			setIsOpen={setIsOpen}
			isOpen={isOpen}
			titleId='auto-accept'
			isCentered
			size='lg'
			isAnimation={false}>
			<div className='p-3'>
				<ModalHeader setIsOpen={setIsOpen}>
					<ModalTitle id='auto-accept' className='fw-semibold'>
						View Avatar
					</ModalTitle>
				</ModalHeader>
				<ModalBody className='overflow-hidden'>
					<div className='d-flex gap-4'>
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							src={AvatarDetails?.thumbnail_url}
							className='rounded-1'
							style={{
								height: '280px',
								width: '280px',
							}}
							alt='thumbnail_image'
						/>
						<div className='d-flex flex-column gap-3 flex-grow-1'>
							<div>
								<div className='d-flex align-items-center gap-2 mb-2'>
									<h5 className='text-black fw-semibold m-0'>
										{AvatarDetails?.name}
									</h5>
									{AvatarDetails?.selected && (
										<small
											className='fw-medium rounded-1 px-2'
											style={{
												color: '#46BCAA',
												backgroundColor: '#DAF2EE',
												border: '1px solid #C8EBE6',
											}}>
											<small>Active</small>
										</small>
									)}
								</div>
								<span className='fw-medium text-gray-800'>
									{AvatarDetails?.headline}
								</span>
							</div>
							<div className='w-full border border-1 border-gray-300 p-3 h-auto rounded-1 overflow-hidden '>
								<div className='d-flex align-items-center gap-2'>
									{AvatarDetails?.id && AvatarDetails.preview_voice && (
										<div className='d-flex align-items-center justify-content-center rounded-2 text-center flex-shrink-0 bg-gray-100 w-32px h-32px'>
											<audio
												ref={(el) => {
													audioRefs.current[AvatarDetails?.id] = el;
												}}
												onEnded={() =>
													setIsPlaying((prev) => ({
														...prev,
														[AvatarDetails?.id]: false,
													}))
												}
												src={AvatarDetails?.preview_voice}>
												Your browser does not support the audio element.
											</audio>
											<Icon
												icon={
													isPlaying[AvatarDetails?.id]
														? 'PauseCircleOutline'
														: 'PlayCircleOutline'
												}
												className='text-gray-600 w-20px h-20px p-0 m-0 cursor-pointer'
												onClick={(e) => {
													e.stopPropagation();
													handlePlayPause(AvatarDetails?.id);
												}}
											/>
										</div>
									)}
									{AvatarDetails?.voice_name && (
										<span className='fw-medium'>
											{AvatarDetails?.voice_name}
										</span>
									)}
								</div>
								<hr className='my-3' />
								<div
									className='d-flex flex-wrap gap-2 overflow-auto'
									style={{
										maxHeight: '120px',
									}}>
									{AvatarDetails?.traits.map((trait) => (
										<span
											key={trait}
											className='rounded-5 fw-normal bg-gray-100 fs-10px padding-top-4 padding-bottom-4 padding-left-12 padding-right-12'>
											{trait}
										</span>
									))}
								</div>
							</div>
						</div>
					</div>
				</ModalBody>
				{!AvatarDetails?.selected && AvatarDetails?.status !== 'failed' && (
					<ModalFooter className='py-0'>
						<Button color='primary' onClick={handleSubmit}>
							{isLoading ? <Spinner isSmall /> : 'Use this avatar'}
						</Button>
					</ModalFooter>
				)}
			</div>
		</Modal>
	);
};

export default AvatarPreviewModal;
