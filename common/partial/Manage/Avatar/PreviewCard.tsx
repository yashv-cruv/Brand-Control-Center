import Button from '@components/bootstrap/Button';
import Card, { CardBody } from '@components/bootstrap/Card';
import PlaceholderImage from '@assets/images/image-placeholder.png';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import { useManageAvatarStore } from '@providers/stores/Manage/avatar';
import Icon from '@components/icon/Icon';
import { useRef, useState } from 'react';

const PreviewCard = ({ formik, uploadedAudio }: any) => {
	const { setActionModal, existingAvatarDetails } = useManageAvatarStore();
	const [isPlaying, setIsPlaying] = useState<{ [key: string]: boolean }>({});
	const audioRefs = useRef<{ [key: string]: HTMLAudioElement | null }>({});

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

	return (
		<div>
			<Card className='rounded-4'>
				<CardBody className='rounded-3 m-0 d-flex flex-column gap-3'>
					<div
						className='position-relative border rounded-top-2 w-100'
						style={{
							paddingBottom: '100%',
							height: 0,
						}}>
						{formik?.values.profileUrl ? (
							// eslint-disable-next-line prettier/prettier, @next/next/no-img-element
							<img
								src={formik?.values.profileUrl}
								alt='avatar'
								className='w-100 rounded-top-2 position-absolute top-0 start-0 w-100 h-100 object-fit-cover'
							/>
						) : (
							<div className='bg-gray-100 d-flex align-items-center justify-content-center rounded-top-2 position-absolute top-0 start-0 w-100 h-100 object-fit-cover'>
								{/* eslint-disable-next-line prettier/prettier, @next/next/no-img-element */}
								<img
									src={PlaceholderImage}
									alt='placeholder'
									className='w-48px h-48px'
								/>
							</div>
						)}
					</div>
					<div>
						{formik?.values.avatarName ? (
							<div className='d-flex justify-content-between align-items-center'>
								<span className='fw-semibold text-black text-overflow-clamp-1'>
									{formik?.values.avatarName}
								</span>
								{existingAvatarDetails && (
									<Dropdown>
										<DropdownToggle hasIcon={false}>
											<Button
												icon='MoreHoriz'
												size='sm'
												color='dark'
												isLight
												rounded={1}
											/>
										</DropdownToggle>
										<DropdownMenu size='md' className='mt-2'>
											<DropdownItem>
												<Button
													isLight
													icon='Delete'
													onClick={() =>
														setActionModal({
															open: true,
															action: 'delete_avatar_from_edit',
														})
													}>
													Delete Avatar
												</Button>
											</DropdownItem>
										</DropdownMenu>
									</Dropdown>
								)}
							</div>
						) : (
							<h5 className='text-gray-500'>Avatar</h5>
						)}
						{formik?.values.headline && (
							<small className='fw-normal mt-1'>{formik?.values.headline}</small>
						)}
					</div>
					{(formik?.values.voiceUrl ||
						formik?.values.voiceName ||
						formik?.values.personaTraits.length > 0) && (
						<div className='w-full border border-1 border-gray-300 p-3 rounded-1'>
							{(formik?.values.voiceUrl || formik?.values.voiceName) && (
								<div className='d-flex align-items-center gap-2'>
									{existingAvatarDetails?.assets[1]?.preview_voice &&
										!uploadedAudio && (
											<div className='d-flex align-items-center justify-content-center rounded-2 text-center flex-shrink-0 bg-gray-100 w-32px h-32px'>
												<audio
													ref={(el) => {
														audioRefs.current.id = el;
													}}
													onEnded={() =>
														setIsPlaying((prev) => ({
															...prev,
															id: false,
														}))
													}
													src={
														existingAvatarDetails?.assets[1]
															.preview_voice
													}>
													<track
														kind='captions'
														src='path-to-captions.vtt'
														srcLang='en'
														label='English captions'
														default
													/>
													Your browser does not support the audio element.
												</audio>
												<Icon
													icon={
														isPlaying.id
															? 'PauseCircleOutline'
															: 'PlayCircleOutline'
													}
													className='text-gray-600 w-20px h-20px p-0 m-0 cursor-pointer'
													onClick={(e) => {
														e.stopPropagation();
														handlePlayPause('id');
													}}
												/>
											</div>
										)}
									{formik?.values.voiceName && (
										<span className='fw-medium'>
											{formik?.values.voiceName}
										</span>
									)}
								</div>
							)}

							{formik?.values.personaTraits.length > 0 && (
								<div className='d-flex flex-wrap gap-2 mt-3'>
									{formik?.values.personaTraits.map((trait: any) => (
										<span
											key={trait}
											className='rounded-5 fw-normal bg-gray-100 fs-10px padding-top-4 padding-bottom-4 padding-left-12 padding-right-12'>
											{trait}
										</span>
									))}
								</div>
							)}
						</div>
					)}
				</CardBody>
			</Card>
		</div>
	);
};

export default PreviewCard;
