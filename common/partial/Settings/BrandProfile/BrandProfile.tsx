import React, { FC, useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import PhoneInputWithCountrySelect from 'react-phone-number-input';
import { createUseStyles } from 'react-jss';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import Spinner from '@components/bootstrap/Spinner';
import { validateUsernameAPI } from '@lib/api/onbording';
import { useOptionsStore } from '@providers/store';
import { updateBrandProfileAPI } from '@lib/api/brand';
import showNotification from '@components/extras/showNotification';
import {
	extractUsername,
	isValidInstagram,
	isValidLinkedIn,
	isValidTiktok,
	isValidTwitter,
	isValidYoutube,
} from '@common/function/socialMediaRegex';
import ClipboardCopyIcon from '@components/ClipboardCopyIcon';
import Textarea from '@components/bootstrap/forms/Textarea';
import {
	CustomInstagram,
	CustomLinkedIn,
	CustomTiktok,
	CustomTwitter,
	CustomUrl,
	CustomYoutube,
} from '@components/icon/svg-icons';
import { formatAndParsePhoneNumber } from '@common/function/phoneNumber';
import SocialMedia from '@common/partial/OnboardSteps/ConsumerBrands/SocialMedia';
import { getHandleChanges, validateHandle } from '@common/function/validation/validateHandle';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import ImagePreviewAndUploader from '@common/partial/ImageProcessing/ImagePreviewAndUploader';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import { EXTERNAL_LINKS } from '@common/data/externalLinks';

type SocialMediaData = {
	social_id: string;
	handle: string;
	limit: number;
	platform: string;
	status: string;
	error: string | null;
	editable: boolean;
};

type TBrandProfileDetails = {
	name: string;
	bio: string;
	nickname: string;
	profile_image: string;
	email: string;
	phone: string;
	twitter_id: string;
	linkedin_id: string;
	insta_id: string;
	tiktok_id: string;
	youtube_id: string;
	socials: SocialMediaData[];
};

const useStyles = createUseStyles({
	fieldLoader: {
		top: '37px',
		right: '15px',
	},
});

interface IBrandProfileProps {
	brandProfileData: TBrandProfileDetails;
	brandWebsite: string;
	handleUpdate(): void;
}

const BrandProfile: FC<IBrandProfileProps> = ({ brandProfileData, brandWebsite, handleUpdate }) => {
	const { track } = useRudderEvents();
	const { brand, updateBrandInfoGlobally } = useOptionsStore();
	const classes = useStyles();

	const [profileImage, setProfileImage] = useState<string | null>('');
	const [isUsernameValidating, setIsUsernameValidating] = useState(false);
	const [isDisable, setIsDisable] = useState(false);

	const validationSchema = Yup.object({
		name: Yup.string()
			.required('Required')
			// .matches(/^[a-zA-Z0-9 ]+$/, 'Name can only have letters, numbers or spaces'),
			.min(3, 'Brand name must be between 3 to 50 characters.')
			.max(50, 'Brand name must be between 3 to 50 characters.'),
		bio: Yup.string()
			.optional()
			.max(150, 'Bio must be maximum 150 characters')
			.test(
				'not-only-spaces',
				'Invalid bio',
				(value: string | undefined) => value?.trim() !== '',
			),
		brandUsername: Yup.string().required('Required'),
		phoneNumber: Yup.string()
			.matches(/^([+]\d{1,2})?\d{6,16}$/, 'Invalid phone number')
			.nullable(),
		tiktok: Yup.string()
			.nullable()
			.test('is-valid-tiktok', 'Invalid TikTok username or URL', isValidTiktok),
		instagram: Yup.string()
			.nullable()
			.test('is-valid-instagram', 'Invalid Instagram username or URL', isValidInstagram),
		twitter: Yup.string()
			.nullable()
			.test('is-valid-twitter', 'Invalid Twitter username or URL', isValidTwitter),
		linkedin: Yup.string()
			.nullable()
			.test('is-valid-linkedin', 'Invalid LinkedIn URL', isValidLinkedIn),
		youtube: Yup.string()
			.nullable()
			.test('is-valid-youtube', 'Invalid Youtube username or URL', isValidYoutube),
		handles: Yup.array()
			.of(
				Yup.object().shape({
					value: Yup.string().required('Please select a platform'),
					inputValue: Yup.string()
						.required('This field is required')
						.test(
							'validate-handle',
							'Invalid Social Media Handle',
							function (value, context) {
								const platform = context.parent.value;
								return validateHandle(platform, value);
							},
						),
					socialId: Yup.string(),
				}),
			)
			.test('unique-handles', function (handles, context) {
				if (!handles) return true;

				const handleCombinations = handles.map(
					(handle) => `${handle.value}-${handle.inputValue}`,
				);
				const duplicates = handleCombinations.filter(
					(item, index) => handleCombinations.indexOf(item) !== index,
				);

				if (duplicates.length > 0) {
					const duplicateIndex = handleCombinations.indexOf(duplicates[0]);
					return context.createError({
						path: `handles[${duplicateIndex}].inputValue`,
						message: 'Duplicate handle is not allowed',
					});
				}

				return true;
			}),
	});

	const brandProfileForm: any = useFormik({
		initialValues: {
			name: brandProfileData?.name ?? '',
			bio: brandProfileData.bio ?? '',
			preferredUrl: useOptionsStore.getState().brand?.subdomain || '',
			brandUsername: brandProfileData?.nickname ?? '',
			email: brandProfileData?.email ?? '',
			phoneNumber: formatAndParsePhoneNumber(brandProfileData?.phone)?.number || '',
			brandWebsite: brandWebsite ?? '',
			tiktok: brandProfileData?.tiktok_id ?? '',
			instagram: brandProfileData?.insta_id ?? '',
			twitter: brandProfileData?.twitter_id ?? '',
			linkedin: brandProfileData?.linkedin_id ?? '',
			youtube: brandProfileData?.youtube_id ?? '',
			handles: brandProfileData?.socials?.map((data) => ({
				value: data.platform,
				inputValue: data.handle,
				socialId: data.social_id,
				isDisable: true,
			})) ?? [{ value: 'youtube', inputValue: '', socialId: '' }],
			profileImageFileName: '',
		},
		validationSchema,
		validateOnBlur: false,
		validateOnChange: true,
		enableReinitialize: true,
		onSubmit: (value, { setSubmitting }) => {
			const initialHandles =
				brandProfileData?.socials?.map((item: any) => ({
					value: item.platform,
					inputValue: item.handle,
					socialId: item.social_id,
				})) ?? [];

			const currentHandles = value.handles ?? [];

			const { addedHandles, deletedHandles } = getHandleChanges(
				initialHandles,
				currentHandles,
			);

			const validatePhone =
				typeof value.phoneNumber === 'undefined'
					? null
					: value.phoneNumber?.replace(/[ ()-]/g, '');

			const shouldUpdateDP =
				value.profileImageFileName || profileImage !== brandProfileData?.profile_image;
			const dpValue = value.profileImageFileName || profileImage;

			if (brandProfileData?.phone && !brandProfileForm.values.phoneNumber) {
				brandProfileForm.setFieldError('phoneNumber', 'Required');
			} else {
				const deletedSocials = deletedHandles?.map((handle) => handle.socialId) ?? [];
				const addedSocials =
					addedHandles?.map(({ value: platform, inputValue: handle }) => ({
						handle,
						platform,
					})) ?? [];

				const payload = {
					name: value.name,
					bio: value.bio === '' ? null : value.bio.trim(),
					nickname: value.brandUsername ?? null,
					phone: validatePhone,
					tiktok_id: extractUsername(value.tiktok, 'tiktok'),
					insta_id: extractUsername(value.instagram, 'instagram'),
					twitter_id: extractUsername(value.twitter, 'twitter'),
					linkedin_id: value.linkedin === '' ? null : value.linkedin,
					youtube_id: extractUsername(value.youtube, 'youtube'),
					...(shouldUpdateDP && { profile_logo: dpValue }),
					...(deletedSocials.length > 0 || addedSocials.length > 0
						? {
								socials: {
									...(deletedSocials.length > 0 && {
										deleted_socials: deletedSocials,
									}),
									...(addedSocials.length > 0 && { added_socials: addedSocials }),
								},
							}
						: {}),
				};
				setSubmitting(true);
				updateBrandProfileAPI(payload)
					.then((data: any) => {
						if (data?.code === 200) {
							showNotification('Success', 'Brand profile updated successfully');

							const updatedHandles = currentHandles.map((handle: any) => ({
								...handle,
								isDisable: handle.isDisable !== undefined ? handle.isDisable : true,
							}));
							brandProfileForm.setValues({
								...brandProfileForm.values,
								handles: updatedHandles,
							});
							track('BrandProfileUpdated', {
								image: payload?.profile_logo,
								brand_name: payload?.name,
								bio: payload?.bio,
								url: value.preferredUrl,
								brand_username: payload?.nickname,
								phone_number: payload?.phone,
								brand_email: brandProfileForm.values.email,
								brand_website: brandProfileForm.values.brandWebsite,
								tiktok: payload?.tiktok_id,
								instagram: payload?.insta_id,
								x: payload?.twitter_id,
								linkedin_profile: payload?.linkedin_id,
								youtube: payload?.youtube_id,
								brand_media: payload?.socials,
							});

							// Update brand info globally
							if (shouldUpdateDP) {
								updateBrandInfoGlobally({
									updatedProfileImage: profileImage ?? '',
								});
							}
							updateBrandInfoGlobally({
								updatedBrandName: value.name,
							});
							handleUpdate();
						}
					})
					.catch((error) => {
						console.error('UPDATE BRAND PROFILE ERROR::', error);
					})
					.finally(() => setSubmitting(false));
			}
		},
	});

	const verifyBrandUsername = (e: React.FocusEvent<HTMLInputElement>) => {
		const { value } = e.target;
		setIsUsernameValidating(true);
		validateUsernameAPI({ params: { username: value } })
			.then((data: any) => {
				if (data.data?.is_valid) {
					brandProfileForm.setFieldValue('brandUsername', data.data.username);
					brandProfileForm.setFieldTouched('brandUsername', true);
				}

				if (!data.data?.is_valid && brandProfileData?.nickname !== value) {
					brandProfileForm.setFieldError('brandUsername', 'Username already exist');
				}
			})
			.catch((error) => {
				if (brandProfileData?.nickname !== value) {
					brandProfileForm.setFieldError('brandUsername', 'Username already exist');
				}
				console.error('VERIFY USERNAME ERROR::', error);
			})
			.finally(() => {
				setIsUsernameValidating(false);
			});
	};

	const verifyPhoneNumber = (val: any) => {
		if (!/^([+]\d{1,2})?\d{6,16}$/.test(val)) {
			brandProfileForm.setFieldError('phoneNumber', 'Invalid phone number');
		}
		if (val !== undefined) {
			brandProfileForm.setFieldError('phoneNumber', '');
		}
		brandProfileForm.setFieldValue('phoneNumber', val);
	};

	useEffect(() => {
		if (brandProfileData.profile_image) {
			setProfileImage(brandProfileData.profile_image);
		}
	}, [brandProfileData]);

	const preferredURLDomain: any = process.env.NEXT_PUBLIC_BRAND_SUBDOMAIN;

	return (
		<Card stretch className='rounded-1 mb-0'>
			<CardHeader>
				<CardLabel>
					<CardTitle tag='h4' className='h5'>
						Brand Profile
					</CardTitle>
				</CardLabel>
				<div className='bg-l25-light d-flex align-items-center border-radius-8 px-3 py-2 gap-2'>
					<small className='fw-medium'>Brand ID : {brand?.brand_id}</small>
					<ClipboardCopyIcon content={brand?.brand_id} />
				</div>
			</CardHeader>

			<CardBody className='pt-0' isScrollable>
				{brandProfileData && Object.keys(brandProfileData).length === 0 ? (
					<div className='h-100 d-flex justify-content-center align-items-center'>
						<Spinner color='primary' />
					</div>
				) : (
					<div className='row settings-container'>
						<div className='col-12'>
							<p>Upload image</p>
						</div>
						<div className='col-auto position-relative mb-2'>
							<ImagePreviewAndUploader
								imgPath={profileImage}
								icon
								aspectRatio={1}
								targetFileName='brandProfileLogo'
								modalTitle='Brand profile logo'
								isModalOpen
								onUploadUrlCreate={({ fileName, fileUrl }) => {
									setProfileImage(fileUrl);
									brandProfileForm.setFieldValue(
										'profileImageFileName',
										fileName,
									);
								}}
								onRemoveImage={() => setProfileImage(null)}
								isDisabled={isReadOnlyField('brand_profile')}
							/>
						</div>
						<div className='col-12 d-flex flex-column mb-3'>
							<small>File type: .jpg, .png, .jpeg</small>
							<small>File size: upto 3MB</small>
						</div>

						<FormGroup className='mb-3' id='name' label='Brand name' isRequired>
							<Input
								onChange={brandProfileForm.handleChange}
								value={brandProfileForm.values.name}
								isValid={brandProfileForm.isValid}
								isTouched={brandProfileForm.touched.name}
								invalidFeedback={brandProfileForm.errors.name}
								disabled={isReadOnlyField('brand_profile')}
							/>
						</FormGroup>

						<FormGroup
							className='mb-3'
							id='bio'
							label='Bio'
							charLength={150}
							currentCharLength={brandProfileForm.values.bio.length}>
							<Textarea
								onChange={brandProfileForm.handleChange}
								onBlur={brandProfileForm.handleBlur}
								value={brandProfileForm.values.bio}
								isValid={brandProfileForm.isValid}
								isTouched={
									brandProfileForm.touched.bio &&
									brandProfileForm.values.bio !== ''
								}
								invalidFeedback={brandProfileForm.errors.bio}
								disabled={isReadOnlyField('brand_profile')}
							/>
						</FormGroup>

						<FormGroup className='mb-3' id='preferredUrl' label='Preferred URL'>
							<InputGroup>
								<Input
									onChange={brandProfileForm.handleChange}
									value={brandProfileForm.values.preferredUrl}
									isValid={brandProfileForm.isValid}
									invalidFeedback={brandProfileForm.errors.preferredUrl}
									disabled
								/>

								<InputGroupText className='bg-l10-brand-two'>
									{preferredURLDomain}
								</InputGroupText>
							</InputGroup>
						</FormGroup>

						<div className='col-12 position-relative'>
							<FormGroup
								className='mb-3'
								id='brandUsername'
								label='Brand username'
								isRequired>
								<Input
									onChange={brandProfileForm.handleChange}
									onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
										brandProfileForm.handleBlur(e);
										if (e.target.value.length >= 3) {
											verifyBrandUsername(e);
										}
									}}
									value={brandProfileForm.values.brandUsername}
									isValid={brandProfileForm.isValid}
									isTouched={
										brandProfileForm.touched.brandUsername &&
										!isUsernameValidating
									}
									invalidFeedback={brandProfileForm.errors.brandUsername}
									disabled={isReadOnlyField('brand_profile')}
								/>
							</FormGroup>
							{isUsernameValidating && (
								<Spinner
									isSmall
									inButton
									className={`position-absolute z-9 ${classes.fieldLoader}`}
								/>
							)}
						</div>

						<FormGroup className='mb-3' id='email' label='Brand email'>
							<Input
								onChange={brandProfileForm.handleChange}
								value={brandProfileForm.values.email}
								isValid={brandProfileForm.isValid}
								invalidFeedback={brandProfileForm.errors.email}
								disabled
							/>
						</FormGroup>

						<FormGroup
							className='react-phone-input mb-3'
							id='phoneNumber'
							label='Phone number'>
							<PhoneInputWithCountrySelect
								defaultCountry={
									formatAndParsePhoneNumber(brandProfileForm.values.phoneNumber)
										?.country || 'US'
								}
								international
								addInternationalOption={false}
								value={brandProfileForm.values.phoneNumber}
								onChange={(e: any) => verifyPhoneNumber(e)}
								disabled={isReadOnlyField('brand_profile')}
							/>

							<span className='react-phone-input-error text-danger small text-truncate'>
								{brandProfileForm.errors.phoneNumber}
							</span>
						</FormGroup>

						<CardLabel className='mb-4'>
							<CardTitle tag='h4' className='h5'>
								Links
							</CardTitle>
						</CardLabel>

						<FormGroup className='col-12 mb-3' label='Brand website'>
							<InputGroup>
								<InputGroupText>
									<CustomUrl className='text-black-50' />
								</InputGroupText>
								<Input
									id='brandWebsite'
									onChange={brandProfileForm.handleChange}
									value={brandProfileForm.values.brandWebsite}
									isValid={brandProfileForm.isValid}
									invalidFeedback={brandProfileForm.errors.brandWebsite}
									disabled
								/>
							</InputGroup>
						</FormGroup>

						<FormGroup className='col-12 mb-3' label='Tiktok'>
							<InputGroup>
								<InputGroupText>
									<CustomTiktok className='text-black-50' />
								</InputGroupText>
								<Input
									id='tiktok'
									onChange={brandProfileForm.handleChange}
									value={brandProfileForm.values.tiktok}
									isValid={brandProfileForm.isValid}
									isTouched={brandProfileForm.touched.tiktok}
									invalidFeedback={brandProfileForm.errors.tiktok}
									disabled={isReadOnlyField('brand_profile')}
									placeholder='@username'
								/>
							</InputGroup>
						</FormGroup>

						<FormGroup className='col-12 mb-3' label='Instagram'>
							<InputGroup>
								<InputGroupText>
									<CustomInstagram className='text-black-50' />
								</InputGroupText>
								<Input
									id='instagram'
									onChange={brandProfileForm.handleChange}
									value={brandProfileForm.values.instagram}
									isValid={brandProfileForm.isValid}
									isTouched={brandProfileForm.touched.instagram}
									invalidFeedback={brandProfileForm.errors.instagram}
									disabled={isReadOnlyField('brand_profile')}
									placeholder='@username'
								/>
							</InputGroup>
						</FormGroup>

						<FormGroup className='col-12 mb-3' label='X'>
							<InputGroup>
								<InputGroupText>
									<CustomTwitter className='text-black-50' />
								</InputGroupText>
								<Input
									id='twitter'
									onChange={brandProfileForm.handleChange}
									value={brandProfileForm.values.twitter}
									isValid={brandProfileForm.isValid}
									isTouched={brandProfileForm.touched.twitter}
									invalidFeedback={brandProfileForm.errors.twitter}
									disabled={isReadOnlyField('brand_profile')}
									placeholder='@username'
								/>
							</InputGroup>
						</FormGroup>

						<FormGroup className='col-12 mb-3' label='LinkedIn profile'>
							<InputGroup>
								<InputGroupText>
									<CustomLinkedIn className='text-black-50' />
								</InputGroupText>
								<Input
									id='linkedin'
									onChange={brandProfileForm.handleChange}
									value={brandProfileForm.values.linkedin}
									isValid={brandProfileForm.isValid}
									isTouched={brandProfileForm.touched.linkedin}
									invalidFeedback={brandProfileForm.errors.linkedin}
									disabled={isReadOnlyField('brand_profile')}
									placeholder={`${EXTERNAL_LINKS.SOCIAL.LINKEDIN}/profile/username`}
								/>
							</InputGroup>
						</FormGroup>

						<FormGroup className='col-12' label='Youtube'>
							<InputGroup>
								<InputGroupText>
									<CustomYoutube className='text-black-50' />
								</InputGroupText>
								<Input
									id='youtube'
									onChange={brandProfileForm.handleChange}
									value={brandProfileForm.values.youtube}
									isValid={brandProfileForm.isValid}
									isTouched={brandProfileForm.touched.youtube}
									invalidFeedback={brandProfileForm.errors.youtube}
									disabled={isReadOnlyField('brand_profile')}
									placeholder='@username'
								/>
							</InputGroup>
						</FormGroup>

						<div className='col-12'>
							<hr className='my-4  text-gray-300 opacity-50' />
						</div>

						<CardLabel className='mb-4'>
							<CardTitle tag='h4' className='h5'>
								Brand Media
							</CardTitle>
						</CardLabel>
						<SocialMedia
							formik={brandProfileForm}
							onSetDeleteSocialIds={() => {}}
							onValidationChange={(validation: boolean) => setIsDisable(validation)}
							permissions='brand_profile'
						/>
					</div>
				)}
			</CardBody>
			<CardFooter>
				<CardFooterRight>
					<Button
						color='primary'
						type='submit'
						className='px-4'
						onClick={() => {
							if (!brandProfileForm.errors.brandUsername) {
								brandProfileForm.handleSubmit();
							}
						}}
						isDisable={
							(brandProfileForm.isSubmitting ||
								isDisable ||
								!brandProfileForm.dirty) &&
							!hasPermission('brand_profile', ['create', 'edit'], true)
						}>
						{brandProfileForm.isSubmitting && (
							<Spinner color='light' isSmall inButton />
						)}
						Save
					</Button>
				</CardFooterRight>
			</CardFooter>
		</Card>
	);
};

export default BrandProfile;
