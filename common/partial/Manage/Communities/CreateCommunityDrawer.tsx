// eslint-disable-next-line eslint-comments/disable-enable-pair
/* eslint-disable @typescript-eslint/no-use-before-define */
import React, { useState } from 'react';
import { FormikProps, useFormik } from 'formik';
import * as Yup from 'yup';
import { useBrandRouter } from '@hooks/useBrandRouter';
import Button from '@components/bootstrap/Button';
import OffCanvas, {
	OffCanvasBody,
	OffCanvasHeader,
	OffCanvasTitle,
} from '@components/bootstrap/OffCanvas';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Textarea from '@components/bootstrap/forms/Textarea';
import InputGroup from '@components/bootstrap/forms/InputGroup';
import CustomChecks, { ChecksGroup } from '@components/bootstrap/forms/CustomChecks';
import ImageUploader from '@components/BrandProfileImage';
import { createCommunityAPI, generateCommunityHandleAPI } from '@lib/api/community';
import Spinner from '@components/bootstrap/Spinner';
import showNotification from '@components/extras/showNotification';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { useOptionsStore } from '@providers/store';
import { signedUrlAPI } from '@lib/api/onbordingstep';
import { hasPermission } from '@common/function/permissionUtils';
import { ActionModal, type Community } from '@common/partial/CommunityGroup';
import { splitStringByHash } from '../../../../helpers/helpers';
import { debouncedHandleValidate } from './api';
import AiImageGenerator from './AiImageGenerator';
import { useModal } from '../../../../context/modalHandlerContext';
import { dashboardPagesMenu } from '../../../../menu';

type FormValues = {
	name: string;
	handle: string;
	description: string;
	type: string;
	whoCanCreateLoops: string;
};

const CreateCommunityDrawer = () => {
	const router = useBrandRouter();
	const { track } = useRudderEvents();
	const { modalState, closeModal, setModalResponse } = useModal();
	const brandName = useOptionsStore?.getState()?.brand?.name;
	const source = router.asPath.split('/').includes('communities') ? 'communities' : 'curate';

	const [bannerImgFile, setBannerImgFile] = useState<File | undefined>();
	const [bannerPreview, setBannerPreview] = useState<string>('');

	const [communityImgFile, setCommunityImgFile] = useState<File | undefined>();
	const [communityImgPreview, setCommunityImgPreview] = useState<string>('');

	const [isCropModalOpen, setIsCropModalOpen] = useState(false);
	const [communityDetails, setCommunityDetails] = useState<Community | undefined>();

	const [creatingModal, setCreatingModal] = useState(false);
	const [successModal, setSuccessModal] = useState(false);
	const [isValidating, setIsValidating] = useState(false);
	const [isSuggesting, setIsSuggesting] = useState(false);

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

	const formik: FormikProps<FormValues> = useFormik({
		initialValues: {
			name: '',
			handle: '',
			description: '',
			type: '1',
			whoCanCreateLoops: '1',
		},
		validationSchema,
		validateOnChange: true,
		validateOnMount: true,
		validateOnBlur: false,
		onSubmit: async (values, { setSubmitting }) => {
			const trimmedName = values.name.trim();
			const trimmedHandle = values.handle.trim();
			const trimmedDescription = values.description.trim();

			const payload = {
				dp: communityImgFile?.name || null,
				banner: bannerImgFile?.name || null,
				name: trimmedName,
				handle: trimmedHandle,
				description: trimmedDescription,
				type: Number(values.type),
				actions: [
					{
						action_id: Number(values.type),
						access_type_id: Number(values.whoCanCreateLoops),
					},
				],
				tags: splitStringByHash(trimmedDescription),
			};

			// Start submitting
			setSubmitting(true);
			setCreatingModal(true);
			closeModal();

			track('CommunityCreated', {
				upload_banner: bannerImgFile?.name,
				upload_logo: communityImgFile?.name,
				community_name: values.name,
				community_handle: values.handle,
				purpose_of_this_community: values.description,
			});

			try {
				const { code, data } = await createCommunityAPI(payload);

				if (code === 200) {
					setModalResponse(data);
					setSuccessModal(true);
					setCommunityDetails({
						id: data.community_id,
						banner: data.banner,
						dp: data.dp,
						name: trimmedName,
						handle: trimmedHandle,
						description: trimmedDescription,
						type: payload.type,
						stats: { members: 1, groups: 0, posts: 0 },
					});

					// Close the form modal AFTER success
					setSubmitting(false);
					setCreatingModal(false);

					// Navigate or reset after showing success modal for 5 seconds
					if (source === 'communities') {
						setTimeout(() => {
							router
								.push(
									`${dashboardPagesMenu.manage.subMenu.communities.path}/${data.community_id}`,
								)
								.finally(() => {
									setSuccessModal(false);
									onClose();
								});
						}, 5000);
					} else {
						// Success modal will remain open
						onClose();
					}
				} else {
					showNotification('Error', 'Failed to create community!');
					onClose(true);
				}
			} catch (error) {
				console.error('Community create error::', error);
				showNotification('Error', 'Oops, something went wrong!');
				setSubmitting(false);
				setCreatingModal(false);
				onClose(true);
			}
		},
	});

	const onClose = (createCommunityCancel?: boolean) => {
		formik.handleReset();
		setBannerImgFile(undefined);
		setBannerPreview('');
		setCommunityImgFile(undefined);
		setCommunityImgPreview('');
		setCreatingModal(false);
		closeModal();
		if (createCommunityCancel) {
			track('CreateComunityCancelled', {});
		}
	};

	const generateCommunityHandle = (val: string) => {
		formik.setFieldValue('handle', '');
		formik.setFieldTouched('handle', false);
		setIsSuggesting(true);
		generateCommunityHandleAPI(val)
			.then((data) => {
				if (data.code === 200) {
					formik.setFieldValue('handle', data.data.handle);
					formik.setFieldTouched('handle', true);
				}
			})
			.catch((error) => {
				console.error('GENERATE COMMUNITY HANDLE ERROR::', error);
			})
			.finally(() => setIsSuggesting(false));
	};

	const validateCommunityHandle = (val: string) => {
		// Don't validate empty values - let Yup handle required validation
		if (!val || val.trim().length < 3) {
			setIsValidating(false);
			return;
		}

		setIsValidating(true);
		debouncedHandleValidate({ val, formik, setIsValidating });
	};

	const handleCommunityAiBanner = async (file: File): Promise<void> => {
		try {
			setBannerImgFile(file);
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

	return (
		<>
			<ActionModal
				type='community'
				variant='creating'
				source={source}
				open={creatingModal}
				setOpen={setCreatingModal}
			/>

			<ActionModal
				type='community'
				variant='success'
				source={source}
				community={communityDetails}
				open={successModal}
				setOpen={(open) => {
					setSuccessModal(open);
					if (!open) {
						setCommunityDetails(undefined);
					}
				}}
			/>

			<OffCanvas
				setOpen={(open) => {
					if (!open) onClose(true);
				}}
				isOpen={modalState.isOpen && modalState.type === 'community'}
				titleId='createCommunity'
				isBackdrop={!isCropModalOpen}
				placement='end'>
				<OffCanvasHeader
					setOpen={(open: boolean) => {
						if (!open) onClose(true);
					}}>
					<OffCanvasTitle id='createCommunity' className='fw-semibold text-gray-900'>
						Create a Community
					</OffCanvasTitle>
				</OffCanvasHeader>
				<OffCanvasBody>
					<div className='row'>
						<div className='col-12'>
							<p className='fw-semibold text-gray-900'>Community Details</p>
						</div>
					</div>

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
											onFileCropImg={(file: File) => setBannerImgFile(file)}
											onRemove={() => setBannerImgFile(undefined)}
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
								className='col-auto position-absolute z-5'
								style={{
									bottom: '-50px',
									left: '25px',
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
												track('LogoUploaded', {});
											}}
											onRemove={() => setCommunityImgFile(undefined)}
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
									<div className='position-absolute end-0 bottom-0 z-9'>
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
								className='position-absolute z-10'
								style={{
									bottom: '5px',
									right: '15px',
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
								<InputGroup>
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
										disabled={isSuggesting}
									/>

									<Button
										color='primary'
										isLight
										onClick={() => {
											setIsSuggesting(true);
											generateCommunityHandle(formik.values.name);
										}}
										isDisable={
											isSuggesting ||
											formik.values.name.length < 3 ||
											formik.values.name.length > 40
										}>
										{isSuggesting && (
											<Spinner className='me-2' inButton isSmall />
										)}
										Generate
									</Button>
								</InputGroup>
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
										onChange={(e) => {
											formik.handleChange(e);
											formik.setFieldValue(
												'whoCanCreateLoops',
												formik.values.whoCanCreateLoops === '3' ? '1' : '3',
											);
										}}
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
									onChange={(e) => {
										formik.handleChange(e);
										formik.setFieldValue(
											'whoCanCreateLoops',
											formik.values.whoCanCreateLoops === '1' ? '3' : '1',
										);
									}}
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
							<p className='fw-semibold text-gray-900'>Who can create Groups</p>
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
				</OffCanvasBody>

				<div className='row m-0'>
					<div className='col-auto p-3 d-flex gap-3'>
						<Button
							color='primary'
							onClick={() => formik.handleSubmit()}
							isDisable={
								!hasPermission('communities', 'create') ||
								!formik.dirty ||
								isSuggesting ||
								isValidating ||
								!formik.isValid
							}>
							Create
						</Button>
						<Button color='primary' isLink onClick={() => onClose(true)}>
							Cancel
						</Button>
					</div>
				</div>
			</OffCanvas>
		</>
	);
};

export default CreateCommunityDrawer;
