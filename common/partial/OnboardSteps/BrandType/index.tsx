import { FC, useEffect, useRef, useState } from 'react';
import { useFormik } from 'formik';
import Button from '@components/bootstrap/Button';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
} from '@components/bootstrap/Card';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import showNotification from '@components/extras/showNotification';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';
import Alert from '@components/bootstrap/Alert';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import CustomSelect from '@components/CustomSelect';
import { useOptionsStore } from '@providers/store';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import { getBrandTypeAPI, patchBrandTypeAPI } from '@lib/api/v2/brand';

interface IBrandType {
	onStepCompleted: (isRmnBrand: boolean) => void;
	onSuccessStep: () => Promise<void>;
	isStepCompleted: boolean;
}

interface BrandDetails {
	type: number;
	traffic: string;
	industry_type: number | null;
}

const INDUSTRY_TYPES = [
	{ label: 'Automotive', value: 1 },
	{ label: 'Delivery/E-commerce', value: 2 },
	{ label: 'Fintech', value: 3 },
	{ label: 'Food', value: 4 },
	{ label: 'Healthcare', value: 5 },
	{ label: 'Media & Entertainment', value: 6 },
	{ label: 'Retail', value: 7 },
];

const BrandType: FC<IBrandType> = ({ onStepCompleted, onSuccessStep, isStepCompleted }) => {
	const isInitialLoading = useRef(true);
	const { track } = useRudderEvents();
	const { brandInfo, setBrandInfo } = useOptionsStore();
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [brandDetails, setBrandDetails] = useState<BrandDetails>({
		type: 1,
		industry_type: null,
		traffic: '1M - 5M',
	});

	// Define the form submit
	const formik = useFormik({
		initialValues: {
			category: brandDetails?.type ?? 1,
			traffic: brandDetails?.traffic ?? '1M - 5M',
			industryType: brandDetails?.industry_type ?? null,
		},
		enableReinitialize: true,
		onSubmit: (values) => {
			const newCategory =
				typeof values.category === 'string'
					? parseInt(values?.category, 10)
					: values.category;
			const payload = {
				type: newCategory,
				traffic: values.traffic,
				industry_type: values?.industryType,
			};

			setIsLoading(true);
			patchBrandTypeAPI(payload)
				.then(async ({ code }) => {
					if (code === 200) {
						if (brandInfo) {
							setBrandInfo({
								...brandInfo,
								type: values.category,
								traffic: values.traffic,
							});
						}
						if (isStepCompleted) {
							track('BrandTypeEdited', {
								brand_business_category: payload.type,
								traffic_range: payload.traffic,
							});
						} else {
							track('BrandTypeAdded', {
								brand_business_category: payload.type,
								traffic_range: payload.traffic,
							});
						}

						await onSuccessStep();

						const isRmnBrand = values.traffic !== 'under 1M' && values.category === 1;
						onStepCompleted(isRmnBrand); // go to next onboarding step accoding to brand type
						showNotification('Success!', 'Brand type has been updated successfully.');
					}
				})
				.catch((err) => {
					console.log('Error in patch brand types v2 api::', err);
				})
				.finally(() => {
					setIsLoading(false);
				});
		},
	});

	// ===== Category change event START =====
	const handleCategoryClick = (category: number) => {
		if (isReadOnlyField('brand_type')) return;
		formik.setFieldValue('category', category);
	};

	const onCategoryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (isReadOnlyField('brand_type')) return;
		formik.setFieldValue(e.target.name, Number(e.target.value));
	};

	const handleKeyPress = (event: React.KeyboardEvent<HTMLDivElement>, category: number) => {
		if (isReadOnlyField('brand_type')) return;
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			handleCategoryClick(category);
		}
	};
	// ===== Category change event END =====

	useEffect(() => {
		getBrandTypeAPI()
			.then(({ code, data }) => {
				if (code === 200) {
					setBrandDetails(data);
				}
			})
			.catch((err) => console.log('Error in get brand types v2 api::', err))
			.finally(() => {
				isInitialLoading.current = false;
			});
	}, []);

	return (
		<>
			{/* add alert modal */}
			<Card stretch className='mb-0'>
				<CardHeader className='pb-0'>
					<div className='border-bottom fw-semibold w-100 pb-3 d-flex gap-3'>
						<Icon icon='Cases' color='primary' size='3x' className='fs-1' />
						<div>
							<p className='small text-gray-600 fw-lighter mb-2'>Step 1 of 3</p>
							<h4 className='fw-semibold text-gray-900'>Choose your brand type</h4>
							<p className='mb-0 fw-lighter text-gray-700'>
								Help us determine if your brand is suitable to launch a Community
								Media Network. We'll build your Network based on your brand type.
							</p>
						</div>
					</div>
				</CardHeader>
				<CardBody isScrollable>
					{isInitialLoading.current ? (
						<div className='d-flex align-items-center justify-content-center h-100'>
							<Spinner color='primary' />
						</div>
					) : (
						<>
							<div className='col-12 mb-4'>
								<div className='row align-items-center'>
									<div className='col-6'>
										<p className='fw-semibold mb-0 fs-15px'>
											Select your industry type
											<span className='text-danger'> *</span>
										</p>
										<small className='text-gray-600'>
											Let us understand you better by setting an industry type
										</small>
									</div>
									<div className='col-6 d-flex justify-content-end'>
										<CustomSelect
											options={INDUSTRY_TYPES}
											placeholder='Select type'
											value={formik.values.industryType ?? ''}
											onChange={(value) => {
												formik.setFieldValue('industryType', value);
											}}
											showSelected
											inputStyle={{ minWidth: '210px' }}
											disabled={isReadOnlyField('brand_type')}
										/>
									</div>
								</div>
							</div>
							<div className='col-12 mb-4'>
								<p className='fw-semibold mb-3 fs-15px'>
									Select your brand's business category
									<span className='text-danger'> *</span>
								</p>
								<FormGroup>
									<ChecksGroup isInline className='d-flex gap-3 category'>
										<div
											className={`category-box ${
												formik.values.category === 1 ? 'active' : ''
											}`}
											onClick={() => handleCategoryClick(1)}
											onKeyPress={(event) => handleKeyPress(event, 1)}
											role='button'
											tabIndex={0}
											aria-pressed={formik.values.category === 1}
											aria-labelledby='categoryOneLabel'
											id='categoryOne'>
											<Icon
												icon='ShoppingCart'
												className='flex-shrink-0'
												size='2x'
												style={{ color: '#6C5DD3' }}
											/>
											<Checks
												type='radio'
												id='categoryOne'
												label='Retail Network/ Marketplace'
												name='category'
												value={1}
												onChange={onCategoryChange}
												checked={formik.values.category === 1}
												disabled={isReadOnlyField('brand_type')}
											/>
										</div>
										<div
											className={`category-box ${
												formik.values.category === 2 ? 'active' : ''
											}`}
											onClick={() => handleCategoryClick(2)}
											onKeyPress={(event) => handleKeyPress(event, 2)}
											role='button'
											tabIndex={0}
											aria-pressed={formik.values.category === 2}
											aria-labelledby='categoryTwoLabel'
											id='categoryTwo'>
											<Icon
												icon='VideoLibrary'
												className='flex-shrink-0'
												size='2x'
												color='secondary'
											/>
											<Checks
												type='radio'
												id='categoryTwo'
												label='Media'
												name='category'
												value={2}
												onChange={onCategoryChange}
												checked={formik.values.category === 2}
												disabled={isReadOnlyField('brand_type')}
											/>
										</div>
										<div
											className={`category-box ${
												formik.values.category === 3 ? 'active' : ''
											}`}
											onClick={() => handleCategoryClick(3)}
											onKeyPress={(event) => handleKeyPress(event, 3)}
											role='button'
											tabIndex={0}
											aria-pressed={formik.values.category === 3}
											aria-labelledby='categoryThreeLabel'
											id='categoryThree'>
											<Icon
												icon='ShoppingBag'
												className='flex-shrink-0'
												size='2x'
												color='warning'
											/>
											<Checks
												type='radio'
												id='categoryThree'
												label='Consumer'
												name='category'
												value={3}
												onChange={onCategoryChange}
												checked={formik.values.category === 3}
												disabled={isReadOnlyField('brand_type')}
											/>
										</div>
									</ChecksGroup>
								</FormGroup>
								{formik.values.category === 2 && (
									<Alert className='border-radius-8 small mb-4 bg-l10-warning d-flex align-items-start gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2 mt-4'>
										<Icon
											icon='Info'
											color='warning'
											className='flex-shrink-0 fs-4'
										/>
										Sorry, the Community Media Network for Media Brand is still
										in development. Stay tuned!
									</Alert>
								)}
								{formik.values.category === 3 && (
									<Alert className='border-radius-8 small mb-4 bg-l10-warning d-flex align-items-start gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2 mt-4'>
										<Icon
											icon='Info'
											color='warning'
											className='flex-shrink-0 fs-4'
										/>
										Sorry, the Community Media Network for Consumer Brand is
										still in development. Stay tuned!
									</Alert>
								)}
							</div>
							<div className='col-12'>
								<p className='fw-semibold mb-3 fs-15px'>
									Select your brand’s traffic range
									<span className='text-danger'> *</span>
								</p>
								<FormGroup>
									<ChecksGroup isInline className='d-flex gap-3'>
										<div
											className={
												formik.values.traffic === 'under 1M'
													? 'traffic-box active '
													: 'traffic-box'
											}>
											<Checks
												className='fs-5'
												type='radio'
												id='trafficOne'
												label='Under 1M'
												name='traffic'
												value='under 1M'
												onChange={formik.handleChange}
												checked={formik.values.traffic}
												disabled={isReadOnlyField('brand_type')}
											/>
										</div>
										<div
											className={
												formik.values.traffic === '1M - 5M'
													? 'traffic-box active '
													: 'traffic-box'
											}>
											<Checks
												className='fs-5'
												type='radio'
												id='trafficTwo'
												label='1M - 5M'
												name='traffic'
												value='1M - 5M'
												onChange={formik.handleChange}
												checked={formik.values.traffic}
												disabled={isReadOnlyField('brand_type')}
											/>
										</div>
										<div
											className={
												formik.values.traffic === '5M - 10M'
													? 'traffic-box active '
													: 'traffic-box'
											}>
											<Checks
												className='fs-5'
												type='radio'
												id='trafficThree'
												label='5M - 10M'
												name='traffic'
												value='5M - 10M'
												onChange={formik.handleChange}
												checked={formik.values.traffic}
												disabled={isReadOnlyField('brand_type')}
											/>
										</div>
										<div
											className={
												formik.values.traffic === 'More than 10M'
													? 'traffic-box active '
													: 'traffic-box'
											}>
											<Checks
												className='fs-5'
												type='radio'
												id='trafficFour'
												label='More than 10M'
												name='traffic'
												value='More than 10M'
												onChange={formik.handleChange}
												checked={formik.values.traffic}
												disabled={isReadOnlyField('brand_type')}
											/>
										</div>
									</ChecksGroup>
								</FormGroup>
								{formik.values.category === 1 &&
									formik.values.traffic === 'under 1M' && (
										<Alert className='border-radius-8 small mb-4 bg-l10-warning d-flex align-items-start gap-2 flex-lg-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2 mt-4'>
											<Icon
												icon='Info'
												color='warning'
												className='flex-shrink-0 fs-4'
											/>
											We're sorry, but you can't launch a Community Media
											Network due to traffic being under 1M. However, you can
											still create and publish your brand community.
										</Alert>
									)}
							</div>
						</>
					)}
				</CardBody>
				<div className='px-4'>
					<hr className='my-0 text-gray-300 opacity-50' />
				</div>
				<CardFooter className='min-h-auto'>
					<CardFooterRight>
						<Button
							type='submit'
							color='primary'
							isDisable={
								!hasPermission('brand_type', ['create', 'edit'], true) ||
								isLoading ||
								!formik.values.category ||
								!formik.values.traffic ||
								!formik.values.industryType
							}
							onClick={() => formik.handleSubmit()}>
							{isLoading && <Spinner isSmall className='me-2' />} Continue
						</Button>
					</CardFooterRight>
				</CardFooter>
			</Card>
		</>
	);
};

export default BrandType;
