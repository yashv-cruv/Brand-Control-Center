import React, { FC, useCallback, useEffect, useState } from 'react';
import { FormikProps, useFormik } from 'formik';
import * as Yup from 'yup';
import Button from '@components/bootstrap/Button';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Textarea from '@components/bootstrap/forms/Textarea';
import CustomChecks, { ChecksGroup } from '@components/bootstrap/forms/CustomChecks';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import ImageUploader from '@components/BrandProfileImage';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { useOptionsStore } from '@providers/store';
import { signedUrlAPI } from '@lib/api/onbordingstep';
import { debouncedHandleValidate } from '@common/partial/Manage/Communities/api';
import AiImageGenerator from '@common/partial/Manage/Communities/AiImageGenerator';
import SwitchCommunityModal from '@common/partial/Manage/Communities/SwitchCommunityModal';
import { getCurateCommunityDetails, updateCurateCommunityDetails } from '@lib/api/curate-post';
import { useModal } from '../../../../context/modalHandlerContext';
import { splitStringByHash } from '../../../../helpers/helpers';

type FormValues = {
	name: string;
	handle: string;
	description: string;
	type: string;
	whoCanCreateLoops: string;
};

type SocialLinks = {
	reddit: string;
	discord: string;
	linkedin: string;
	instagram: string;
	twitter: string;
	custom_url: string;
};

type DestinationBrand = {
	brand_id: number;
	name: string;
	subdomain: string | null;
	logo: string;
};

type CommunityData = {
	id: string;
	name: string;
	handle: string;
	description: string;
	slug: string;
	is_new: boolean;
	banner_image: string | null;
	action_id: number | null;
	access_type_id: number | null;
	actions?: { action_id: number; access_type_id: number }[];
	reviewer_email: string | null;
	social_links: SocialLinks;
	profile_image: string;
	destination_brand: DestinationBrand;
	type: number;
};

type UpdateCommunityDrawerProps = {
	communityId: string;
	onUpdateSuccess?: (updatedData: {
		name: string;
		handle: string;
		description: string;
		profile_image: string;
	}) => void;
};

const UpdateCommunityDrawer: FC<UpdateCommunityDrawerProps> = ({
	communityId,
	onUpdateSuccess,
}) => {
	const { modalState, closeModal } = useModal();
	const brandName = useOptionsStore?.getState().brand?.name;

	const [bannerImgFile, setBannerImgFile] = useState<File | undefined>();
	const [bannerPreview, setBannerPreview] = useState<string>('');
	const [isBannerChanged, setIsBannerChanged] = useState(false);

	const [communityImgFile, setCommunityImgFile] = useState<File | undefined>();
	const [communityImgPreview, setCommunityImgPreview] = useState<string>('');
	const [isDpChanged, setIsDpChanged] = useState(false);

	const [isCropModalOpen, setIsCropModalOpen] = useState(false);
	const [isValidating, setIsValidating] = useState(false);

	const [isFetching, setIsFetching] = useState(true);
	const [communityDetails, setCommunityDetails] = useState<CommunityData | null>(null);

	const [isCommunityTypeSwitch, setIsCommunityTypeSwitch] = useState(false);

	const { track } = useRudderEvents();

	const validationSchema = Yup.object({
		name: Yup.string()
			.required('Required')
			.min(3, 'Community name must be at least 3 characters long')
			.max(40, 'Name is too long')
			.test('not-only-spaces', 'Invalid name', (value: string) => value?.trim() !== ''),
		handle: Yup.string()
			.required('Required')
			.min(3, 'Handle should have atleast 3 characters')
			.max(40, 'Handle is too long')
			.test('not-only-spaces', 'Invalid handle', (value: string) => !/\s/.test(value)),
		description: Yup.string()
			.required('Required')
			.max(300, 'Purpose is too long')
			.test('not-only-spaces', 'Invalid purpose', (value: string) => value?.trim() !== ''),
	});

	// Formik form setup account
	const formik: FormikProps<FormValues> = useFormik({
		enableReinitialize: true,
		initialValues: {
			name: communityDetails?.name ?? '',
			handle: communityDetails?.handle ?? '',
			description: communityDetails?.description ?? '',
			type: String(communityDetails?.type ?? '1'),
			whoCanCreateLoops: String(
				communityDetails?.actions?.[0]?.access_type_id ??
					communityDetails?.access_type_id ??
					'1',
			),
		},
		validationSchema,
		validateOnChange: true,
		validateOnMount: true,
		validateOnBlur: false,
		onSubmit: (
			{ name, handle, description, type, whoCanCreateLoops }: FormValues,
			{ setSubmitting },
		) => {
			const payload = {
				id: communityId,
				...(isDpChanged && { dp: communityImgFile?.name || null }),
				...(isBannerChanged && { banner: bannerImgFile?.name || null }),
				name: name.trim(),
				handle: handle.trim(),
				description: description.trim(),
				type: Number(type),
				actions: [
					{
						action_id: Number(type),
						access_type_id: Number(whoCanCreateLoops),
					},
				],
				tags: splitStringByHash(description.trim()),
			};
			setSubmitting(true);
			updateCurateCommunityDetails(payload)
				.then((data) => {
					if (data.code === 200) {
						showNotification('Success', 'Community details updated successfully');
						setIsBannerChanged(false);
						setIsDpChanged(false);
						// Call the callback with updated data
						onUpdateSuccess?.({
							name: name.trim(),
							handle: handle.trim(),
							description: description.trim(),
							profile_image:
								isDpChanged && communityImgFile?.name
									? `${process.env.NEXT_PUBLIC_MEDIA_URL}/uploads/profile_images/community/${communityImgFile.name}`
									: communityImgPreview,
						});
						// eslint-disable-next-line @typescript-eslint/no-use-before-define
						onClose();
					}
				})
				.catch((error) => {
					showNotification('Error', 'Oops, something went wrong!');
					console.error('UPDATE COMMUNITY ERROR::', error);
				})
				.finally(() => setSubmitting(false));
		},
	});

	const onClose = () => {
		formik.handleReset();
		setBannerImgFile(undefined);
		setBannerPreview('');
		setCommunityImgFile(undefined);
		setCommunityImgPreview('');
		setIsBannerChanged(false);
		setIsDpChanged(false);
		closeModal();
	};

	const validateCommunityHandle = (val: string) => {
		debouncedHandleValidate({ val, formik, setIsValidating });
	};

	const handleCommunityAiBanner = async (file: File): Promise<void> => {
		try {
			setBannerImgFile(file);
			setIsBannerChanged(true);
			await signedUrlAPI(`uploads/community/banner/${file.name}`, file);

			const reader = new FileReader();
			reader.onload = () => {
				setBannerPreview(reader.result as any);
			};
			reader.readAsDataURL(file);
		} catch (error) {
			console.error('Error handling AI banner:', error);
		}
	};

	const handleCommunityAiDP = async (file: File): Promise<void> => {
		try {
			setCommunityImgFile(file);
			setIsDpChanged(true);
			await signedUrlAPI(`uploads/profile_images/community/${file.name}`, file);

			const reader = new FileReader();
			reader.onload = () => {
				setCommunityImgPreview(reader.result as any);
			};
			reader.readAsDataURL(file);
		} catch (error) {
			console.error('Error handling AI profile image:', error);
		}
	};

	const fetchCommunityDetails = useCallback(() => {
		setIsFetching(true);
		getCurateCommunityDetails({ community_uuid: communityId })
			.then((data) => {
				if (data.code === 200) {
					setCommunityDetails(data.data);

					// Set Formik values with fetched data
					formik.setValues({
						name: data.data.name || '',
						handle: data.data.handle || '',
						description: data.data.description || '',
						type: String(data.data.type || '1'),
						whoCanCreateLoops: String(
							data.data.actions?.[0]?.access_type_id ??
								data.data.access_type_id ??
								'1',
						),
					});

					// Set preview images if they exist
					if (data.data.profile_image) {
						setCommunityImgPreview(data.data.profile_image);
					}
					if (data.data.banner_image) {
						setBannerPreview(data.data.banner_image);
					}
				}
			})
			.catch((error) => {
				console.error('Error fetching community details:', error);
				setCommunityDetails(null);
			})
			.finally(() => setIsFetching(false));
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [communityId]);

	useEffect(() => {
		if (modalState.isOpen && modalState.type === 'update-community') fetchCommunityDetails();
	}, [fetchCommunityDetails, modalState.isOpen, modalState.type]);

	return (
		<>
			<SwitchCommunityModal
				type={formik.values.type === '1' ? 2 : 1}
				isOpen={isCommunityTypeSwitch}
				setIsOpen={setIsCommunityTypeSwitch}
				onSwitch={(type: number) => {
					formik.setFieldValue('type', String(type));

					if (String(type) === '2') {
						formik.setFieldValue(
							'whoCanCreateLoops',
							formik.values.whoCanCreateLoops === '3' ? '1' : '3',
						);
					}

					if (String(type) === '1') {
						formik.setFieldValue(
							'whoCanCreateLoops',
							formik.values.whoCanCreateLoops === '1' ? '3' : '1',
						);
					}
				}}
			/>

			<OffCanvas
				setOpen={(isOpen) => {
					if (!isOpen) onClose();
				}}
				isOpen={modalState.isOpen && modalState.type === 'update-community'}
				titleId='createCommunity'
				isBackdrop={!isCropModalOpen}
				placement='end'>
				<OffCanvasHeader
					setOpen={(e: boolean) => {
						if (!e) onClose();
					}}>
					<OffCanvasTitle id='createCommunity' className='fw-semibold text-gray-900'>
						Edit Community
					</OffCanvasTitle>
				</OffCanvasHeader>
				<OffCanvasBody>
					{isFetching ? (
						<div className='h-100 d-flex align-items-center justify-content-center'>
							<Spinner color='info' />
						</div>
					) : (
						<>
							{/* COMMUNITY LOGO & BANNER */}
							<div className='row mb-5'>
								<div className='position-relative mb-5'>
									<div className='col-auto'>
										<div className='position-relative'>
											<Button
												onClick={() => track('UploadBannerClicked', {})}
												className='p-0 w-100'>
												<ImageUploader
													imgPath={bannerPreview}
													onFileCropImg={(file: File) => {
														setBannerImgFile(file);
														setIsBannerChanged(true);
													}}
													onRemove={() => {
														setBannerImgFile(undefined);
														setIsBannerChanged(true);
													}}
													width='100%'
													height='100px'
													radius='8px'
													zIndex={3}
													overlay
													aspectRatio={5 / 1}
													fileName='communityBanner'
													modalTitle='Community Banner'
													isModalOpen
													themeColor='gray'
													placeholderText='Upload a banner'
													isCropModalOpen={setIsCropModalOpen}
													errorPlacement='right'
													maxSizeMB={3}
													isOnlyEdit={!!bannerImgFile?.name}
												/>
											</Button>
										</div>
									</div>

									<div
										className='col-auto position-absolute'
										style={{
											bottom: '-50px',
											left: '25px',
											zIndex: 5,
										}}>
										<div className='position-relative'>
											<Button
												onClick={() => track('UploadLogoClicked', {})}
												className='p-0'>
												<ImageUploader
													imgPath={communityImgPreview}
													overlay
													overlayRadius='50%'
													onFileCropImg={(file: any) => {
														setCommunityImgFile(file);
														setIsDpChanged(true);
														track('LogoUploaded', {});
													}}
													onRemove={() => {
														setCommunityImgFile(undefined);
														setIsDpChanged(true);
													}}
													fileName='communityProfile'
													modalTitle='Community Image'
													isModalOpen
													aspectRatio={1 / 1}
													themeColor='light'
													maxSizeMB={5}
													isCropModalOpen={setIsCropModalOpen}
													isOnlyEdit={!!communityImgFile?.name}
												/>
											</Button>
											<div
												className='position-absolute end-0 bottom-0'
												style={{ zIndex: 9 }}>
												<AiImageGenerator
													height={512}
													width={512}
													onImageGenerated={handleCommunityAiDP}
													btnId='gen-comm-dp-btn'
												/>
											</div>
										</div>
									</div>
									<div
										className='position-absolute'
										style={{
											bottom: '5px',
											right: '15px',
											zIndex: 10,
										}}>
										<AiImageGenerator
											height={384}
											width={1920}
											onImageGenerated={handleCommunityAiBanner}
											btnId='gen-comm-banner-btn'
										/>
									</div>
								</div>
							</div>

							{/* COMMUNITY NAME, HANDLE & PURPOSE */}
							<div className='row'>
								<div className='col-12 mb-4'>
									<FormGroup
										className='small'
										id='name'
										label='Community Name'
										currentCharLength={formik.values.name.length}
										charLength={40}
										isRequired>
										<Input
											onChange={formik.handleChange}
											onBlur={formik.handleBlur}
											value={formik.values.name}
											isValid={formik.isValid}
											isTouched={formik.touched.name}
											invalidFeedback={formik.errors.name}
											validFeedback='Looks good!'
											placeholder='Enter community name'
										/>
									</FormGroup>
									<small className='text-muted m-0 '>
										Help people find your community by using a name.
									</small>
								</div>
								<div className='col-12 mb-4'>
									<FormGroup
										className='small'
										label='Community Handle'
										currentCharLength={formik.values.handle?.length || 0}
										charLength={40}
										isRequired>
										<Input
											id='handle'
											onChange={(e: React.FocusEvent<HTMLInputElement>) => {
												formik.setFieldTouched('handle', false);
												formik.handleChange(e);
												validateCommunityHandle(e.target.value);
											}}
											value={formik.values.handle}
											isValid={formik.isValid}
											isTouched={formik.touched.handle}
											invalidFeedback={formik.errors.handle}
											validFeedback='Looks good!'
											placeholder='Enter community handle'
										/>
									</FormGroup>
								</div>
								<div className='col-12'>
									<FormGroup
										id='description'
										label='Purpose of this community'
										className='small'
										currentCharLength={formik.values.description.length}
										charLength={300}
										isRequired>
										<Textarea
											onChange={formik.handleChange}
											onBlur={formik.handleBlur}
											value={formik.values.description}
											isValid={formik.isValid}
											isTouched={formik.touched.description}
											invalidFeedback={formik.errors.description}
											validFeedback='Looks good!'
											placeholder='Enter purpose of this community'
										/>
									</FormGroup>
								</div>
							</div>

							<div className='row'>
								<div className='col-12 my-2'>
									<hr />
								</div>
							</div>

							{/* COMMUNITY TYPE */}
							<div className='row'>
								<div className='col-12 mb-1'>
									<p className='fw-semibold text-gray-900'>Community Type</p>
								</div>
								<div className='col-12'>
									<ChecksGroup
										isValid={formik.isValid}
										isTouched={formik.touched.type}
										invalidFeedback={formik.errors.type}>
										<div className='mb-4'>
											<CustomChecks
												type='radio'
												label='Public'
												name='type'
												value='1'
												// onChange={(e) => {
												// 	formik.handleChange(e);
												// 	formik.setFieldValue(
												// 		'whoCanCreateLoops',
												// 		formik.values.whoCanCreateLoops === '3'
												// 			? '1'
												// 			: '3',
												// 	);
												// }}
												onChange={() => setIsCommunityTypeSwitch(true)}
												checked={formik.values.type}
												icon='LockOpenOutline'
												description={`Your community and posts can be seen by anyone, even if they don't have an account on ${brandName}.`}
												onClick={() => track('PublicCommunityType', {})}
											/>
										</div>

										<CustomChecks
											type='radio'
											label='Private'
											name='type'
											value='2'
											// onChange={(e) => {
											// 	formik.handleChange(e);
											// 	formik.setFieldValue(
											// 		'whoCanCreateLoops',
											// 		formik.values.whoCanCreateLoops === '1'
											// 			? '3'
											// 			: '1',
											// 	);
											// }}
											onChange={() => setIsCommunityTypeSwitch(true)}
											checked={formik.values.type}
											icon='LockOutline'
											description='Only people you approve can see and participate in this community.'
											onClick={() => track('PrivateCommunityType', {})}
										/>
									</ChecksGroup>
								</div>
							</div>

							<div className='row'>
								<div className='col-12 my-2'>
									<hr />
								</div>
							</div>

							{/* WHO CAN CREATE LOOPS */}
							<div className='row'>
								<div className='col-12 mb-1'>
									<p className='fw-semibold text-gray-900'>
										Who can create Groups
									</p>
								</div>
								<div className='col-12'>
									<ChecksGroup
										isValid={formik.isValid}
										isTouched={formik.touched.whoCanCreateLoops}
										invalidFeedback={formik.errors.whoCanCreateLoops}>
										<div className='mb-4'>
											<CustomChecks
												type='radio'
												label='All community members'
												name='whoCanCreateLoops'
												value={formik.values.type === '1' ? '1' : '3'}
												onChange={formik.handleChange}
												checked={formik.values.whoCanCreateLoops}
												icon='GroupsOutline'
												description='All members can create new Groups.'
												onClick={() => track('CreateLoopAllMembers', {})}
											/>
										</div>
										<CustomChecks
											type='radio'
											label='Admins'
											name='whoCanCreateLoops'
											value={formik.values.type === '1' ? '2' : '4'}
											onChange={formik.handleChange}
											checked={formik.values.whoCanCreateLoops}
											icon='Moderators'
											description='Only Admins can create new Groups.'
											onClick={() => track('CreateLoopModerators', {})}
										/>
									</ChecksGroup>
								</div>
							</div>
						</>
					)}
				</OffCanvasBody>

				<div className='row m-0'>
					<div className='col-auto p-3 d-flex gap-3'>
						<Button
							color='info'
							onClick={() => formik.handleSubmit()}
							isDisable={
								(!formik.dirty && !isBannerChanged && !isDpChanged) ||
								isValidating ||
								!formik.isValid ||
								isFetching ||
								formik.isSubmitting
							}>
							{formik.isSubmitting && <Spinner isSmall className='me-2' />}
							Save
						</Button>

						<Button color='info' isLink onClick={onClose}>
							Cancel
						</Button>
					</div>
				</div>
			</OffCanvas>
		</>
	);
};

export default UpdateCommunityDrawer;
