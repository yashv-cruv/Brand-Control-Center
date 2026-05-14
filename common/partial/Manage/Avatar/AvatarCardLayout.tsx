import AvatarPreviewModal from '@common/partial/Manage/Avatar/AvatarPreviewModal';
import AvatarActionModal from '@common/partial/Manage/Avatar/AvatarActionModal';
import Button from '@components/bootstrap/Button';
import Card from '@components/bootstrap/Card';
import Dropdown, {
	DropdownItem,
	DropdownMenu,
	DropdownToggle,
} from '@components/bootstrap/Dropdown';
import Icon from '@components/icon/Icon';
import { IAvatar, PaginationConfigTypeAvatar } from '@type/pages/avatar-type';
import { useRef, useState } from 'react';
import { useManageAvatarStore } from '@providers/stores/Manage/avatar';
import { createUseStyles } from 'react-jss';
import { COLORS } from '@styles/colors';

const useStyles = createUseStyles({
	avatarCardHover: {
		border: `2px solid ${COLORS.blue200}`,
		'&:hover': {
			border: `2px solid ${COLORS.primary}`,
		},
	},
});

const AvatarCardLayout = ({
	avatarList,
	paginationConfig,
	lastAvatarElementRef,
}: {
	avatarList: IAvatar[];
	paginationConfig: PaginationConfigTypeAvatar;
	lastAvatarElementRef: any;
}) => {
	const customStyles = useStyles();
	const [isPlaying, setIsPlaying] = useState<{ [key: string]: boolean }>({});
	const audioRefs = useRef<{ [key: string]: HTMLAudioElement | null }>({});
	const [previewModal, setPreviewModal] = useState<boolean>(false);
	const [clickedCard, setClickedCard] = useState<IAvatar | null>(null);
	const { setActionModal, avatarListData, setAvatarImageDetails, setAvatarAudioDetails } =
		useManageAvatarStore();
	const maxVisibleTraits = 2;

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
				// track('VoiceOfAvatarPaused', {});
			} else {
				audioRefs.current[id]!.play();
				// track('VoiceOfAvatarPlayed', {});
			}
			setIsPlaying((prev) => ({ ...prev, [id]: !prev[id] }));
		}
	};

	const customBadge = (avatar: any) => {
		let title = '';

		if (
			avatar.status === 'completed' &&
			avatar.selected &&
			paginationConfig.filter !== 'active'
		) {
			title = 'Active';
		} else if (avatar.selected && paginationConfig.filter === 'active' && avatar.is_library) {
			title = 'Library';
		} else if (avatar.selected && paginationConfig.filter === 'active' && !avatar.is_library) {
			title = 'Custom';
		} else if (avatar.status === 'processing') {
			title = 'Generating';
		} else if (avatar.status === 'failed') {
			title = 'Failed';
		}
		if (!title) return null;

		const typeProperties: any = {
			Custom: { color: '#4D69FA', backgroundColor: '#EDF0FF', border: '1px solid #DBE1FE' },
			Library: { color: '#5C4FB3', backgroundColor: '#F0EFFB', border: '1px solid #E9E6F7' },
			Generating: {
				color: '#FFCF52',
				backgroundColor: '#FFFAEE',
				border: '1px solid #FFF1CB',
			},
			Active: { color: '#46BCAA', backgroundColor: '#DAF2EE', border: '1px solid #C8EBE6' },
			Failed: { color: '#F35421', backgroundColor: '#FEEEE9', border: '1px solid #FDDDD3' },
		};

		const styles = typeProperties[title];

		return (
			<small
				className='position-absolute bottom-0 m-1 start-0 fw-medium rounded px-2'
				style={styles}>
				<small>{title}</small>
			</small>
		);
	};

	return (
		<div>
			<AvatarPreviewModal
				isOpen={previewModal}
				setIsOpen={setPreviewModal}
				AvatarDetails={clickedCard}
			/>
			<AvatarActionModal AvatarDetails={clickedCard} />
			<div className='row gx-3 gy-4'>
				{avatarList.map((avatar) => (
					<div
						key={avatar.id}
						ref={lastAvatarElementRef}
						className='col-xxl-2 col-xl-3 col-md-4'>
						<Card
							role='button'
							onClick={() => {
								setPreviewModal(true);
								setClickedCard(avatar);
							}}
							className={`${customStyles.avatarCardHover} rounded-3 p-3 m-0 shadow-none d-flex flex-column gap-3 w-100`}
							style={{
								minHeight: '333px',
							}}>
							<div
								className='position-relative border rounded-top-2 w-100'
								style={{
									paddingBottom: '100%',
									height: 0,
								}}>
								<img
									src={avatar.thumbnail_url}
									alt='avatar'
									className='w-100 rounded-top-2 position-absolute top-0 start-0 w-100 h-100 object-fit-cover'
								/>
								{customBadge(avatar)}

								{/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
								<div
									onClick={(e) => {
										e.stopPropagation();
										setClickedCard(avatar);
									}}>
									<Dropdown>
										<DropdownToggle hasIcon={false}>
											<Button
												icon='MoreHoriz'
												size='sm'
												color='dark'
												isLight
												className='position-absolute top-0 m-1 end-0'
												rounded={1}
											/>
										</DropdownToggle>
										<DropdownMenu size='md'>
											<DropdownItem>
												<Button
													isLight
													tag={avatar.is_library ? 'button' : 'a'}
													to={
														''
														// Todo: Enable path for avatar section once enabled it.
														// avatar.is_library
														// 	? undefined
														// 	: generatePath(
														// 			`${dashboardPagesMenu.manage.subMenu.avatar.path}/${avatar.id}`,
														// 	  )
													}
													onClick={() => {
														if (avatar.is_library) {
															setPreviewModal(true);
															setClickedCard(avatar);
															// track('ViewAvatarClicked', {});
														} else {
															setAvatarAudioDetails(null);
															setAvatarImageDetails(null);
														}
													}}
													icon={
														avatar.is_library ? 'RemoveRedEye' : 'Edit'
													}>
													{avatar.is_library
														? 'View Avatar'
														: 'Edit Avatar'}
												</Button>
											</DropdownItem>
											{avatar.status !== 'failed' && (
												<DropdownItem>
													<Button
														isLight
														onClick={() => {
															let action = '';
															if (
																avatarListData.active_avatars_count ===
																	1 &&
																avatar.selected
															) {
																action = 'last_active_avatar';
															} else {
																action = avatar.selected
																	? 'inactive'
																	: 'active';
															}
															setActionModal({
																open: true,
																action,
															});
														}}
														icon={
															avatar.selected
																? 'DoNotDisturbAlt'
																: 'CheckCircle'
														}>
														{avatar.selected
															? 'Set as Inactive'
															: 'Set as Active'}
													</Button>
												</DropdownItem>
											)}
											{!avatar.is_library && (
												<div>
													<DropdownItem isDivider />
													<DropdownItem>
														<Button
															isLight
															icon='Delete'
															onClick={() =>
																setActionModal({
																	open: true,
																	action: 'delete_avatar',
																})
															}>
															Delete Avatar
														</Button>
													</DropdownItem>
												</div>
											)}
										</DropdownMenu>
									</Dropdown>
								</div>
							</div>
							<div className='d-flex justify-content-between'>
								<div>
									<h6 className='fw-semibold text-black text-overflow-clamp-1'>
										{avatar.name}
									</h6>
									<small className='fw-normal text-overflow-clamp-1'>
										{avatar.headline}
									</small>
								</div>
								{avatar.preview_voice && (
									<div className='d-flex align-items-center justify-content-center rounded-2 text-center flex-shrink-0 bg-gray-100 w-32px h-32px'>
										<audio
											ref={(el) => {
												audioRefs.current[avatar.id] = el;
											}}
											onEnded={() =>
												setIsPlaying((prev) => ({
													...prev,
													[avatar.id]: false,
												}))
											}
											src={avatar.preview_voice}>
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
												isPlaying[avatar.id]
													? 'PauseCircleOutline'
													: 'PlayCircleOutline'
											}
											className='text-gray-600 w-20px h-20px p-0 m-0 cursor-pointer'
											onClick={(e) => {
												e.stopPropagation();
												handlePlayPause(avatar.id);
											}}
										/>
									</div>
								)}
							</div>
							<div className='d-flex flex-wrap gap-2'>
								{avatar.traits.slice(0, maxVisibleTraits).map((trait) => (
									<span
										key={trait}
										className='rounded-5 fw-normal bg-gray-100 fs-10px padding-top-4 padding-bottom-4 padding-left-12 padding-right-12'>
										{trait}
									</span>
								))}
								{avatar.traits.length > maxVisibleTraits && (
									<span className='rounded-5 fw-normal bg-gray-100 fs-10px padding-top-4 padding-bottom-4 padding-left-12 padding-right-12'>
										+{avatar.traits.length - maxVisibleTraits}
									</span>
								)}
							</div>
						</Card>
					</div>
				))}
			</div>
		</div>
	);
};

export default AvatarCardLayout;
