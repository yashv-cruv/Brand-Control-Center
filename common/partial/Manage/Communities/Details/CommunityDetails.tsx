import { FC, useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import Button from '@components/bootstrap/Button';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import Input from '@components/bootstrap/forms/Input';
import Textarea from '@components/bootstrap/forms/Textarea';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import { useManageCommunitiesStore } from '@providers/stores/Manage/communities';
import {
	extractUsername,
	isValidInstagram,
	isValidLinkedIn,
	isValidReddit,
} from '@common/function/socialMediaRegex';
import { updateCommunityAPI } from '@lib/api/community';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import CommonSocialLinksFields from '@common/partial/CommonLinksFields';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import ImagePreviewAndUploader from '@common/partial/ImageProcessing/ImagePreviewAndUploader';
import AiImageGenerator from '@common/partial/Manage/Communities/AiImageGenerator';
import { uploadFileWithSignedUrl } from '@lib/api/onbordingstep';
import { getUploadPathForFile } from '@common/partial/ImageProcessing/getUploadPathForFile';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import { splitStringByHash } from '../../../../../helpers/helpers';

const CommunityDetails: FC = () => {
	const { track } = useRudderEvents();
	const { community, setCommunity } = useManageCommunitiesStore();

	const [communityLogo, setCommunityLogo] = useState<string | null>('');
	const [communityBanner, setCommunityBanner] = useState<string | null>('');

	const validationSchema = Yup.object({
		handle: Yup.string().required('Required'),
		name: Yup.string()
			.required('Required')
			.max(40, 'Name is too long')
			.test('not-only-spaces', 'Invalid name', (value: string) => value?.trim() !== ''),
		description: Yup.string()
			.required('Required')
			.max(300, 'Description is too long')
			.test('not-only-spaces', 'Invalid purpose', (value: string) => value?.trim() !== ''),
		reddit: Yup.string()
			.nullable()
			.test('is-valid-reddit', 'Invalid Reddit username or URL', isValidReddit),
		discord: Yup.string()
			.nullable()
			.matches(
				/^https?:\/\/(?:www\.)?(discord|discordapp)\.(gg|com|me|io|li)(\/users)?\/([a-zA-Z0-9]{3,50})/,
				'Invalid Discord URL',
			),
		linkedIn: Yup.string()
			.nullable()
			.test('is-valid-linkedin', 'Invalid LinkedIn username or URL', isValidLinkedIn),
		instagram: Yup.string()
			.nullable()
			.test('is-valid-instagram', 'Invalid Instagram username or URL', isValidInstagram),
		customURL: Yup.string().notRequired().url('Invalid URL'),
	});

	const formik: any = useFormik({
		initialValues: {
			handle: community?.handle ?? '',
			name: community?.name ?? '',
			description: community?.description ?? '',
			reddit: community?.social_links?.reddit_id?.id ?? '',
			discord: community?.social_links?.discord_url ?? null,
			linkedin: community?.social_links?.linkedin?.id ?? null,
			instagram: community?.social_links?.insta?.id ?? '',
			customURL: community?.social_links?.social_web_url ?? null,
			communityLogoFileName: '',
			communityBannerFileName: '',
		},
		validationSchema,
		// validateOnChange: true,
		validateOnBlur: true,
		validateOnMount: true,
		enableReinitialize: true,
		onSubmit: (values, { setSubmitting }) => {
			const socialLinks: { [key: string]: string | null } = {};
			const shouldUpdateDP =
				communityLogo?.split('/').pop() !== community?.dp?.split('/').pop();
			const shouldUpdateBanner =
				communityBanner?.split('/').pop() !== community?.banner?.split('/').pop();

			if (
				community?.social_links?.reddit_id?.id !== extractUsername(values.reddit, 'reddit')
			) {
				socialLinks.reddit_id = extractUsername(values.reddit, 'reddit');
			}
			if (community?.social_links?.discord_url !== values.discord) {
				socialLinks.discord_id = values.discord || null;
			}
			if (community?.social_links?.linkedin?.id !== values.linkedin) {
				socialLinks.linkedin_id = values.linkedin || null;
			}
			if (
				community?.social_links?.insta?.id !==
				extractUsername(values.instagram, 'instagram')
			) {
				socialLinks.insta_id = extractUsername(values.instagram, 'instagram');
			}
			if (community?.social_links?.social_web_url !== values.customURL) {
				socialLinks.social_web_url = values.customURL || null;
			}

			const payload: { [key: string]: any } = {
				community_id: community?.community_id,
				...(community?.name !== values?.name?.trim() && { name: values?.name?.trim() }),
				...(community?.description !== values?.description?.trim() && {
					description: values.description.trim(),
					tags: splitStringByHash(values.description.trim()),
				}),
				...(Object.keys(socialLinks).length && { social_links: socialLinks }),
			};

			if (shouldUpdateDP) {
				payload.dp = values.communityLogoFileName || null;
			}

			if (shouldUpdateBanner) {
				payload.banner = values.communityBannerFileName || null;
			}

			track('CommunityDetailsSaved', {
				upload_logo: shouldUpdateDP,
				upload_banner: shouldUpdateBanner,
				community_name: values.name,
				purpose_of_this_community: values.description,
				community_on_reddit: socialLinks?.reddit_id,
				community_on_discord: socialLinks?.discord_id,
				linkedIn_profile: socialLinks?.linkedin_id,
				instagram_profile: socialLinks?.insta_id,
				custom_url: socialLinks?.social_web_url,
			});
			setSubmitting(true);
			updateCommunityAPI(payload)
				.then((data) => {
					if (data.code === 200 && community) {
						setCommunity({
							...community,
							...(payload?.name && { name: payload.name }),
							...(payload?.description && { description: payload.description }),
							social_links: {
								...community?.social_links,
								reddit_id: { id: extractUsername(values.reddit, 'reddit') },
								discord_url: values.discord || null,
								linkedin: { id: values.linkedin || null, url: null },
								insta: {
									id: extractUsername(values.instagram, 'instagram') || null,
									url: null,
								},
								social_web_url: values.customURL || null,
							},
							...(shouldUpdateDP && { dp: data.data.dp }),
							...(shouldUpdateBanner && { banner: data.data.banner }),
						});

						if (shouldUpdateDP) {
							setCommunityLogo(
								typeof payload.dp === undefined
									? community?.dp
									: data?.data?.dp || null,
							);
						}

						if (shouldUpdateBanner) {
							setCommunityBanner(
								typeof payload.banner === undefined
									? community?.banner
									: data?.data?.banner || null,
							);
						}

						showNotification('Success!', 'Community has been updated successfully.');
					}
				})
				.catch((error) => {
					showNotification('Error', 'Oops, Something went wrong!');
					console.error('UPDATE COMMUNITY ERROR::', error);
				})
				.finally(() => setSubmitting(false));
		},
	});

	// Forcefully set the dirty flag to enable the save button when an image is removed
	const handleForceDirty = (key: { [key: string]: any }) => {
		formik.setFormikState((prevState: any) => ({
			...prevState,
			dirty: true,
			values: { ...formik.values, key },
		}));
	};

	useEffect(() => {
		if (community?.dp) setCommunityLogo(community?.dp);
		if (community?.banner) setCommunityBanner(community?.banner);
	}, [community?.dp, community?.banner]);

	const handleCommunityAiBanner = async (file: File): Promise<void> => {
		try {
			const fileUploaded = await uploadFileWithSignedUrl(
				getUploadPathForFile(file.name, 'communityBanner'),
				file,
			);

			if (fileUploaded) {
				const generatedURL = `${process.env.NEXT_PUBLIC_MEDIA_URL}/${getUploadPathForFile(
					file.name,
					'communityBanner',
				)}`;

				setCommunityBanner(generatedURL);
				formik.setFieldValue('communityBannerFileName', file.name);
			} else {
				showNotification('Error', 'Opps, Something went wrong!');
			}
		} catch (error) {
			console.error('Error handling AI banner:', error);
		}
	};

	const handleCommunityAiDP = async (file: File): Promise<void> => {
		try {
			const fileUploaded = await uploadFileWithSignedUrl(
				getUploadPathForFile(file.name, 'communityProfile'),
				file,
			);

			if (fileUploaded) {
				const generatedURL = `${process.env.NEXT_PUBLIC_MEDIA_URL}/${getUploadPathForFile(
					file.name,
					'communityProfile',
				)}`;

				setCommunityLogo(generatedURL);
				formik.setFieldValue('communityLogoFileName', file.name);
			} else {
				showNotification('Error', 'Opps, Something went wrong!');
			}
		} catch (error) {
			console.error('Error handling AI profile image:', error);
		}
	};

	return (
		<Card stretch className='rounded-4' tag='form' onSubmit={formik.handleSubmit}>
			<CardHeader>
				<CardLabel>
					<CardTitle tag='h4' className='h5'>
						Details
					</CardTitle>
				</CardLabel>
			</CardHeader>

			<CardBody className='pt-0' isScrollable>
				<div className='row mb-4'>
					<div className=' col-sm-12 col-md-4 col-xl-3 col-xxl-2'>
						<div className='row'>
							<CardLabel className='fw-semibold mb-2'>Upload image</CardLabel>
							<div className='col-auto position-relative ms-2 p-0'>
								<ImagePreviewAndUploader
									imgPath={communityLogo}
									overlay
									icon={false}
									aspectRatio={1}
									maxSizeMB={5}
									targetFileName='communityProfile'
									modalTitle='Community Image'
									// @ts-ignore
									themecolor='primary'
									isModalOpen
									onUploadUrlCreate={({ fileName, fileUrl }) => {
										setCommunityLogo(fileUrl);
										formik.setFieldValue('communityLogoFileName', fileName);
									}}
									onRemoveImage={() => {
										setCommunityLogo(null);
										formik.setFieldValue('communityLogoFileName', '');
										handleForceDirty({ communityLogoFileName: null });
									}}
									isDisabled={!hasPermission('communities', 'edit')}
								/>
								<div className='position-absolute end-0 bottom-0 z-9'>
									<AiImageGenerator
										height={512}
										width={512}
										onImageGenerated={handleCommunityAiDP}
										isDisabled={!hasPermission('communities', 'edit')}
										btnId='gen-comm-dp-btn'
									/>
								</div>
							</div>
							<div>
								<p className='text-black-50 mb-0 small mt-3'>
									File type: .jpg, .png, .jpeg
								</p>
								<p className='text-black-50 mb-0 small'>File size: upto 5MB</p>
							</div>
						</div>
					</div>

					<div className='col-sm-12 col-md-8 col-xl-5 col-xxl-4'>
						<div className='row'>
							<CardLabel className='fw-semibold mb-2'>Upload Banner</CardLabel>
							<div className='position-relative ms-2 p-0'>
								<ImagePreviewAndUploader
									imgPath={communityBanner}
									width='100%'
									height='100px'
									radius='8px'
									overlay
									icon={false}
									aspectRatio={5 / 1}
									maxSizeMB={3}
									targetFileName='communityBanner'
									modalTitle='Community Banner'
									// @ts-ignore
									themecolor='primary'
									isModalOpen
									onUploadUrlCreate={({ fileName, fileUrl }) => {
										setCommunityBanner(fileUrl);
										formik.setFieldValue('communityBannerFileName', fileName);
									}}
									onRemoveImage={() => {
										setCommunityBanner(null);
										formik.setFieldValue('communityBannerFileName', '');
										handleForceDirty({ communityBannerFileName: null });
									}}
									isDisabled={!hasPermission('communities', 'edit')}
								/>
								<div
									className='position-absolute z-9'
									style={{ bottom: '5px', right: '5px' }}>
									<AiImageGenerator
										height={384}
										width={1920}
										onImageGenerated={handleCommunityAiBanner}
										isDisabled={!hasPermission('communities', 'edit')}
										btnId='gen-comm-banner-btn'
									/>
								</div>
							</div>

							<div>
								<p className='text-black-50 mb-0 small mt-3'>
									File type: .jpg, .png, .jpeg
								</p>
								<p className='text-black-50 mb-0 small'>File dimension: 5:1</p>
							</div>
						</div>
					</div>
				</div>

				<div className='row'>
					<FormGroup className='col-12 mb-4' label='Community Handle' isRequired>
						<Input
							id='handle'
							onChange={formik.handleChange}
							value={formik.values.handle}
							isValid={formik.isValid}
							invalidFeedback={formik.errors.handle}
							placeholder='Enter community handle'
							disabled
						/>
					</FormGroup>

					<FormGroup
						className='col-12'
						id='name'
						label='Community Name'
						currentCharLength={formik.values.name.length}
						charLength={40}
						isRequired>
						<Input
							onChange={formik.handleChange}
							value={formik.values.name}
							isValid={formik.isValid}
							isTouched={formik.touched.name}
							invalidFeedback={formik.errors.name}
							onBlur={formik.handleBlur}
							placeholder='Enter community name'
							disabled={isReadOnlyField('communities')}
						/>
					</FormGroup>
					<small className='text-body-tertiary m-0 mb-4'>
						Help people find your community by using a name.
					</small>

					<FormGroup
						className='col-12'
						id='description'
						label='Purpose of this community'
						currentCharLength={formik.values.description.length}
						charLength={300}
						isRequired>
						<Textarea
							onChange={formik.handleChange}
							value={formik.values.description}
							isValid={formik.isValid}
							isTouched={formik.touched.description}
							invalidFeedback={formik.errors.description}
							onBlur={formik.handleBlur}
							placeholder='Enter purpose of this community'
							disabled={isReadOnlyField('communities')}
						/>
					</FormGroup>
				</div>

				<div className='row'>
					<div className='col-12 my-2'>
						<hr />
					</div>
				</div>

				<div className='row'>
					<CardLabel className='mb-4'>
						<CardTitle tag='h4' className='h5'>
							Links
						</CardTitle>
					</CardLabel>

					<CommonSocialLinksFields
						formik={formik}
						isReadOnly={isReadOnlyField('communities')}
					/>
				</div>
			</CardBody>

			<CardFooter>
				<CardFooterRight>
					<Button
						color='primary'
						className='px-4'
						type='submit'
						isDisable={
							!hasPermission('communities', ['create', 'edit'], true) ||
							formik.isSubmitting ||
							!formik.dirty
						}>
						{formik.isSubmitting && <Spinner isSmall inButton />}
						Save
					</Button>
				</CardFooterRight>
			</CardFooter>
		</Card>
	);
};

export default CommunityDetails;
