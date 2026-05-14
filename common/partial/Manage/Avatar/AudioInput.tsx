import Button from '@components/bootstrap/Button';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import Icon from '@components/icon/Icon';
import FileUpload from '@components/post-onboard/FilesUpload';
import { uploadAvatarAssetsAPI } from '@lib/api/avatar';
import { putImage } from '@lib/api/onbordingstep';
import { useManageAvatarStore } from '@providers/stores/Manage/avatar';
import { COLORS } from '@styles/colors';
import { useEffect, useState } from 'react';

const AudioInput = ({ formik, setUploadedAudio, uploadedAudio, fieldDisabled }: any) => {
	const [isLoading, setLoading] = useState(false);
	const { setAvatarAudioDetails, avatarImageDetails, existingAvatarDetails } =
		useManageAvatarStore();
	useEffect(() => {
		if (uploadedAudio) {
			const fileType = uploadedAudio.name.split('.').pop();
			setLoading(true);

			const payload = {
				extensions: [`${fileType}`],
			};
			if (existingAvatarDetails) {
				Object.assign(payload, { avatar_id: existingAvatarDetails.avatar_id });
			}
			if (avatarImageDetails && !existingAvatarDetails) {
				Object.assign(payload, { avatar_id: avatarImageDetails.avatar_id });
			}

			uploadAvatarAssetsAPI(payload)
				.then((res: any) => {
					setAvatarAudioDetails(res.data[0]);
					const url = res.data[0].presigned_url;
					putImage(uploadedAudio, url)
						.then(() => {
							const cleanUrl = new URL(url).origin + new URL(url).pathname;
							formik.setFieldValue('voiceUrl', cleanUrl);
						})
						.catch((err) => {
							console.error('Upload failed', err);
							showNotification(
								'Oops, something went wrong!',
								'Failed to upload avatar audio',
							);
						})
						.finally(() => setLoading(false));
				})
				.catch((err: any) => {
					const errorCode = err.response?.data?.code;
					if (errorCode === '1003') {
						showNotification(
							'Oops, something went wrong!',
							'Failed to upload avatar image',
						);
					}
				});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [uploadedAudio, setAvatarAudioDetails]);

	return (
		<div className='d-flex flex-column gap-4'>
			<div>
				<h5 className='fw-semibold mb-2'>
					Voice <span className='text-danger'> *</span>
				</h5>
				<small className='text-gray-600'>
					Upload a file with your voice reading a few phrases to generate a voice for your
					avatar that sounds just like you.
				</small>
			</div>
			<FormGroup
				id='voiceName'
				label='Voice Name'
				style={{
					width: `288px`,
				}}
				charLength={24}
				currentCharLength={formik?.values?.voiceName?.length}
				isRequired>
				<Input
					type='text'
					id='voiceName'
					onChange={formik.handleChange}
					onBlur={formik.handleBlur}
					value={formik.values.voiceName}
					isValid={formik.isValid}
					isTouched={formik.touched.voiceName}
					invalidFeedback={formik.errors.voiceName}
					placeholder='Enter Voice Name'
					disabled={fieldDisabled}
				/>
				<small className='text-gray-600 mt-2'>Language: English (United States)</small>
			</FormGroup>

			<div>
				{formik?.values.voiceUrl ? (
					<div
						className='rounded-1 px-3 d-flex align-items-center justify-content-between text-gray-600'
						style={{
							width: `288px`,
							height: '50px',
							border:
								existingAvatarDetails?.error.voice && !uploadedAudio
									? `1px solid ${COLORS.danger}`
									: `1px solid ${COLORS.gray500}`,
						}}>
						<div className='d-flex align-items-center gap-3'>
							<Icon icon='PlayCircleOutline' className='flex-shrink-0' size='lg' />
							<div
								className='d-flex flex-column'
								style={{
									maxWidth: '150px',
								}}>
								<span className='fw-normal text-black'>Voice 1</span>
								<small className='text-overflow-clamp-1'>
									{existingAvatarDetails?.assets[1]?.metadata.voice_file_name &&
									!uploadedAudio
										? existingAvatarDetails?.assets[1]?.metadata.voice_file_name
										: uploadedAudio?.name}
								</small>
							</div>
						</div>
						<Button
							icon='DeleteOutline'
							color='light'
							isLink
							type='button'
							shadow='none'
							isDisable={fieldDisabled}
							onClick={() => {
								formik.setFieldValue('voiceUrl', '');
								setUploadedAudio(null);
							}}
						/>
					</div>
				) : (
					<FileUpload
						types={['wav', 'mp3', 'mp4']}
						maxFileSize={50}
						fieldDisabled
						setUploadedFile={setUploadedAudio}>
						<div
							className='bg-gray-100 rounded-1 cursor-pointer d-flex align-items-center justify-content-center text-gray-600 text-center'
							style={{
								width: `288px`,
								height: '50px',
								border:
									existingAvatarDetails?.error.voice && !uploadedAudio
										? `1px solid ${COLORS.danger}`
										: `1px solid ${COLORS.gray500}`,
							}}>
							<div>
								<Icon icon='Upload' size='lg' />
								<span className='fw-normal'>
									{isLoading ? (
										<>
											Uploading <Spinner isSmall />
										</>
									) : (
										'Upload'
									)}
								</span>
								<br />
								<small className='fw-normal text-gray-500'>
									upload audio of min 5 sec
								</small>
							</div>
						</div>
					</FileUpload>
				)}
				{existingAvatarDetails?.error.voice && !uploadedAudio && (
					<p className='text-danger mt-2'>{existingAvatarDetails?.error.voice}</p>
				)}
				<div className='row mt-2 d-flex flex-column col-12'>
					<small className='text-gray-600'>
						File type:{' '}
						{['wav', 'mp3', 'mp4']?.map((item) => <span key={item}>.{item} </span>)}
					</small>
					<small className='text-gray-600'>File size: 50 MB max</small>
				</div>
			</div>
		</div>
	);
};

export default AudioInput;
