import { useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import classNames from 'classnames';
import type { Meta, StoryObj } from '@storybook/react';
import Card, {
	CardBody,
	CardFooter,
	CardFooterLeft,
	CardFooterRight,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import Icon from '@components/icon/Icon';
import Button from '@components/bootstrap/Button';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Select from '@components/bootstrap/forms/Select';
import Alert from '@components/bootstrap/Alert';
import { Options } from '@components/bootstrap/Option';
import { isReadOnlyField } from '@common/function/permissionUtils';
import { flexibleUrlRegex } from '@lib/regex';
import Slogan from '@assets/img/slogan.jpg';
import InFeedReactionForm from '@common/partial/Settings/PlayerControls/InFeedReactionForm';
import { useOnboardBrandElementsStyles } from '@common/partial/OnboardSteps/BrandElements/styles';
import BrandColoursComponent, {
	brandDefaultColor,
} from '@common/partial/OnboardSteps/BrandElements/BrandColours';
import { ImagePreviewCard } from '../../Common/ImagePreviewAndUploader.stories';
import { WebCTAs } from './WebCTACustomizer.stories';
import { SdkAppearance } from './SdkAppearanceSelector.stories';

const fontOptions = [
	{
		_id: '65f04ccf322929c13ba07080',
		name: 'Roboto',
	},
	{
		_id: '65f04ccf322929c13ba07081',
		name: 'Open Sans',
	},
	{
		_id: '65f04ccf322929c13ba07082',
		name: 'Montserrat',
	},
	{
		_id: '65f04ccf322929c13ba07083',
		name: 'Poppins',
	},
	{
		_id: '65f04ccf322929c13ba07084',
		name: 'Lato',
	},
];

const meta: Meta = {
	title: 'Components/Feature/Brand Assets/Brand Assets',
	// component: BrandElements,
	tags: ['autodocs'],
	parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj;

// ── Stories ───────────────────────────────────────────────────────────────────

const BrandAssetsComponent = ({ source, websiteURL }: { source: string; websiteURL?: string }) => {
	const styles = useOnboardBrandElementsStyles();
	const [brandColors, setBrandColors] = useState(brandDefaultColor);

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
			slogan: 'slogan-text',
			slogan_name: '',
			select_font_id: fontOptions[0]?._id,
			select_font_weight: 'normal',
			web_cta: 'login',
			meta_title: '',
			meta_description: '',
			app_store_url: '',
			play_store_url: '',
			privacy_policy: '',
			terms_and_condition: '',
			faviconIconFileName: '',
			profileLogoFileName: '',
			brandBannerFileName: '',
			sloganImageFileName: '',
			shareImageFileName: '',
			industry_type: null,
			reaction_type: 'spark',
			sdk_color_theme: 'light',
		},
		validationSchema,
		validateOnChange: true,
		validateOnMount: true,
		enableReinitialize: true,
		onSubmit: (values) => {
			console.log('values', values);
		},
	});

	const mobileAppUrlsRequired =
		formikDetails.values.web_cta === 'both' || formikDetails.values.web_cta === 'app';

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
			<CardBody isScrollable className={source === 'settings' ? 'pt-0' : 'p-4 h-100'}>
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
							<ImagePreviewCard
								imgPath={null}
								isDisabled={false}
								label='Favicon'
								tooltipTitle='On browser tabs'
								containerWidth={100}
								containerHeight={100}
								fileDimension='16 x 16'
							/>

							{/* PROFILE */}
							<ImagePreviewCard
								imgPath={null}
								isDisabled={false}
								label='Profile'
								tooltipTitle='On brand profile image'
								containerWidth={100}
								containerHeight={100}
								fileDimension='32 x 32'
							/>

							{/* BANNER */}
							<ImagePreviewCard
								imgPath={null}
								isDisabled={false}
								label='Banner'
								tooltipTitle='On brand feed header'
								containerWidth={300}
								containerHeight={100}
								fileDimension='3 : 1'
							/>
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
							Your brand slogan will appear in the center of the brand feed.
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
											formikDetails.values.slogan_name?.length || 0
										}
										charLength={24}>
										<Input
											type='text'
											onChange={formikDetails.handleChange}
											onBlur={formikDetails.handleBlur}
											value={formikDetails.values.slogan_name}
											isValid={formikDetails.isValid}
											isTouched={
												(formikDetails.values.slogan_name?.length > 0 &&
													formikDetails.touched.slogan_name) as boolean
											}
											invalidFeedback={
												formikDetails.errors.slogan_name as string
											}
											disabled={
												formikDetails.values.slogan !== 'slogan-text' ||
												isReadOnlyField('brand_assets')
											}
											validFeedback='Looks good!'
										/>
									</FormGroup>
								</div>
								<div className='col-6'>
									<InputGroup>
										<InputGroupText tag='label' htmlFor='select_font_id'>
											Select Font
										</InputGroupText>
										<Select
											id='select_font_id'
											ariaLabel='Select Font'
											onChange={formikDetails.handleChange}
											value={formikDetails.values.select_font_id}
											disabled={isReadOnlyField('brand_assets')}>
											<Options
												list={fontOptions.map((option) => ({
													label: option.name,
													value: option._id,
												}))}
											/>
										</Select>
									</InputGroup>
								</div>
								<div className='col-6'>
									<InputGroup>
										<InputGroupText tag='label' htmlFor='select_font_weight'>
											Font Weight
										</InputGroupText>
										<Select
											id='select_font_weight'
											ariaLabel='Font Weight'
											onChange={formikDetails.handleChange}
											value={formikDetails.values.select_font_weight}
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
									<ImagePreviewCard
										imgPath={null}
										isDisabled={false}
										// label='Banner'
										tooltipTitle='On brand feed header'
										containerWidth={400}
										containerHeight={100}
										fileDimension='4 : 1'
									/>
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

				{/* InFeedReactionForm */}
				<div className='row g-4 justify-content-between'>
					<InFeedReactionForm formik={formikDetails} type='onboarding' />
				</div>
				<div className='col-12'>
					<hr className='mt-3 mb-4 text-gray-300 opacity-50' />
				</div>
				{/* CUSTOMIZE YOUR WEB CTA's */}
				<WebCTAs initialCta='both' />
				{/* MOBILE APP URL's SECTION */}
				<div className='row mb-4'>
					<div className='col-12'>
						<h5 className='fw-semibold text-gray-900'>Mobile App URLs</h5>
						<p className='small text-gray-600'>
							This link will be used to prompt users to download your app.{' '}
							<span className='fw-semibold text-gray-600'>
								Either the App Store or Play Store link must be provided.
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
								Please provide either an App Store link or a Play Store link to
								proceed.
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
										typeof formikDetails.errors.app_store_url === 'string'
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
										typeof formikDetails.errors.play_store_url === 'string'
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
							Include URLs for your Terms and Privacy Policy to display on the
							community platform and redirect users to your site.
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
										typeof formikDetails.errors.privacy_policy === 'string'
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
										typeof formikDetails.errors.terms_and_condition === 'string'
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
				{/* BRAND COLOUERS SECTION */}
				<div className='row'>
					<div className='col-12'>
						<h5 className='fw-semibold text-gray-900'>Brand Color</h5>
						<p className='small text-gray-600'>
							They will be used for interactive elements.
						</p>
					</div>
					<div className='col-12 px-4'>
						<BrandColoursComponent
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
					<SdkAppearance />
				</div>
			</CardBody>
			<CardFooter className='min-h-auto'>
				<CardFooterLeft>
					{source === 'onBoard' && (
						<Button
							color='primary'
							isOutline
							className='px-4 hover'
							// isDisable={!hasPermission('brand_assets', 'edit')}
							// onClick={() => setBrandUrlModalStatus(true)}
						>
							Change Brand URL
						</Button>
					)}
					{/* <ChangeBrandUrlModal
						brandURL={websiteURL}
						isOpen={BrandUrlModalStatus}
						setIsOpen={setBrandUrlModalStatus}
						handleUrlChange={() => handleUrlChange()}
					/> */}
				</CardFooterLeft>
				<CardFooterRight>
					<Button
						type='button'
						color='primary'
						className='px-4'
						isLink
						// isDisable={!hasPreviewPageBtnEnabled}
					>
						Preview Page
					</Button>
					<Button
						// isDisable={
						// 	!(hasPreviewPageBtnEnabled && faviconIcon && isValidForm) ||
						// 	!hasPermission('brand_assets', ['create', 'edit'], true)
						// }
						type='submit'
						color='primary'
						className='px-5'
						// onClick={() => {
						// 	formikDetails.handleSubmit();
						// }}
					>
						{source === 'onBoard' ? 'Next' : 'Save'}
					</Button>
				</CardFooterRight>
			</CardFooter>
		</Card>
	);
};

// OnBoard mode — URL not yet entered; shows the BrandURL entry step.
export const Default: Story = {
	render: () => <BrandAssetsComponent source='onBoard' />,
};

// OnBoard mode — website URL already entered; shows confirmed assets state.
export const WithWebsiteURL: Story = {
	render: () => <BrandAssetsComponent source='onBoard' websiteURL='https://example.com' />,
};

// Settings page variant.
export const SettingsMode: Story = {
	render: () => <BrandAssetsComponent source='settings' websiteURL='https://example.com' />,
};
