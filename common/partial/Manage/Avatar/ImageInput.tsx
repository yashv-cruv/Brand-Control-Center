/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable @next/next/no-img-element */
import FileUpload from '@components/post-onboard/FilesUpload';
import { createUseStyles } from 'react-jss';
import PlaceholderImage from '@assets/images/image-placeholder.png';
import { useManageAvatarStore } from '@providers/stores/Manage/avatar';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { COLORS } from '@styles/colors';

const useStyles = createUseStyles({
	imageContainer: {
		width: '136px',
		height: '136px',
	},
	imageBackground: {
		backgroundColor: 'rgba(0, 0, 0, 0.5)',
		transition: 'opacity 0.3s, visibility 0.3s',
	},
	imageContainerHover: {
		'&:hover $imageBackground': {
			opacity: 1,
			visibility: 'visible',
		},
	},
});

const ImageInput = ({
	formik,
	setImageCropper,
	setUploadedImage,
	uploadedImage,
	fieldDisabled,
}: any) => {
	const { track } = useRudderEvents();
	const styles = useStyles();
	const { faceDetectionError } = useManageAvatarStore();

	return (
		<div className='d-flex flex-column gap-4'>
			<div>
				<h5 className='fw-semibold mb-2'>
					Face <span className='text-danger'> *</span>
				</h5>
				<small className='text-gray-600 mb-3'>
					Upload a clear photo of yourself. This image will be used to create a lifelike
					avatar that mirrors your appearance.
				</small>
			</div>

			<div>
				{formik.values.profileUrl ? (
					<div
						className={`position-relative ${styles.imageContainer} ${styles.imageContainerHover}`}>
						<img
							src={formik.values.profileUrl}
							className='rounded-1 h-100 w-100'
							alt='Profile'
						/>

						{!fieldDisabled && (
							<div
								className={`position-absolute top-0 start-0 border-radius-12 w-100 h-100 text-white d-flex align-items-center justify-content-center opacity-0 visually-hidden cursor-pointer ${styles.imageBackground}`}>
								<div className='text-center'>
									{uploadedImage && (
										<>
											<span
												className='fw-medium'
												onClick={() => {
													setImageCropper(true);
												}}>
												Edit
											</span>
											<br />
										</>
									)}
									<span
										className='fw-medium'
										onClick={() => {
											formik.setFieldValue('profileUrl', '');
											setUploadedImage(null);
										}}>
										Remove
									</span>
								</div>
							</div>
						)}
					</div>
				) : (
					<FileUpload
						types={['png', 'jpg', 'jpeg']}
						maxFileSize={5.3}
						setUploadedFile={setUploadedImage}
						fieldDisabled
						onSuccess={() => {
							setImageCropper(true);
						}}>
						<div
							onClick={() => track('UploadFaceClicked', {})}
							className='bg-gray-100 rounded-1 cursor-pointer d-flex align-items-center justify-content-center text-gray-600 text-center'
							style={{
								width: `136px`,
								height: '136px',
								border: faceDetectionError
									? `1px solid ${COLORS.danger}`
									: `1px solid ${COLORS.gray500}`,
							}}>
							<img
								src={PlaceholderImage}
								className='h-48px w-48px'
								alt='placeholder'
							/>
						</div>
					</FileUpload>
				)}
				{faceDetectionError && <p className='text-danger mt-2'>{faceDetectionError}</p>}
				<div className='row mt-2 d-flex flex-column col-12'>
					<small className='text-gray-600'>
						File type:{' '}
						{['png', 'jpg', 'jpeg']?.map((item) => <span key={item}>.{item} </span>)}
					</small>
					<small className='text-gray-600'>File size: 5 MB max</small>
				</div>
			</div>
		</div>
	);
};

export default ImageInput;
