import React, { FC, useEffect, useState } from 'react';
import { FormikProps, useFormik } from 'formik';
import * as Yup from 'yup';
import Link from 'next/link';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Icon from '@components/icon/Icon';
import Spinner from '@components/bootstrap/Spinner';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
	CardLabel,
	CardTitle,
} from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import Input from '@components/bootstrap/forms/Input';
import { useOptionsStore } from '@providers/store';
import showNotification from '@components/extras/showNotification';
import Alert from '@components/bootstrap/Alert';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import { getWhiteLabelSettingsAPI, patchWhiteLabelSettingsAPI } from '@lib/api/v2/brand';
import { errorMessages } from '../../../../public/locales/errors';
import WhiteLabelGuide from './WhiteLabelGuide';

interface WhiteLabelProps {
	onStepCompleted?: (step: string, grp: string) => void;
	updateBrandDetails: () => void;
	onSuccessStep: () => void;
	isStepCompleted: boolean;
}

const WhiteLabel: FC<WhiteLabelProps> = ({
	onStepCompleted,
	updateBrandDetails,
	onSuccessStep,
	isStepCompleted,
}) => {
	const { brand, setBrand } = useOptionsStore();
	const { track } = useRudderEvents();

	const [isLoading, setIsLoading] = useState({ prod: false, qa: false });
	const [urls, setUrls] = useState({ prod: '', qa: '' });
	const [domains, setDomains] = useState({ prod: '', qa: '' });

	const subdomainURL: any = process.env.NEXT_PUBLIC_BRAND_SUBDOMAIN;
	const currentDomain = `${brand?.subdomain}${subdomainURL}`;
	const currentTestDomain = `${brand?.subdomain}.test${subdomainURL}`;

	const updateAllowedDomains = (br: any, val: string, env: string) => {
		const updatedAllowedDomains =
			env === 'prod'
				? [...br.integrations.white_label.allowed_domains, val]
				: [...br.integrations.white_label.test_allowed_domains, val];

		return {
			...br,
			integrations: {
				...br.integrations,
				white_label: {
					...br.integrations.white_label,
					allowed_domains:
						env === 'prod'
							? updatedAllowedDomains
							: br.integrations.white_label.allowed_domains,
					test_allowed_domains:
						env === 'qa'
							? updatedAllowedDomains
							: br.integrations.white_label.test_allowed_domains,
				},
			},
		};
	};

	const handleSubmit = async (values: any, env: 'prod' | 'qa', formik: FormikProps<any>) => {
		const field = env === 'prod' ? 'label_url' : 'test_label_url';
		const url = values[field];

		setIsLoading((prev) => ({ ...prev, [env]: true }));
		setUrls((prev) => ({ ...prev, [env]: url }));

		try {
			const payload = { [field]: url };
			const res = await patchWhiteLabelSettingsAPI(payload);

			if (res.code === 200) {
				showNotification(
					'Success!',
					`Brand white label URL successfully updated for ${env} environment`,
				);

				setBrand(updateAllowedDomains(brand, url, env));
				updateBrandDetails();

				const eventName = isStepCompleted
					? 'WhiteLabelDomainUpdated'
					: 'WhiteLabelDomainAdded';

				track(eventName, {
					production_url: urls.prod,
					qa_url: urls.qa,
				});
			}
		} catch (err: any) {
			console.error('SET WHITE LABEL URL ERROR::', err);
			if (err?.response?.data?.code === '1012') {
				formik.setFieldError(field, errorMessages['1012']);
			}
		} finally {
			setIsLoading((prev) => ({ ...prev, [env]: false }));
		}
	};

	const createValidationSchema = (fieldName: string) => {
		return Yup.object({
			[fieldName]: Yup.string()
				.required('Required')
				.matches(
					/^(?!-)[A-Za-z0-9-]+([-.]?[a-z0-9]+)*\.[A-Za-z]{2,6}$/,
					'Invalid URL format',
				)
				.min(3, 'Subdomain must have at least 3 characters.'),
		});
	};

	const formik: FormikProps<any> = useFormik({
		initialValues: {
			label_url: domains.prod || '',
		},
		validationSchema: createValidationSchema('label_url'),
		validateOnBlur: false,
		validateOnMount: true,
		validateOnChange: true,
		enableReinitialize: true,
		onSubmit: (values) => handleSubmit(values, 'prod', formik),
	});

	const formikQA: FormikProps<any> = useFormik({
		initialValues: {
			test_label_url: domains.qa || '',
		},
		validationSchema: createValidationSchema('test_label_url'),
		validateOnBlur: false,
		validateOnMount: true,
		validateOnChange: true,
		enableReinitialize: true,
		onSubmit: (values) => handleSubmit(values, 'qa', formikQA),
	});

	const handleOnSubmit = () => {
		onSuccessStep();
		if (onStepCompleted) onStepCompleted('TAB_WHITE_LABEL_EMAIL_SENDER', 'BRAND_COMMUNITY');
	};

	useEffect(() => {
		getWhiteLabelSettingsAPI()
			.then((res) => {
				if (res.code === 200) {
					setDomains({
						prod: res?.data?.allowed_domains[0],
						qa: res?.data?.test_allowed_domains[0],
					});
				}
			})
			.catch((err) => {
				console.log('Error in patch white label v2 api::', err);
			});
	}, []);

	return (
		<Card stretch className='mb-0'>
			<CardHeader className='pb-0'>
				<div className='border-bottom fw-semibold w-100 pb-3 d-flex gap-3'>
					<Icon
						icon='Inventory'
						color='primary'
						size='3x'
						className='fs-1 flex-shrink-0'
					/>
					<div>
						<p className='small text-gray-600 fw-lighter mb-2'>Step 2 of 4</p>
						<h4 className='fw-semibold text-gray-900'>Set up white label domain</h4>
						<p className='mb-0 fw-lighter text-gray-700'>
							For a seamless brand experience and better searchability, white label
							your Genuin community (e.g., community.yourbrandname.com). Otherwise,
							Genuin will appear in the URL (e.g.,
							begenuin.com/community/yourbrandname).
						</p>
					</div>
				</div>
			</CardHeader>
			<CardBody isScrollable>
				<div className='row g-4'>
					<div className='col-12'>
						<WhiteLabelGuide currentDomain={currentDomain} />
					</div>
					<div className='col-12'>
						<CardLabel className='mb-3'>
							<CardTitle tag='h5' className='fw-semibold'>
								For Production Environment
							</CardTitle>
						</CardLabel>
						<CardLabel className='mb-3 mt-3'>
							<CardTitle tag='h6' className='fw-semibold'>
								Current Domain : &nbsp;
								{currentDomain && (
									<>
										<Link
											className='fw-semibold text-decoration-none me-2'
											href={`https://${currentDomain}?utm_source=bcc`}
											rel='noreferrer'
											target='_blank'>
											{currentDomain}
										</Link>
										<Icon
											color='success'
											size='lg'
											icon='CheckCircleFilled'
											forceFamily='material'
										/>
									</>
								)}
							</CardTitle>
						</CardLabel>

						<CardLabel className='mb-3 mt-3'>
							<CardTitle tag='h6' className='fw-semibold'>
								White Label URL
							</CardTitle>
						</CardLabel>
						<p className='m-0 text-gray-600'>
							This subdomain will be available on the domain name once you connect
							your domain
						</p>
					</div>

					<div className='col-12 '>
						<form onSubmit={formik.handleSubmit}>
							<div className='row'>
								<div className='col'>
									<FormGroup id='label_url'>
										<Input
											type='text'
											onChange={formik.handleChange}
											onBlur={formik.handleBlur}
											value={formik.values.label_url}
											isValid={formik.isValid}
											isTouched={!!formik.touched.label_url}
											invalidFeedback={
												typeof formik.errors.label_url === 'string'
													? formik.errors.label_url
													: undefined
											}
											validFeedback='Looks good!'
											placeholder='Enter White Label URL'
											disabled={
												isLoading.prod ||
												isReadOnlyField('white_label_settings')
											}
										/>
									</FormGroup>
								</div>
								<div className='col-auto'>
									<Button
										color='primary'
										isLight
										isDisable={
											(isLoading.prod || !formik.isValid || !formik.dirty) &&
											!hasPermission('white_label_settings', [
												'create',
												'edit',
											])
										}
										type={
											!isLoading.prod || formik.isValid ? 'submit' : 'button'
										}>
										{isLoading.prod && <Spinner isSmall className='me-2' />}
										Save
									</Button>
								</div>
							</div>
						</form>
					</div>

					<div className='col-12  border' />

					<div className='col-12 '>
						<CardLabel className='mb-3'>
							<CardTitle tag='h5' className='fw-semibold'>
								For QA Environment
							</CardTitle>
						</CardLabel>
						<CardLabel className='mb-3 mt-3'>
							<CardTitle tag='h6' className='fw-semibold'>
								Current Domain : &nbsp;
								{currentTestDomain && (
									<>
										<Link
											className='fw-semibold text-decoration-none me-2'
											href={`https://${currentTestDomain}?utm_source=bcc`}
											rel='noreferrer'
											target='_blank'>
											{currentTestDomain}
										</Link>
										<Icon
											color='success'
											size='lg'
											icon='CheckCircleFilled'
											forceFamily='material'
										/>
									</>
								)}
							</CardTitle>
						</CardLabel>
						<CardLabel className='mb-3'>
							<CardTitle tag='h6' className='fw-semibold'>
								White Label URL
							</CardTitle>
						</CardLabel>
						<p className='m-0 text-gray-600'>
							This subdomain will be available on the domain name once you connect
							your domain
						</p>
					</div>

					<div className='col-12 '>
						<form onSubmit={formikQA.handleSubmit}>
							<div className='row'>
								<div className='col'>
									<FormGroup id='test_label_url'>
										<Input
											type='text'
											onChange={formikQA.handleChange}
											onBlur={formikQA.handleBlur}
											value={formikQA.values.test_label_url}
											isValid={formikQA.isValid}
											isTouched={!!formikQA.touched.test_label_url}
											invalidFeedback={
												typeof formikQA.errors.test_label_url === 'string'
													? formikQA.errors.test_label_url
													: undefined
											}
											validFeedback='Looks good!'
											placeholder='Enter White Label URL for QA environment'
											disabled={
												isLoading.qa ||
												isReadOnlyField('white_label_settings')
											}
										/>
									</FormGroup>
								</div>
								<div className='col-auto'>
									<Button
										color='primary'
										isLight
										isDisable={
											(isLoading.qa ||
												!formikQA.isValid ||
												!formikQA.dirty) &&
											!hasPermission('white_label_settings', [
												'create',
												'edit',
											])
										}
										type={
											!isLoading.qa || formikQA.isValid ? 'submit' : 'button'
										}>
										{isLoading.qa && <Spinner isSmall className='me-2' />}
										Save
									</Button>
								</div>
							</div>
						</form>
					</div>

					<div className='col-12'>
						<Alert className='bg-gray-100 border-light border-radius-8 fw-medium text-gray-700 py-2'>
							Note, It may take upto 48 hours for your domain’s new DNS records to
							propogate and your site to appear worldwide.
						</Alert>
					</div>
				</div>
			</CardBody>
			<div className='px-4'>
				<hr className='my-0 text-gray-300 opacity-50' />
			</div>
			<CardFooter className='min-h-auto'>
				<CardFooterRight>
					<Button
						type='submit'
						color='primary'
						isLink
						className='px-4'
						isDisable={!hasPermission('white_label_settings', ['create', 'edit'])}
						onClick={() => {
							if (onStepCompleted)
								onStepCompleted('TAB_WHITE_LABEL_EMAIL_SENDER', 'BRAND_COMMUNITY');
						}}>
						Skip for now
					</Button>
					<Button
						type='submit'
						color='primary'
						className='px-4'
						isDisable={
							!domains.prod ||
							!domains.qa ||
							!formik.values.label_url ||
							!hasPermission('white_label_settings', ['create', 'edit'])
						}
						onClick={handleOnSubmit}>
						Continue
					</Button>
				</CardFooterRight>
			</CardFooter>
		</Card>
	);
};

export default WhiteLabel;
