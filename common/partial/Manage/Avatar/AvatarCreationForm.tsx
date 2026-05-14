/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react';
import * as Yup from 'yup';
import Card, { CardBody, CardFooter } from '@components/bootstrap/Card';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import { useFormik } from 'formik';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Textarea from '@components/bootstrap/forms/Textarea';
import Button from '@components/bootstrap/Button';
import { createAvatarAPI, getAvatarDetailsAPI, updateAvatarDetailsAPI } from '@lib/api/avatar';
import showNotification from '@components/extras/showNotification';
import { useOptionsStore } from '@providers/store';
import { useManageAvatarStore } from '@providers/stores/Manage/avatar';
import Spinner from '@components/bootstrap/Spinner';
import AvatarActionModal from '@common/partial/Manage/Avatar/AvatarActionModal';
import { useRouter } from 'next/router';
import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';
import { usePathname } from 'next/navigation';
import { traits } from '@type/pages/avatar-type';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import ImageCropperModal from './ImageCropperModal';
import PreviewCard from './PreviewCard';
import AudioInput from './AudioInput';
import ImageInput from './ImageInput';

const AvatarCreationForm = () => {
	const { track } = useRudderEvents();
	const router = useRouter();
	const pathname = usePathname();
	const avatarId = pathname.split('/').pop();
	const [uploadedAudio, setUploadedAudio] = useState<any>(null);
	const [uploadedImage, setUploadedImage] = useState<any>(null);
	const [imageCropper, setImageCropper] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [isInitialLoading, setIsInitialLoading] = useState(false);
	const [fieldDisabled, setFieldDisabled] = useState(false);
	const [isNotificationClosed, setIsNotificationClosed] = useState(false);
	// const [hasChanged, setHasChanges] = useState(false);
	const {
		avatarImageDetails,
		avatarAudioDetails,
		setExistingAvatarDetails,
		existingAvatarDetails,
	} = useManageAvatarStore();
	const brandId = useOptionsStore().brand?.brand_id;

	const validationSchema = Yup.object({
		activeStatus: Yup.boolean(),
		avatarName: Yup.string()
			.required('Required')
			.max(24, 'Avatar Name is too long')
			.test('not-only-spaces', 'Invalid name', (value: string) => value?.trim() !== ''),
		headline: Yup.string()
			.required('Required')
			.max(80, 'Headline is too long')
			.test('not-only-spaces', 'Invalid headline', (value: string) => value?.trim() !== ''),
		expertise: Yup.string()
			.required('Required')
			.max(150, 'Expertise is too long')
			.test('not-only-spaces', 'Invalid expertise', (value: string) => value?.trim() !== ''),
		gender: Yup.string().required('Required'),
		personaTraits: Yup.array(Yup.string())
			.min(1, 'At least one persona trait must be selected')
			.required('Required'),
		profileUrl: Yup.string().required('Required'),
		voiceName: Yup.string()
			.required('Required')
			.max(24, 'Voice Name is too long')
			.test('not-only-spaces', 'Invalid voice Name', (value: string) => value?.trim() !== ''),
		voiceUrl: Yup.string().required('Required'),
	});

	const initialValues = {
		activeStatus: existingAvatarDetails?.is_active ?? false,
		avatarName: existingAvatarDetails?.persona.name ?? '',
		headline: existingAvatarDetails?.persona.headline ?? '',
		expertise: existingAvatarDetails?.persona.expertise ?? '',
		gender: existingAvatarDetails?.persona.gender ?? '',
		personaTraits: existingAvatarDetails?.persona?.traits.split(', ') ?? [],
		profileUrl: existingAvatarDetails?.assets[0]?.public_url ?? '',
		voiceName: existingAvatarDetails?.assets[1]?.asset_name ?? '',
		voiceUrl: existingAvatarDetails?.assets[1]?.public_url ?? '',
	};

	const formik = useFormik({
		initialValues,
		validationSchema,
		validateOnChange: true,
		validateOnMount: true,
		validateOnBlur: true,
		enableReinitialize: true,
		onSubmit: (values) => {
			setIsLoading(true);
			const traitsString = values.personaTraits.join(', ');

			if (avatarId !== 'newavatar') {
				const data = [];
				// eslint-disable-next-line @typescript-eslint/naming-convention
				const delete_assets = [];

				if (avatarImageDetails) {
					data.push({
						asset_id: avatarImageDetails.asset_id,
						asset_type: avatarImageDetails.asset_type,
						asset_name: 'image',
						mimetype: avatarImageDetails.mimetype,
						media_key: avatarImageDetails.media_key,
						metadata: {},
					});

					delete_assets.push(existingAvatarDetails?.assets[0].asset_id);
				}

				if (avatarAudioDetails) {
					data.push({
						asset_id: avatarAudioDetails.asset_id,
						asset_type: avatarAudioDetails.asset_type,
						asset_name: values.voiceName,
						mimetype: avatarAudioDetails.mimetype,
						media_key: avatarAudioDetails.media_key,
						metadata: {
							voice_file_name: uploadedAudio.name,
						},
					});

					delete_assets.push(existingAvatarDetails?.assets[1].asset_id);
				}

				const payload = {
					brand_id: brandId,
					id: avatarId,
					name: values.avatarName,
					headline: values.headline,
					expertise: values.expertise,
					traits: traitsString,
					gender: values.gender,
					voice_name: values.voiceName,
					...(data.length > 0 ? { data } : {}),
					...(delete_assets.length > 0 ? { delete_assets } : {}),
				};

				updateAvatarDetailsAPI(payload)
					.then(() => {
						// Todo: Change path for this once this module is enabled for user
						router.push('/manage/avatar');
						showNotification('Avatar updated successfully', '');
						setIsNotificationClosed(true);
					})
					.catch((err: any) => {
						const errorCode = err.response?.data?.code;
						if (errorCode === '1003') {
							showNotification(
								'Oops, something went wrong!',
								'Failed to update avatar',
							);
						}
					})
					.finally(() => setIsLoading(false));
			} else {
				createAvatarAPI({
					brand_id: brandId,
					avatar_id: avatarImageDetails?.avatar_id,
					is_active: values.activeStatus,
					persona: {
						name: values.avatarName,
						headline: values.headline,
						expertise: values.expertise,
						traits: traitsString,
						gender: values.gender,
					},
					data: [
						{
							asset_id: avatarImageDetails?.asset_id,
							asset_type: avatarImageDetails?.asset_type,
							asset_name: 'image',
							mimetype: avatarImageDetails?.mimetype,
							media_key: avatarImageDetails?.media_key,
							metadata: {},
						},
						{
							asset_id: avatarAudioDetails?.asset_id,
							asset_type: avatarAudioDetails?.asset_type,
							asset_name: values.voiceName,
							mimetype: avatarAudioDetails?.mimetype,
							media_key: avatarAudioDetails?.media_key,
							metadata: {
								voice_file_name: uploadedAudio.name,
							},
						},
					],
				})
					.then(() => {
						// Todo: Change path for this once this module is enabled for user
						router.push('/manage/avatar');
						showNotification('Avatar creation process initiated.', '');
						track('AvatarCreated', {
							avatar_name: values.avatarName,
							headline: values.headline,
							expertise: values.expertise,
							gender: values.gender,
							persona_traits: traitsString,
							face: avatarImageDetails?.presigned_url,
							voice_name: values.voiceName,
							upload_audio: uploadedAudio.name,
							status: values.activeStatus,
						});
					})
					.catch((err: any) => {
						const errorCode = err.response?.data?.code;
						if (errorCode === '1003') {
							showNotification(
								'Oops, something went wrong!',
								'Failed to create avatar',
							);
						}
					})
					.finally(() => setIsLoading(false));
			}
		},
	});

	const handleTraitChange = (event: any) => {
		const { value, checked } = event.target;
		if (checked) {
			formik.setFieldValue('personaTraits', [...formik.values.personaTraits, value]);
		} else {
			formik.setFieldValue(
				'personaTraits',
				formik.values.personaTraits.filter((trait) => trait !== value),
			);
		}
	};

	useEffect(() => {
		if (avatarId !== 'newavatar') {
			setIsInitialLoading(true);
			getAvatarDetailsAPI({
				brand_id: brandId,
				id: avatarId,
			})
				.then((res: any) => {
					setExistingAvatarDetails(res.data);
					if (Object.values(res.data.stage_status).includes('processing')) {
						setFieldDisabled(true);
					}
				})
				.catch((err: any) => {
					const errorCode = err.response?.data?.code;
					if (errorCode === '1003') {
						showNotification('Oops, something went wrong!', 'Failed to create avatar');
					}
				})
				.finally(() => setIsInitialLoading(false));
		}
	}, [avatarId, brandId, setExistingAvatarDetails]);

	return (
		<div className='h-100'>
			{existingAvatarDetails && (
				<>
					{(Object.values(existingAvatarDetails.stage_status).includes('pending') ||
						Object.values(existingAvatarDetails.stage_status).includes('processing')) &&
						!existingAvatarDetails.error?.voice && (
							<Alert className='text-black' color='warning' isLight borderWidth={0}>
								<div className='row w-100 m-0'>
									<div className='col-auto d-flex align-items-center'>
										<Icon icon='AutoFixHigh' size='3x' color='warning' />
									</div>
									<div className='col'>
										<p className='fw-semibold fs-6 m-0'>
											Processing of your avatar creation is underway..
										</p>
										<p className='m-0 small'>
											Please come back in a few hours.
										</p>
									</div>
								</div>
							</Alert>
						)}

					{!isNotificationClosed && existingAvatarDetails.error?.voice && (
						<Alert className='text-black' color='danger' isLight borderWidth={0}>
							<div className='row w-100 m-0'>
								<div className='col-auto d-flex align-items-center'>
									<Icon icon='info' size='2x' color='danger' />
								</div>
								<div className='col p-0 d-flex align-items-center w-100 justify-content-between'>
									<p className='m-0'>{existingAvatarDetails.error.voice}</p>
									<Icon
										icon='Close'
										size='2x'
										className='text-gray-600 cursor-pointer'
										onClick={() => setIsNotificationClosed(true)}
									/>
								</div>
							</div>
						</Alert>
					)}
				</>
			)}

			<ImageCropperModal
				isOpen={imageCropper}
				setIsOpen={setImageCropper}
				uploadedImage={uploadedImage}
				formik={formik}
			/>
			<AvatarActionModal AvatarDetails={formik} />
			<div className='row h-100'>
				<div className='col-3'>
					<PreviewCard formik={formik} uploadedAudio={uploadedAudio} />
				</div>
				<div className='col-9'>
					{isInitialLoading ? (
						<div className='text-center'>
							<div className='mt-5'>
								<Spinner />
							</div>
						</div>
					) : (
						<Card className='rounded-4' stretch>
							<CardBody isScrollable>
								<div className='d-flex flex-column gap-4'>
									<div className='d-flex align-items-center justify-content-between'>
										<h5 className='fw-semibold'>Basic Details</h5>
										<div className='d-flex align-items-center gap-2'>
											<span>
												{formik.values.activeStatus ? 'Active' : 'Inactive'}
											</span>
											<FormGroup id='activeStatus'>
												<Checks
													type='switch'
													className='w-36px h-20px'
													onChange={formik.handleChange}
													checked={formik.values.activeStatus}
													disabled={fieldDisabled}
													onClick={() => {
														if (formik.values.activeStatus) {
															track('SetAsActiveCancelled');
														} else {
															track('AvatarActivated');
														}
													}}
												/>
											</FormGroup>
										</div>
									</div>

									<FormGroup
										id='avatarName'
										label='Avatar Name'
										charLength={24}
										currentCharLength={formik?.values?.avatarName?.length}
										isRequired>
										<Input
											type='text'
											onChange={formik.handleChange}
											onBlur={formik.handleBlur}
											value={formik.values.avatarName}
											isValid={formik.isValid}
											isTouched={formik.touched.avatarName}
											invalidFeedback={formik.errors.avatarName}
											placeholder='Enter Avatar Name'
											disabled={fieldDisabled}
										/>
									</FormGroup>

									<FormGroup
										id='headline'
										label='Headline'
										charLength={80}
										currentCharLength={formik?.values?.headline?.length}
										isRequired>
										<Input
											type='text'
											onChange={formik.handleChange}
											onBlur={formik.handleBlur}
											value={formik.values.headline}
											isValid={formik.isValid}
											isTouched={formik.touched.headline}
											invalidFeedback={formik.errors.headline}
											placeholder='The Maestro at Genuin Inc, Steering the Ship of Data Innovation'
											disabled={fieldDisabled}
										/>
									</FormGroup>

									<FormGroup
										id='expertise'
										label='Expertise'
										charLength={150}
										currentCharLength={formik?.values?.expertise?.length}
										isRequired>
										<Textarea
											onChange={formik.handleChange}
											onBlur={formik.handleBlur}
											value={formik.values.expertise}
											isValid={formik.isValid}
											isTouched={formik.touched.expertise}
											invalidFeedback={formik.errors.expertise}
											placeholder='Data science, Machine learning, EdTech, AdTech, Data Product Officer, leadership'
											disabled={fieldDisabled}
										/>
									</FormGroup>

									<hr className='m-0' />

									<div>
										<h5 className='fw-semibold mb-3'>
											Gender <span className='text-danger'> *</span>
										</h5>
										<ChecksGroup
											isValid={formik.isValid}
											isTouched={formik.touched.gender}
											invalidFeedback={formik.errors.gender}>
											<Checks
												type='radio'
												id='male'
												label='Male'
												name='gender'
												value='male'
												onChange={formik.handleChange}
												checked={formik.values.gender}
												isInline
												disabled={fieldDisabled}
											/>
											<Checks
												type='radio'
												id='female'
												label='Female'
												name='gender'
												value='female'
												onChange={formik.handleChange}
												checked={formik.values.gender}
												isInline
												disabled={fieldDisabled}
											/>
										</ChecksGroup>
									</div>

									<hr className='m-0' />

									<div>
										<h5 className='fw-semibold mb-3'>
											Persona Traits <span className='text-danger'> *</span>
										</h5>
										<ChecksGroup
											isValid={formik.isValid}
											isTouched={!!formik.touched.personaTraits}
											invalidFeedback={
												(formik.errors.personaTraits?.[0] as string) ||
												undefined
											}>
											<div className='row p-0 m-0'>
												{traits.map((trait, index) => (
													<div className='col-3 p-0' key={trait}>
														<label
															className={`d-block bg-white border border-1 ps-3 p-2 m-2 rounded-1 ${
																formik.values.personaTraits.includes(
																	trait,
																)
																	? 'border-primary'
																	: 'border-gray-300'
															}`}
															htmlFor={`trait-${index}`}>
															<Checks
																type='checkbox'
																id={`trait-${index}`}
																label={trait}
																name='personaTraits'
																value={trait}
																onChange={handleTraitChange}
																checked={formik.values.personaTraits.includes(
																	trait,
																)}
																isInline
																disabled={fieldDisabled}
															/>
														</label>
													</div>
												))}
											</div>
										</ChecksGroup>
									</div>

									<hr className='m-0' />

									<ImageInput
										formik={formik}
										setImageCropper={setImageCropper}
										setUploadedImage={setUploadedImage}
										uploadedImage={uploadedImage}
										fieldDisabled={fieldDisabled}
									/>

									<hr className='m-0' />

									<AudioInput
										formik={formik}
										setUploadedAudio={setUploadedAudio}
										uploadedAudio={uploadedAudio}
										fieldDisabled={fieldDisabled}
									/>
								</div>
							</CardBody>
							<CardFooter className='d-flex justify-content-end'>
								<Button
									color='primary'
									onClick={() => {
										formik.handleSubmit();
									}}
									isDisable={
										!formik.isValid ||
										!formik.dirty ||
										isLoading ||
										fieldDisabled
									}>
									{/* eslint-disable-next-line no-nested-ternary */}
									{isLoading ? (
										<Spinner isSmall />
									) : avatarId !== 'newavatar' ? (
										'Save'
									) : (
										'Create'
									)}
								</Button>
							</CardFooter>
						</Card>
					)}
				</div>
			</div>
		</div>
	);
};

export default AvatarCreationForm;
