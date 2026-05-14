import React, { FC, useEffect, useMemo, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import classNames from 'classnames';
import { generatePath } from '@hooks/useBrandRouter';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import Select from '@components/bootstrap/forms/Select';
import Textarea from '@components/bootstrap/forms/Textarea';
import { Options } from '@components/bootstrap/Option';
import Icon from '@components/icon/Icon';
import Tooltips from '@components/bootstrap/Tooltips';
import Card, {
	CardBody,
	CardFooter,
	CardFooterLeft,
	CardFooterRight,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import Input from '@components/bootstrap/forms/Input';
import showNotification from '@components/extras/showNotification';
import Slogan from '@assets/img/slogan.jpg';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import { flexibleUrlRegex } from '@lib/regex';
import ImagePreviewAndUploader from '@common/partial/ImageProcessing/ImagePreviewAndUploader';
import InFeedReactionForm from '@common/partial/Settings/PlayerControls/InFeedReactionForm';
import { useOptionsStore } from '@providers/store';
import Alert from '@components/bootstrap/Alert';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import Spinner from '@components/bootstrap/Spinner';
import { getBrandAssetsAPI, patchBrandAssetsAPI, patchBrandTypeAPI } from '@lib/api/v2/brand';
import BrandColours, { brandDefaultColor } from './BrandColours';
import BrandURL from './BrandURL';
import PreviewMetadataModal from './PreviewMetadataModal';
import ChangeBrandUrlModal from './ChangeBrandUrlModal';
import { useOnboardBrandElementsStyles } from './styles';
import WebCTACustomizer from './WebCTACustomizer';
import SdkAppearanceSelector from './SdkAppearanceSelector';
import { TBrandElements } from './type';
import { dashboardPagesMenu } from '../../../../menu';

type TFont = { name: string; _id: string };

interface BrandElementsProps {
	onStepCompleted?: (step: string, grp: string) => void;
	onSuccessStep?: () => Promise<void>;
	isStepCompleted: boolean;
	fontOptions: TFont[] | [];
	source?: 'onBoard' | 'settings';
}

const BrandElements: FC<BrandElementsProps> = ({
	onStepCompleted,
	onSuccessStep,
	isStepCompleted,
	fontOptions,
	source = 'onBoard',
}) => {
	const styles = useOnboardBrandElementsStyles();
	const { updateBrandInfoGlobally } = useOptionsStore();

	const [brandDetails, setBrandDetails] = useState<TBrandElements | null>(null);

	const [faviconIcon, setFaviconIcon] = useState<string | null>('');
	const [profileLogo, setProfileLogo] = useState<string | null>('');
	const [brandBanner, setBrandBanner] = useState<string | null>('');
	const [sloganImage, setSloganImage] = useState<string | null>('');
	const [shareImage, setShareImage] = useState<string | null>('');

	const [modalStatus, setModalStatus] = useState<boolean>(false);
	const [BrandUrlModalStatus, setBrandUrlModalStatus] = useState<boolean>(false);
	const [isLoadingBtn, setIsLoadingBtn] = useState<boolean>();
	const [websiteURL, setWebsiteURL] = useState<any>('');
	const [brandColors, setBrandColors] = useState(brandDefaultColor);
	const [clickButton, setClickButton] = useState<boolean>(false);
	const [fonts, setFonts] = useState<TFont[]>([]);
	const [response, setResponse] = useState(false);
	const [isValidForm, setIsValidForm] = useState(false);
	const [isLoading, setIsLoading] = useState(false);

	const originalColors = {
		primary: brandDetails?.brand_colors?.primary?.primary ?? brandDefaultColor.primary,
		secondary: brandDetails?.brand_colors?.secondary?.secondary ?? brandDefaultColor.secondary,
		tertiary: brandDetails?.brand_colors?.tertiary?.tertiary ?? brandDefaultColor.tertiary,
	};

	const haveColorsChanged =
		brandColors.primary !== originalColors.primary ||
		brandColors.secondary !== originalColors.secondary ||
		brandColors.tertiary !== originalColors.tertiary;

	const validationSchema = Yup.object({
		slogan_name: Yup.string().nullable().max(24, 'Slogan must be maximum 24 characters.'),
		meta_description: Yup.string()
			.nullable()
			.max(160, 'Meta description must be maximum 160 characters.'),
		privacy_policy: Yup.string().nullable().matches(flexibleUrlRegex, 'Invalid URL format'),
		terms_and_condition: Yup.string()
			.nullable()
			.matches(flexibleUrlRegex, 'Invalid URL format'),
	});

	const formikDetails = useFormik({
		initialValues: {
			slogan: brandDetails?.slogan?.text === null ? 'slogan-image' : 'slogan-text',
			slogan_name: brandDetails?.slogan?.text ?? '',
			select_font_id: brandDetails?.slogan?.font._id ?? fontOptions[0]?._id,
			select_font_weight: brandDetails?.slogan?.font.weight ?? 'normal',
			web_cta: brandDetails?.web_cta ?? 'login',
			meta_title: brandDetails?.web_meta_data?.title ?? '',
			meta_description: brandDetails?.web_meta_data?.description ?? '',
			app_store_url: brandDetails?.integrations?.sdk?.ios?.appstore_link ?? '',
			play_store_url: brandDetails?.integrations?.sdk?.android?.playstore_link ?? '',
			privacy_policy: brandDetails?.privacy_policy ?? '',
			terms_and_condition: brandDetails?.terms_and_condition ?? '',
			faviconIconFileName: '',
			profileLogoFileName: '',
			brandBannerFileName: '',
			sloganImageFileName: '',
			shareImageFileName: '',
			industry_type: brandDetails?.industry_type ?? null,
			reaction_type: brandDetails?.reaction_type ?? 'spark',
			sdk_color_theme: brandDetails?.sdk_color_theme ?? 'light',
		},
		validationSchema,
		validateOnChange: true,
		validateOnMount: true,
		enableReinitialize: true,
		onSubmit: (values) => {
			const payload: any = {
				is_onboarding_step: !isStepCompleted,
				website: websiteURL,
				web_cta: values.web_cta,
				privacy_policy: values.privacy_policy ? values.privacy_policy : null,
				terms_and_condition: values.terms_and_condition ? values.terms_and_condition : null,
				reaction_type: values.reaction_type,
				...(values.faviconIconFileName && { favicon: values.faviconIconFileName }),
				...(values.profileLogoFileName && { profile_logo: values.profileLogoFileName }),
				...(values.brandBannerFileName && { brand_web_logo: values.brandBannerFileName }),
			};

			if (
				(values.slogan === 'slogan-text' && values.slogan_name) ||
				(sloganImage === null && values.slogan_name)
			) {
				payload.slogan = {
					text: values.slogan_name,
					font:
						values.select_font_id || fontOptions
							? {
									id: values.select_font_id
										? values.select_font_id
										: fonts[0]?._id,
									weight: values.select_font_weight ?? 'lighter',
									style: 'normal',
								}
							: null,
				};
				// If there's a slogan image file name, set the payload to the image
			} else if (values.sloganImageFileName) {
				payload.slogan = { image: values.sloganImageFileName };

				// If the slogan is empty and there's an image, set the payload to null
			} else if (
				values.slogan === 'slogan-text' &&
				values.slogan_name === '' &&
				sloganImage
			) {
				payload.slogan = null;

				// If the slogan is empty or image is null, set the payload to null
			} else if (
				(sloganImage === null && values.slogan === 'slogan-image') ||
				(values.slogan_name === '' && values.slogan === 'slogan-text')
			) {
				payload.slogan = null;
			}

			if (
				values.meta_title !== undefined ||
				values.meta_description !== undefined ||
				values.shareImageFileName !== undefined
			) {
				payload.web_meta_data = {
					title: values.meta_title || null,
					description: values.meta_description || null,
					...(values.shareImageFileName && {
						preview_image: values.shareImageFileName,
					}),
				};
			} else {
				payload.web_meta_data = null;
			}

			if (brandColors && !isStepCompleted) {
				payload.brand_colors = brandColors;
			}

			if (haveColorsChanged && brandColors && isStepCompleted) {
				payload.brand_colors = brandColors;
			}

			if (values.app_store_url) {
				payload.appstore_link = values.app_store_url;
			} else {
				payload.appstore_link = null;
			}

			if (values.play_store_url) {
				payload.playstore_link = values.play_store_url;
			} else {
				payload.playstore_link = null;
			}

			if (values.sdk_color_theme) {
				payload.sdk_color_theme = values.sdk_color_theme;
			}

			setIsLoadingBtn(true);
			patchBrandAssetsAPI(payload)
				.then(async (res: any) => {
					if (res?.data) {
						// Update industry type
						if (values?.industry_type) {
							await patchBrandTypeAPI({ industry_type: values.industry_type });
						}
						if (onSuccessStep) await onSuccessStep();
						showNotification('Success!', 'Brand elements updated successfully.');
						if (onStepCompleted) onStepCompleted('TAB_CATEGORIES', 'BRAND_ELEMENTS');

						// Update brand info globally
						if (res?.data?.updated_data?.logo) {
							updateBrandInfoGlobally({
								updatedProfileImage: res?.data?.updated_data?.logo,
							});
						}
					}
				})
				.catch((err) => console.error('SET BRAND ELEMENT ERROR::', err))
				.finally(() => setIsLoadingBtn(false));
		},
	});

	useMemo(() => {
		const ctaType = formikDetails.values.web_cta;
		const appStoreUrl = formikDetails.values.app_store_url || '';
		const playStoreUrl = formikDetails.values.play_store_url || '';
		if (ctaType === 'both' || ctaType === 'app') {
			if (appStoreUrl === '' && playStoreUrl === '') {
				setIsValidForm(false);
				return;
			}

			if (flexibleUrlRegex.test(appStoreUrl) || flexibleUrlRegex.test(playStoreUrl)) {
				setIsValidForm(true);
				return;
			}

			setIsValidForm(false);
		}

		if (ctaType === 'login') {
			setIsValidForm(true);
		}
	}, [
		formikDetails.values.app_store_url,
		formikDetails.values.play_store_url,
		formikDetails.values.web_cta,
	]);

	useEffect(() => {
		// Check if the step is completed
		if (isStepCompleted) {
			setTimeout(() => {
				setClickButton(true);
				setResponse(true);
			}, 300);
		} else {
			// If the onboarding step is not completed, reset both the button click state and response state to false
			setClickButton(false);
			setResponse(false);
		}
	}, [isStepCompleted]);

	useEffect(() => {
		if (fontOptions) {
			setFonts(fontOptions);
		}
	}, [fontOptions]);

	const handleUrlChange = () => {
		setResponse(false);
		setClickButton(false);
		setWebsiteURL('');
		setBrandUrlModalStatus(false);
		setModalStatus(false);
		setBrandColors(brandDefaultColor);
	};

	const extractFilename = (imageURL: string) => {
		if (!imageURL) return '';
		return new URL(imageURL).pathname.split('/').pop();
	};

	const hasPreviewPageBtnEnabled = brandBanner && profileLogo && formikDetails?.isValid;
	const selectedFontIndex = fontOptions.findIndex(
		(font) => font?._id === formikDetails.values.select_font_id,
	);

	const mobileAppUrlsRequired =
		formikDetails.values.web_cta === 'both' || formikDetails.values.web_cta === 'app';

	const updateBrandInfo = (info: any) => {
		setBrandColors({
			primary: info.brand_colors.primary ?? brandDefaultColor.primary,
			secondary: info.brand_colors.secondary ?? brandDefaultColor.secondary,
			tertiary: info.brand_colors.tertiary ?? brandDefaultColor.tertiary,
		});
		formikDetails.setFieldValue('meta_title', info?.title ?? '');
		formikDetails.setFieldValue('meta_description', info?.description ?? '');
		formikDetails.setFieldValue('industry_type', info.industry_type);

		// For images
		setShareImage(info?.preview_image ?? '');
		formikDetails.setFieldValue('shareImageFileName', extractFilename(info.preview_image));

		setBrandBanner(info?.brand_web_logo ?? '');
		formikDetails.setFieldValue('brandBannerFileName', extractFilename(info.brand_web_logo));

		setFaviconIcon(info?.favicon ?? '');
		formikDetails.setFieldValue('faviconIconFileName', extractFilename(info.favicon));

		setProfileLogo(info?.favicon ?? '');
		formikDetails.setFieldValue('profileLogoFileName', extractFilename(info.favicon));
	};

	// SDK Appearance
	const [selectedSdkAppearance, setSelectedSdkAppearance] = useState('light');
	const handleAppearanceChange = (value: string) => {
		setSelectedSdkAppearance(value);
		formikDetails.setFieldValue('sdk_color_theme', value);
	};

	useEffect(() => {
		setIsLoading(true);
		getBrandAssetsAPI()
			.then((res) => {
				if (res.code === 200) {
					setBrandDetails(res.data);
					setWebsiteURL(res.data.website);
					setFaviconIcon(res.data.favicon);
					setProfileLogo(res.data.logo);
					setBrandBanner(res.data.brand_web_logo);
					setShareImage(res.data.web_meta_data?.preview_image);
					setSloganImage(res.data.slogan?.image);
					setBrandColors({
						primary:
							res.data?.brand_colors?.primary?.primary ?? brandDefaultColor.primary,
						secondary:
							res.data?.brand_colors?.secondary?.secondary ??
							brandDefaultColor.secondary,
						tertiary:
							res.data?.brand_colors?.tertiary?.tertiary ??
							brandDefaultColor.tertiary,
					});
					setSelectedSdkAppearance(res?.data?.sdk_color_theme);
					setTimeout(() => {
						formikDetails.setFieldTouched('meta_description', true);
						if (formikDetails.values.slogan === 'slogan-text')
							formikDetails.setFieldTouched('slogan_name', true);
					}, 200);
				}
			})
			.catch((err) => {
				console.log('Error in get brand assets v2 api::', err);
			})
			.finally(() => setIsLoading(false));
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<Card stretch className='mb-0 rounded-4'>
			{source === 'onBoard' && (
				<CardHeader className='pb-0 d-block'>
					<div className='border-bottom fw-semibold w-100 pb-3 d-flex gap-3'>
						<Icon icon='ColorLens' color='primary' size='3x' className='fs-1' />
						<div>
							<p className='small text-gray-600 fw-lighter mb-2'>Step 1 of 4</p>
							{websiteURL ? (
								<>
									<h4 className='fw-semibold text-gray-900'>
										Confirm your brand assets
									</h4>
									<p className='mb-0 fw-lighter text-gray-700'>
										We’ve gathered brand assets from your website. These assets
										will be used across your brand profile and community.
									</p>
								</>
							) : (
								<>
									<h4 className='fw-semibold text-gray-900'>
										Enter your website URL
									</h4>
									<p className='mb-0 fw-lighter text-gray-700'>
										We suggest using your official brand website as the source
										for creating your brand profile and community.
									</p>
								</>
							)}
						</div>
					</div>
				</CardHeader>
			)}
			{source === 'settings' && (
				<CardHeader className='d-flex flex-column align-items-stretch gap-3'>
					<CardLabel>
						<CardTitle tag='h4' className='h5'>
							Brand Elements
						</CardTitle>
					</CardLabel>
				</CardHeader>
			)}
			{isLoading ? (
				<div className='d-flex align-items-center justify-content-center h-100'>
					<Spinner color='primary' />
				</div>
			) : (
				<CardBody isScrollable className={source === 'settings' ? 'pt-0' : 'p-4'}>
					{source === 'settings' && (
						<>
							<div className='row d-flex align-items-end settings-container mb-4'>
								<div className='col'>
									<FormGroup id='url' label='Brand URL' isRequired>
										<Input type='text' value={websiteURL} disabled />
									</FormGroup>
								</div>

								<div className='col-auto'>
									<Button color='primary' className='px-4' isDisable>
										Fetch Brand Elements
									</Button>
								</div>
							</div>
							<div className='col-12'>
								<hr className='mt-3 mb-4 text-gray-300 opacity-50' />
							</div>
						</>
					)}
					{!response && source === 'onBoard' && (
						<BrandURL
							websiteURL={websiteURL}
							onIsLoading={(loading) => setIsLoadingBtn(loading)}
							onWebsiteUrl={(url) => setWebsiteURL(url)}
							onCLickButton={(click) => setClickButton(click)}
							onResponse={(res) => setResponse(res)}
							brandInfo={updateBrandInfo}
						/>
					)}

					{isLoadingBtn && (
						<div className='h-100 d-flex align-items-center justify-content-center'>
							<Spinner color='primary' />
						</div>
					)}

					{clickButton && !isLoadingBtn && (
						<>
							{/* BRAND LOGO's SECTION */}
							<div className='row'>
								<div className='col-12 mb-4'>
									<h5 className='fw-semibold mb-2 text-gray-900'>
										Brand Logo<span className='text-danger'> *</span>
									</h5>
								</div>

								<div className='col-12'>
									<div className='row gap-5'>
										{/* FAVICON */}
										<div className='col-auto'>
											<CardLabel className='fw-semibold mb-3'>
												<small className='text-gray-900'>Favicon</small>
												<Tooltips
													title='On browser tabs'
													className='mb-2 opacity-100'
													flip={['top', 'right']}>
													<Icon
														icon='InfoOutline'
														size='lg'
														className='ms-1 text-gray-600'
													/>
												</Tooltips>
											</CardLabel>

											<div
												className={classNames(
													'p-0 border-radius-8 position-relative',
													styles.faviconIconContainer,
												)}>
												<ImagePreviewAndUploader
													imgPath={faviconIcon}
													width='100%'
													height='100%'
													radius='8px'
													overlay
													isDisabled={
														!hasPermission(
															'brand_assets',
															['edit', 'delete'],
															true,
														)
													}
													icon={false}
													aspectRatio={1}
													targetFileName='brandFavicon'
													modalTitle='Favicon'
													themeColor='light'
													isModalOpen
													onUploadUrlCreate={({ fileName, fileUrl }) => {
														setFaviconIcon(fileUrl);
														formikDetails.setFieldValue(
															'faviconIconFileName',
															fileName,
														);
													}}
													onRemoveImage={() => setFaviconIcon(null)}
												/>
											</div>
											<p className='text-gray-600 mb-0 small mt-3'>
												File type: .jpg, .png, .jpeg
												<br />
												File dimension: 16 x 16
											</p>
										</div>

										{/* PROFILE */}
										<div className='col-auto'>
											<CardLabel className='fw-semibold mb-3'>
												<small className='text-gray-900'>Profile</small>
												<Tooltips
													title='On brand profile image'
													className='mb-2 opacity-100'
													flip={['top', 'right']}>
													<Icon
														icon='InfoOutline'
														size='lg'
														className='ms-1 text-gray-600'
													/>
												</Tooltips>
											</CardLabel>
											<div
												className={classNames(
													'p-0 border-radius-8 position-relative',
													styles.profileLogoContainer,
												)}>
												<ImagePreviewAndUploader
													imgPath={profileLogo}
													width='100%'
													height='100%'
													radius='8px'
													overlay
													icon={false}
													aspectRatio={1}
													targetFileName='brandProfileLogo'
													modalTitle='Brand profile logo'
													themeColor='light'
													isModalOpen
													onUploadUrlCreate={({ fileName, fileUrl }) => {
														setProfileLogo(fileUrl);
														formikDetails.setFieldValue(
															'profileLogoFileName',
															fileName,
														);
													}}
													onRemoveImage={() => setProfileLogo(null)}
													isDisabled={
														!hasPermission(
															'brand_assets',
															['edit', 'delete'],
															true,
														)
													}
												/>
											</div>
											<p className='text-gray-600 mb-0 small mt-3'>
												File type: .jpg, .png, .jpeg
												<br />
												File dimension: 32 x 32
											</p>
										</div>

										{/* BANNER */}
										<div className='col-auto'>
											<CardLabel className='fw-semibold mb-3'>
												<small className='text-gray-900'>Banner</small>
												<Tooltips
													title='On brand feed header'
													className='mb-2 opacity-100'
													flip={['top', 'right']}>
													<Icon
														icon='InfoOutline'
														size='lg'
														className='ms-1 text-gray-600'
													/>
												</Tooltips>
											</CardLabel>
											<div
												className={classNames(
													'p-0 border-radius-8 position-relative',
													styles.bannerImageContainer,
												)}>
												<ImagePreviewAndUploader
													imgPath={brandBanner}
													width='100%'
													height='100%'
													radius='8px'
													overlay
													icon={false}
													targetFileName='brandWebLogo'
													modalTitle='Brand Banner'
													themeColor='light'
													isModalOpen
													onUploadUrlCreate={({ fileName, fileUrl }) => {
														setBrandBanner(fileUrl);
														formikDetails.setFieldValue(
															'brandBannerFileName',
															fileName,
														);
													}}
													onRemoveImage={() => setBrandBanner(null)}
													backgroundSize='auto 98px'
													isDisabled={
														!hasPermission(
															'brand_assets',
															['edit', 'delete'],
															true,
														)
													}
												/>
											</div>
											<p className='text-gray-600 mb-0 small mt-3'>
												File type: .jpg, .png, .jpeg
												<br />
												File dimension: 3 : 1
											</p>
										</div>
									</div>
								</div>
							</div>

							<div className='col-12'>
								<hr className='mt-3 mb-4 text-gray-300 opacity-50' />
							</div>

							{/* BRAND SLOGAN SECTION */}
							<div className='row'>
								<div className='col-12 mb-4'>
									<h5 className='fw-semibold text-gray-900'>Brand Slogan</h5>
									<p className='small text-gray-600'>
										Your brand slogan will appear in the center of the brand
										feed.
									</p>
								</div>
								<div className='col-12 col-xl-7 col'>
									<div className='row'>
										<div className='col-12 mb-3'>
											<ChecksGroup
												className='d-flex gap-3'
												isValid={formikDetails.isValid}
												isTouched={formikDetails.touched.slogan}
												invalidFeedback={formikDetails.errors.slogan}>
												<Checks
													type='radio'
													id='slogan-text'
													label='Custom'
													name='slogan'
													value='slogan-text'
													onChange={formikDetails.handleChange}
													checked={formikDetails.values.slogan}
													className='text-gray-900'
													disabled={isReadOnlyField('brand_assets')}
												/>
												<Checks
													type='radio'
													id='slogan-image'
													label='Slogan Image'
													name='slogan'
													value='slogan-image'
													onChange={formikDetails.handleChange}
													checked={formikDetails.values.slogan}
													className='text-gray-900'
													disabled={isReadOnlyField('brand_assets')}
												/>
											</ChecksGroup>
										</div>
									</div>
									{formikDetails.values.slogan === 'slogan-text' ? (
										<div className='row'>
											<div className='col-12 mb-3'>
												<FormGroup
													id='slogan_name'
													label='Your Slogan'
													currentCharLength={
														formikDetails.values.slogan_name?.length ||
														0
													}
													charLength={24}>
													<Input
														type='text'
														onChange={formikDetails.handleChange}
														onBlur={formikDetails.handleBlur}
														value={formikDetails.values.slogan_name}
														isValid={formikDetails.isValid}
														isTouched={
															(formikDetails.values.slogan_name
																?.length > 0 &&
																formikDetails.touched
																	.slogan_name) as boolean
														}
														invalidFeedback={
															formikDetails.errors
																.slogan_name as string
														}
														disabled={
															formikDetails.values.slogan !==
																'slogan-text' ||
															isReadOnlyField('brand_assets')
														}
														validFeedback='Looks good!'
													/>
												</FormGroup>
											</div>
											<div className='col-6'>
												<InputGroup>
													<InputGroupText
														tag='label'
														htmlFor='select_font_id'>
														Select Font
													</InputGroupText>
													<Select
														id='select_font_id'
														ariaLabel='Select Font'
														onChange={formikDetails.handleChange}
														value={formikDetails.values.select_font_id}
														disabled={isReadOnlyField('brand_assets')}>
														<Options
															list={fonts.map((option) => ({
																label: option.name,
																value: option._id,
															}))}
														/>
													</Select>
												</InputGroup>
											</div>
											<div className='col-6'>
												<InputGroup>
													<InputGroupText
														tag='label'
														htmlFor='select_font_weight'>
														Font Weight
													</InputGroupText>
													<Select
														id='select_font_weight'
														ariaLabel='Font Weight'
														onChange={formikDetails.handleChange}
														value={
															formikDetails.values.select_font_weight
														}
														disabled={isReadOnlyField('brand_assets')}>
														<Options
															list={[
																{
																	label: 'Normal',
																	value: 'normal',
																},
																{
																	label: 'Lighter',
																	value: 'lighter',
																},
																// { label: 'Bold', value: 'bold' },
																{
																	label: 'Bolder',
																	value: 'bolder',
																},
															]}
														/>
													</Select>
												</InputGroup>
											</div>
										</div>
									) : (
										<div className='row'>
											<div className='col-12'>
												<div
													className={classNames(
														'p-0 border-radius-8 position-relative overflow-hidden',
														styles.sloganImageContainer,
													)}>
													<ImagePreviewAndUploader
														imgPath={sloganImage}
														width='100%'
														height='100%'
														radius='8px'
														overlay
														iconSize='fs-1'
														icon={false}
														aspectRatio={4 / 1}
														targetFileName='sloganImage'
														modalTitle='Slogan Image'
														themeColor='light'
														isModalOpen
														onUploadUrlCreate={({
															fileName,
															fileUrl,
														}) => {
															setSloganImage(fileUrl);
															formikDetails.setFieldValue(
																'sloganImageFileName',
																fileName,
															);
														}}
														onRemoveImage={() => setSloganImage(null)}
														isDisabled={
															!hasPermission(
																'brand_assets',
																['edit', 'delete'],
																true,
															)
														}
													/>
												</div>
												<p className='text-gray-600 mb-0 small mt-3'>
													File type: .jpg, .png, .jpeg <br />
													File dimension: 4 : 1
												</p>
											</div>
										</div>
									)}
								</div>
								<div className='col-12 d-flex align-items-center col-xl-5 mt-3 mt-xl-0'>
									{/* eslint-disable-next-line @next/next/no-img-element */}
									<img src={Slogan} alt='Slogan' className='w-100' />
								</div>
							</div>

							<div className='col-12'>
								<hr className='mt-3 mb-4 text-gray-300 opacity-50' />
							</div>

							{/* In Feed Reaction */}
							<div className='row g-4 justify-content-between'>
								<InFeedReactionForm formik={formikDetails} type='onboarding' />
							</div>

							<div className='col-12'>
								<hr className='mt-3 mb-4 text-gray-300 opacity-50' />
							</div>

							{/* CUSTOMIZE YOUR WEB CTA's */}
							<WebCTACustomizer formik={formikDetails} />

							{/* MOBILE APP URL's SECTION */}
							<div className='row mb-4'>
								<div className='col-12'>
									<h5 className='fw-semibold text-gray-900'>Mobile App URLs</h5>
									<p className='small text-gray-600'>
										This link will be used to prompt users to download your app.{' '}
										<span className='fw-semibold text-gray-600'>
											Either the App Store or Play Store link must be
											provided.
										</span>
									</p>
								</div>

								{mobileAppUrlsRequired && (
									<div className='col-12 mb-3'>
										<Alert
											isLight
											color='warning'
											className='d-flex flex-nowrap align-items-center m-0 gap-1 py-2 bg-l10-warning small text-gray-700 border-radius-8'>
											<Icon
												icon='Info'
												color='warning'
												size='lg'
												className='flex-shrink-0'
											/>
											Please provide either an App Store link or a Play Store
											link to proceed.
										</Alert>
									</div>
								)}

								<div className='d-flex flex-column gap-2'>
									<FormGroup label='App Store URL'>
										<InputGroup>
											<InputGroupText>
												<Icon
													icon='CustomApple'
													className={classNames(
														'text-gray-600',
														styles.mobileAppIcon,
													)}
												/>
											</InputGroupText>
											<Input
												id='app_store_url'
												type='text'
												onChange={formikDetails.handleChange}
												onBlur={formikDetails.handleBlur}
												value={formikDetails.values.app_store_url}
												isValid={formikDetails.isValid}
												isTouched={
													!!formikDetails.touched.app_store_url &&
													!!formikDetails.values.app_store_url
												}
												invalidFeedback={
													typeof formikDetails.errors.app_store_url ===
													'string'
														? formikDetails.errors.app_store_url
														: undefined
												}
												validFeedback='Looks good!'
												disabled={isReadOnlyField('brand_assets')}
											/>
										</InputGroup>
									</FormGroup>

									<FormGroup label='Play Store URL'>
										<InputGroup>
											<InputGroupText>
												<Icon
													icon='CustomPlayStore'
													className={classNames(
														'text-gray-600',
														styles.mobileAppIcon,
													)}
												/>
											</InputGroupText>
											<Input
												id='play_store_url'
												type='text'
												onChange={formikDetails.handleChange}
												onBlur={formikDetails.handleBlur}
												value={formikDetails.values.play_store_url}
												isValid={formikDetails.isValid}
												isTouched={
													!!formikDetails.values.play_store_url &&
													!!formikDetails.touched.play_store_url
												}
												invalidFeedback={
													typeof formikDetails.errors.play_store_url ===
													'string'
														? formikDetails.errors.play_store_url
														: undefined
												}
												validFeedback='Looks good!'
												disabled={isReadOnlyField('brand_assets')}
											/>
										</InputGroup>
									</FormGroup>
								</div>
							</div>

							{/* POLICY URL's SECTION */}
							<div className='row'>
								<div className='col-12'>
									<h5 className='fw-semibold text-gray-900'>Policy URLs</h5>
									<p className='small text-gray-600'>
										Include URLs for your Terms and Privacy Policy to display on
										the community platform and redirect users to your site.
									</p>
								</div>
								<div className='d-flex flex-column gap-2'>
									<FormGroup label='Privacy Policy URL'>
										<InputGroup>
											<InputGroupText>
												<Icon
													icon='Link'
													className={classNames(
														'text-gray-600',
														styles.mobileAppIcon,
													)}
												/>
											</InputGroupText>
											<Input
												id='privacy_policy'
												type='text'
												onChange={formikDetails.handleChange}
												onBlur={formikDetails.handleBlur}
												value={formikDetails.values.privacy_policy}
												isValid={formikDetails.isValid}
												isTouched={
													!!formikDetails.values.privacy_policy &&
													!!formikDetails.touched.privacy_policy
												}
												invalidFeedback={
													typeof formikDetails.errors.privacy_policy ===
													'string'
														? formikDetails.errors.privacy_policy
														: undefined
												}
												validFeedback='Looks good!'
												disabled={isReadOnlyField('brand_assets')}
											/>
										</InputGroup>
									</FormGroup>

									<FormGroup label='Terms of Use URL'>
										<InputGroup>
											<InputGroupText>
												<Icon
													icon='Link'
													className={classNames(
														'text-gray-600',
														styles.mobileAppIcon,
													)}
												/>
											</InputGroupText>
											<Input
												id='terms_and_condition'
												type='text'
												onChange={formikDetails.handleChange}
												onBlur={formikDetails.handleBlur}
												value={formikDetails.values.terms_and_condition}
												isValid={formikDetails.isValid}
												isTouched={
													!!formikDetails.values.terms_and_condition &&
													!!formikDetails.touched.terms_and_condition
												}
												invalidFeedback={
													typeof formikDetails.errors
														.terms_and_condition === 'string'
														? formikDetails.errors.terms_and_condition
														: undefined
												}
												validFeedback='Looks good!'
												disabled={isReadOnlyField('brand_assets')}
											/>
										</InputGroup>
									</FormGroup>
								</div>
							</div>

							<div className='col-12'>
								<hr className='mt-3 mb-4 text-gray-300 opacity-50' />
							</div>

							{/* BRAND METADATA SECTION */}
							<div className='row'>
								<div className='col-12 mb-4'>
									<div className='align-items-center d-flex justify-content-between'>
										<div>
											<h5 className='fw-semibold text-gray-900'>
												Image for shared URL
											</h5>
											<p className='small text-gray-600'>
												This information will appear when sharing the brand
												URL.
											</p>
										</div>
										<Button
											type='submit'
											color='primary'
											isOutline
											className='px-4 hover'
											onClick={() => setModalStatus(true)}>
											Preview Metadata
										</Button>

										<PreviewMetadataModal
											isOpen={modalStatus}
											setIsOpen={setModalStatus}
											brandURL={websiteURL}
											metaImage={shareImage ?? ''}
											title={formikDetails.values.meta_title}
											description={formikDetails.values.meta_description}
										/>
									</div>
								</div>
								<div className='col-12 col-xl-6'>
									<FormGroup id='meta_title' label='Page Title' className='mb-3'>
										<Input
											type='text'
											onChange={formikDetails.handleChange}
											onBlur={formikDetails.handleBlur}
											value={formikDetails.values.meta_title}
											isValid={formikDetails.isValid}
											isTouched={formikDetails.touched.meta_title as boolean}
											invalidFeedback={
												formikDetails.errors.meta_title as string
											}
											validFeedback='Looks good!'
											disabled={isReadOnlyField('brand_assets')}
										/>
									</FormGroup>
									<FormGroup
										id='meta_description'
										label='Meta Description'
										currentCharLength={
											formikDetails.values?.meta_description?.length || 0
										}
										charLength={160}>
										<Textarea
											onChange={formikDetails.handleChange}
											onBlur={formikDetails.handleBlur}
											value={formikDetails.values.meta_description}
											isValid={formikDetails.isValid}
											isTouched={
												formikDetails.touched.meta_description as boolean
											}
											invalidFeedback={
												formikDetails.errors.meta_description as string
											}
											validFeedback='Looks good!'
											disabled={isReadOnlyField('brand_assets')}
										/>
									</FormGroup>
								</div>
								<div className='col-12 col-xl-6 mt-3 mt-xl-0'>
									<h5 className='fw-semibold text-gray-900 mb-2'>Image</h5>
									<div
										className={classNames(
											'p-0 border-radius-8 position-relative overflow-hidden',
											styles.shareImageContainer,
										)}>
										<ImagePreviewAndUploader
											imgPath={shareImage}
											width='100%'
											height='100%'
											radius='8px'
											overlay
											icon={false}
											aspectRatio={3 / 1}
											targetFileName='webPreviewImage'
											modalTitle='Meta Image'
											themeColor='light'
											isModalOpen
											onUploadUrlCreate={({ fileName, fileUrl }) => {
												setShareImage(fileUrl);
												formikDetails.setFieldValue(
													'shareImageFileName',
													fileName,
												);
											}}
											onRemoveImage={() => setShareImage(null)}
											isDisabled={
												!hasPermission(
													'brand_assets',
													['edit', 'delete'],
													true,
												)
											}
										/>
									</div>
									<p className='text-gray-600 mb-0 small mt-3'>
										File type: .jpg, .png, .jpeg <br />
										File dimension: 4 : 1
									</p>
								</div>
							</div>

							<div className='col-12'>
								<hr className='mt-3 mb-4 text-gray-300 opacity-50' />
							</div>

							{/* BRAND COLOUERS SECTION */}
							<div className='row'>
								<div className='col-12'>
									<h5 className='fw-semibold text-gray-900'>Brand Color</h5>
									<p className='small text-gray-600'>
										They will be used for interactive elements.
									</p>
								</div>
								<div className='col-12 px-4'>
									<BrandColours
										brandColors={brandColors}
										onColorsChange={setBrandColors}
									/>
								</div>
							</div>

							<div className='col-12'>
								<hr className='mt-3 mb-4 text-gray-300 opacity-50' />
							</div>

							{/* SDK Appearance */}
							<div className='row'>
								<div className='col-12'>
									<h5 className='fw-semibold text-gray-900'>SDK Appearance</h5>
									<p className='small text-gray-600'>
										Choose which color scheme you’d like to use for your SDKs.
									</p>
								</div>
								<SdkAppearanceSelector
									selectedAppearance={selectedSdkAppearance}
									onSelect={handleAppearanceChange}
								/>
							</div>
						</>
					)}
				</CardBody>
			)}
			{websiteURL && !isLoadingBtn && (
				<>
					<div className='px-4'>
						<hr className='my-0 text-gray-300 opacity-50' />
					</div>
					<CardFooter className='min-h-auto'>
						<CardFooterLeft>
							{source === 'onBoard' && (
								<Button
									color='primary'
									isOutline
									className='px-4 hover'
									isDisable={!hasPermission('brand_assets', 'edit')}
									onClick={() => setBrandUrlModalStatus(true)}>
									Change Brand URL
								</Button>
							)}
							<ChangeBrandUrlModal
								brandURL={websiteURL}
								isOpen={BrandUrlModalStatus}
								setIsOpen={setBrandUrlModalStatus}
								handleUrlChange={() => handleUrlChange()}
							/>
						</CardFooterLeft>
						<CardFooterRight>
							<Button
								type='button'
								color='primary'
								className='px-4'
								isLink
								isDisable={!hasPreviewPageBtnEnabled}
								onClick={() => {
									localStorage.setItem(
										'brand_elements',
										JSON.stringify({
											...(formikDetails.values.slogan === 'slogan-text'
												? {
														slogan: {
															text: `${formikDetails.values.slogan_name}`,
															font: `${fonts[selectedFontIndex]?.name}`,
															fontWeight: `${formikDetails.values.select_font_weight}`,
														},
													}
												: {
														sloganImage: sloganImage as string | null,
													}),
											brandLogo: brandBanner,
											favicon: faviconIcon,
											title: `${formikDetails.values.meta_title}`,
											description: `${formikDetails.values.meta_description}`,
										}),
									);
									window.open(
										generatePath(dashboardPagesMenu.brandPreview.path),
										'_blank',
										'noopener,noreferrer',
									);
								}}>
								Preview Page
							</Button>
							<Button
								isDisable={
									!(hasPreviewPageBtnEnabled && faviconIcon && isValidForm) ||
									!hasPermission('brand_assets', ['create', 'edit'], true)
								}
								type='submit'
								color='primary'
								className='px-5'
								onClick={() => {
									formikDetails.handleSubmit();
								}}>
								{source === 'onBoard' ? 'Next' : 'Save'}
							</Button>
						</CardFooterRight>
					</CardFooter>
				</>
			)}
		</Card>
	);
};

export default BrandElements;
