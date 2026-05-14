import React, { useEffect, useState, FC, useCallback } from 'react';
import { useFormik } from 'formik';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
} from '@components/bootstrap/Card';
import Button from '@components/bootstrap/Button';
import CustomSelect from '@components/CustomSelect';
import {
	DEFAULT_PROVIDERS,
	initialValue,
	servicesOptions,
	tableColumnsByService,
	validationSchema,
} from '@common/partial/OutboundCommunications/config';
import Label from '@components/bootstrap/forms/Label';
import Icon from '@components/icon/Icon';
import Checks from '@components/bootstrap/forms/Checks';
import showNotification from '@components/extras/showNotification';
import {
	TEmailServiceProvider,
	TSmsServiceProvider,
	TPushServiceProvider,
	TStepsState,
} from '@common/partial/OutboundCommunications/types';
import SMTPTable from '@common/partial/OutboundCommunications/SMTPTable';
import SmsServiceProvidersForm from '@common/partial/OutboundCommunications/SmsSpForm';
import PushServiceProvidersForm from '@common/partial/OutboundCommunications/PushSpForm';
import EmailServiceProvidersForm from '@common/partial/OutboundCommunications/EmailSpForm';
import OutboundAlerts from '@common/partial/OutboundCommunications/OutboundAlerts';
import { checkStatus, handleVerifiedSenderRequest } from '@lib/api/whiteLabelEmail';
import {
	fetchNotificationProvidersAPI,
	upsertNotificationProvidersAPI,
} from '@lib/api/outboundCommunications';
import Spinner from '@components/bootstrap/Spinner';
import { hasPermission } from '@common/function/permissionUtils';
import { createNewRow } from './functions';
import RemoveSenderModal from './RemoveSenderModal';
import EmailSenderGuide from './EmailSenderGuide';

export const TABS: { title: string; id: string }[] = [
	{ title: 'Email', id: 'email' },
	{ title: 'SMS', id: 'sms' },
	{ title: 'In-App Push ', id: 'push' },
];

const Header = ({ title, className }: { title: string; className?: string }) => {
	return (
		<div className={`col-12 ${className}`}>
			<h5 className='fw-semibold'>{title}</h5>
		</div>
	);
};

interface OutboundCommunicationsProps {
	kind?: string;
	onStepCompleted?: () => void;
}

const OutboundCommunications: FC<OutboundCommunicationsProps> = ({ kind, onStepCompleted }) => {
	const [activeTab, setActiveTab] = useState<string>('email');
	const [selectProvider, setSelectProvider] = useState(DEFAULT_PROVIDERS[activeTab]);
	const [checked, setChecked] = useState(false);
	const [isStatusChecking, setIsStatusChecking] = useState(false);
	const [outboundDetails, setOutboundDetails] = useState<Record<string, any>>({});
	const [loadingDetails, setLoadingDetails] = useState(false);
	const [steps, setSteps] = useState<TStepsState>({ email: 1, sms: 1, push: 1 });
	const [switchModalOpen, setSwitchModalOpen] = useState({ isOpen: false, switch: '' });

	const formHeaders = {
		email: <Header title='SMTP Details' />,
		sms: <Header title='SMS Sender Details' />,
		push: <Header title='Push Notification Details' />,
	};

	const NOTIFICATION_METHODS = ['email', 'sms', 'push'];

	const updateStep = (type: keyof typeof steps, value: number) => {
		setSteps((prev) => ({ ...prev, [type]: value }));
	};

	const onChangeService = (val: string, apiRes?: any) => {
		const existingProvider = apiRes
			? apiRes[`${val}Provider`]
			: outboundDetails[`${val}Provider`];
		setSelectProvider(existingProvider || DEFAULT_PROVIDERS[val]);
		setActiveTab(val);
	};

	const fetchNotificationProviders = async () => {
		fetchNotificationProvidersAPI()
			.then(async (res: any) => {
				setOutboundDetails(res.data.notification_providers);
				onChangeService(activeTab, res?.data?.notification_providers);
				const updatedSteps = Object.fromEntries(
					NOTIFICATION_METHODS.map((type) => [
						type,
						res.data.notification_providers[type] === null ? 1 : 2,
					]),
				);
				setSteps(updatedSteps as TStepsState);
				setChecked(res?.data?.notification_providers?.emailProvider === 'Genuin');
			})
			.catch((error: any) => console.log('Fetch Notification Error ::', error))
			.finally(() => setLoadingDetails(false));
	};

	const handleCheckStatus = async () => {
		try {
			setIsStatusChecking(true);
			const data = await checkStatus();
			if (data.data.is_verified) {
				showNotification(
					<>
						<Icon icon='Done' color='success' size='lg' className='flex-shrink-0' />
						<span className='px-2'>Status updated successfully</span>
					</>,
					'Your sender email has been verified.',
				);
			} else {
				showNotification(
					<>
						<Icon
							icon='ReportProblem'
							color='danger'
							size='lg'
							className='flex-shrink-0'
						/>
						<span className='px-2'>Verification pending</span>
					</>,
					'Your sender email has not been verified yet.',
				);
			}
			setIsStatusChecking(false);
		} catch (error: any) {
			if (error.response.data.code === '5280') {
				showNotification(
					<>
						<Icon icon='Done' color='success' size='lg' className='flex-shrink-0' />
						<span className='px-2'>Status updated successfully</span>
					</>,
					'Your sender email has been verified.',
				);
			} else {
				showNotification('Oops! Something went wrong.', '');
			}
			setIsStatusChecking(false);
		}
	};

	const formik = useFormik({
		// @ts-ignore
		initialValues: initialValue[activeTab][selectProvider],
		// @ts-ignore
		validationSchema: validationSchema[activeTab][selectProvider],
		enableReinitialize: true,
		onSubmit: async (values, { setSubmitting }) => {
			/* Remove keys from the object where the value is an empty string */
			values = Object.fromEntries(Object.entries(values).filter(([, value]) => value !== ''));

			try {
				const isGenuinProvider = selectProvider === 'Genuin';
				let payload = values;

				if (!isGenuinProvider) {
					if (values?.serviceAccount) {
						payload = { ...values, serviceAccount: JSON.parse(values.serviceAccount) };
					}
					payload = { [activeTab]: { ...payload, identifier: selectProvider } };
				}

				const hasServiceUpdated =
					outboundDetails[`${activeTab}Provider`] === selectProvider;

				const res = isGenuinProvider
					? await handleVerifiedSenderRequest(
							hasServiceUpdated ? 'patch' : 'post',
							payload,
					  )
					: await upsertNotificationProvidersAPI(payload);

				if (res?.code === 200) {
					await fetchNotificationProviders();

					if (NOTIFICATION_METHODS.includes(activeTab)) {
						updateStep(activeTab as keyof TStepsState, 2);
					}

					if (hasServiceUpdated) {
						showNotification(
							'Service provider updated successfully',
							'Your service provider details has been updated.',
						);
						return;
					}

					if (isGenuinProvider) {
						showNotification(
							<>
								<Icon
									icon='Check'
									color='success'
									size='lg'
									className='flex-shrink-0'
								/>
								<span className='px-2'>Email Sender created successfully</span>
							</>,
							<span>
								To verify your sender identity, check your inbox at{' '}
								<strong>{values?.from_email}</strong> and forward the verification
								email to <strong>support@begenuin.com</strong>
							</span>,
						);
					} else {
						showNotification(
							'Service provider added successfully',
							'Your service provider has been updated.',
						);
					}
				}
			} catch (error) {
				const errorMessage =
					// @ts-ignore
					error?.response?.data?.data?.err_msg || 'An unknown error occurred.';
				showNotification('Oops something went wrong!', errorMessage);
			} finally {
				setSubmitting(false);
			}
		},
	});

	const onChangeServiceProvider = (val: string | number) => {
		/* If a service provider is already selected, show an alert and open the switch modal */
		if (outboundDetails[`${activeTab}Provider`]) {
			setSwitchModalOpen({ isOpen: true, switch: val as string });
			return;
		}
		setSelectProvider(val as string);
	};

	const updateFormValuesOnEdit = () => {
		const { identifier, novuIdentifier, ...rest } = outboundDetails[activeTab];

		/* If 'serviceAccount' exists in 'rest', convert it to a JSON string. */
		if (rest?.serviceAccount) {
			rest.serviceAccount = JSON.stringify(rest.serviceAccount);
		}

		formik.setValues({ ...formik.initialValues, ...rest });
	};

	// @ts-ignore
	const tableColumns = tableColumnsByService[activeTab][selectProvider];

	const newRow = createNewRow(tableColumnsByService, activeTab, selectProvider, outboundDetails);

	if (
		activeTab === 'email' &&
		typeof outboundDetails?.email === 'object' &&
		outboundDetails?.email !== null &&
		outboundDetails.email.from &&
		outboundDetails.email.replyToEmailAddress
	) {
		Object.assign(newRow[0], {
			from: outboundDetails.email.from,
			replyToEmailAddress: outboundDetails.email.replyToEmailAddress,
			id: outboundDetails.email.id,
		});
	}

	useEffect(() => {
		setLoadingDetails(true);
		fetchNotificationProviders();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const checkGotoNextStep = useCallback(() => {
		if (selectProvider !== 'Genuin') return false;
		if (activeTab === 'email') {
			return !checked;
		}
		return ['sms', 'push'].includes(activeTab);
	}, [activeTab, selectProvider, checked]);

	return (
		<>
			{/* Use for switch provider  */}
			<RemoveSenderModal
				id={outboundDetails?.email?.id ?? NaN}
				isOpen={switchModalOpen.isOpen}
				setIsOpen={() => setSwitchModalOpen({ isOpen: false, switch: '' })}
				onDeleteSuccess={() => {
					setOutboundDetails((prev) => ({
						...prev,
						[activeTab]: null,
						[`${activeTab}Provider`]: null,
					}));
					setSteps((prev) => ({ ...prev, [activeTab]: 1 }));
					setSelectProvider(switchModalOpen?.switch);
					formik.resetForm();
				}}
				activeTab={activeTab}
				selectProvider={selectProvider}
				type='switch'
			/>
			<Card stretch className='mb-0 rounded-4'>
				<CardHeader className='pb-0'>
					<div className='border-bottom fw-semibold w-100 pb-3 d-flex gap-3'>
						{kind !== 'setting' && (
							<Icon
								icon='IntegrationInstructions'
								color='primary'
								size='3x'
								className='fs-1 flex-shrink-0'
							/>
						)}
						<div>
							{kind !== 'setting' && (
								<p className='small text-gray-600 fw-lighter mb-2'>Step 3 of 4</p>
							)}
							<h4 className='fw-semibold text-gray-900'>Outbound Communications</h4>
							<p className='mb-0 fw-lighter text-gray-700'>
								Provide following information to integrate a service provider for
								your outbound communication.
							</p>
						</div>
					</div>
				</CardHeader>
				{loadingDetails && (
					<CardBody className='align-items-center d-flex justify-content-center'>
						<Spinner color='primary' />
					</CardBody>
				)}
				{!loadingDetails && (
					<>
						<CardBody isScrollable>
							{/* Tab Buttons */}
							<div className='d-flex overflow-y-scroll gap-2 border-bottom mt-2 mb-3 sdk-tabs'>
								{TABS.map((tab) => (
									<Button
										key={tab.id}
										className={`p-1 px-2 rounded-0 d-flex align-items-center text-gray-700 fw-medium border-2 ${
											activeTab === tab.id ? 'active text-primary' : ''
										}`}
										style={{ whiteSpace: 'nowrap' }}
										onClick={() => onChangeService(tab.id)}>
										{tab.title}
									</Button>
								))}
							</div>

							{/* Service Provider Dropdown */}
							<div className='row'>
								<div className='mb-4 mt-3 col-6'>
									<Label htmlFor='ServiceProvider'>
										Service Provider <span className='text-danger'>*</span>
									</Label>
									<CustomSelect
										disabled={
											!hasPermission('brand_assets', ['create', 'edit'])
										}
										options={servicesOptions[activeTab]}
										placeholder='Select Provider'
										value={selectProvider}
										onChange={onChangeServiceProvider}
										showSelected
										badge={{
											content: (
												<span className='border border-success fw-medium bg-success-subtle text-success px-2 border-radius-8'>
													Active
												</span>
											),
											value:
												outboundDetails[`${activeTab}Provider`] ||
												DEFAULT_PROVIDERS[activeTab],
										}}
									/>
								</div>
							</div>

							{/* White Label Email Sender Toggle */}
							{selectProvider === 'Genuin' && activeTab === 'email' && (
								<div className='row'>
									{steps.email === 1 && (
										<>
											<OutboundAlerts type='email-sender-info' />
											<EmailSenderGuide />
										</>
									)}
									<div className='col-12 my-2'>
										<hr className='text-gray-300 opacity-50' />
									</div>
									<div className='row mb-4'>
										<div className='col-auto'>
											<Checks
												id='showSidePanel'
												type='switch'
												disabled={
													!hasPermission('brand_assets', [
														'create',
														'edit',
													])
												}
												onChange={(e: any) => {
													setChecked(e.target.checked);
												}}
												checked={checked}
												className='w-40px h-24px cursor-pointer'
											/>
										</div>
										<div className='col'>
											<h5 className='form-label text-gray-900'>
												White label email sender
											</h5>
											<p className='mb-0 small text-gray-700'>
												White label your email sender to have your brand
												elements in all communications.
											</p>
										</div>
									</div>
									{outboundDetails?.emailProvider === 'Genuin' && (
										<div className='col-12'>
											{!outboundDetails.email.verified && (
												<p>
													Verification confirmed but not updated here?{' '}
													{!isStatusChecking && (
														<Button
															isLink
															onClick={handleCheckStatus}
															className='text-primary px-0 py-2 text-decoration-underline'>
															Recheck Status
														</Button>
													)}
													{isStatusChecking && (
														<Button
															isLink
															className='text-primary px-0 py-2 fw-normal'>
															Checking...
														</Button>
													)}
												</p>
											)}
										</div>
									)}
								</div>
							)}

							{/* Forms & Table View */}
							{((activeTab === 'email' && checked) ||
								(activeTab === 'email' && selectProvider !== 'Genuin')) && (
								<>
									{steps.email === 1 && (
										<EmailServiceProvidersForm
											serviceProvider={
												selectProvider as TEmailServiceProvider
											}
											formik={formik}
											header={formHeaders.email}
										/>
									)}
									{steps.email === 2 && outboundDetails.email !== null && (
										<SMTPTable
											onUpdateDeleteSuccess={fetchNotificationProviders}
											selectProvider={selectProvider as TPushServiceProvider}
											activeTab={activeTab}
											columns={tableColumns}
											row={newRow}
											formik={formik}
											outboundDetails={outboundDetails}
											onEdit={updateFormValuesOnEdit}
										/>
									)}
								</>
							)}

							{activeTab === 'sms' && (
								<>
									{steps.sms === 1 && (
										<SmsServiceProvidersForm
											serviceProvider={selectProvider as TSmsServiceProvider}
											formik={formik}
											header={
												selectProvider === 'Genuin' ? null : formHeaders.sms
											}
										/>
									)}
									{steps.sms === 2 && outboundDetails.sms !== null && (
										<SMTPTable
											onUpdateDeleteSuccess={fetchNotificationProviders}
											selectProvider={selectProvider as TPushServiceProvider}
											activeTab={activeTab}
											columns={tableColumns}
											row={newRow}
											formik={formik}
											outboundDetails={outboundDetails}
											onEdit={updateFormValuesOnEdit}
										/>
									)}
								</>
							)}

							{activeTab === 'push' && (
								<>
									{steps.push === 1 && (
										<PushServiceProvidersForm
											serviceProvider={selectProvider as TPushServiceProvider}
											formik={formik}
											header={
												selectProvider === 'Genuin'
													? null
													: formHeaders.push
											}
										/>
									)}
									{steps.push === 2 && outboundDetails.push !== null && (
										<SMTPTable
											onUpdateDeleteSuccess={fetchNotificationProviders}
											selectProvider={selectProvider as TPushServiceProvider}
											activeTab={activeTab}
											columns={tableColumns}
											row={newRow}
											formik={formik}
											outboundDetails={outboundDetails}
											onEdit={updateFormValuesOnEdit}
										/>
									)}
								</>
							)}

							{/* Alert Message */}
							{activeTab === 'email' &&
								selectProvider === 'Genuin' &&
								steps?.email === 2 && (
									<OutboundAlerts
										type='sender-verification'
										email={outboundDetails?.email?.from}
									/>
								)}
						</CardBody>
						{/* Button to submit and save the form */}
						{steps[activeTab as keyof TStepsState] === 1 && (
							<CardFooter className='min-h-auto'>
								<CardFooterRight>
									<Button
										type='submit'
										color='primary'
										onClick={() => {
											// Proceed to the next onboarding step if the service provider hasn't changed and the view is not 'setting'
											if (checkGotoNextStep() && kind !== 'setting') {
												onStepCompleted?.();
											} else {
												formik.handleSubmit();
											}
										}}
										isDisable={
											((!checked && selectProvider === 'Genuin') ||
												!formik.dirty ||
												!formik.isValid ||
												formik.isSubmitting) &&
											!hasPermission('brand_assets', ['create', 'edit'], true)
										}>
										{formik.isSubmitting && <Spinner isSmall inButton />}
										Save
									</Button>
								</CardFooterRight>
							</CardFooter>
						)}

						{/* Verify if the provider has been added during the onboarding flow, and display the continue button to move to the next step */}
						{steps[activeTab as keyof TStepsState] === 2 && kind !== 'setting' && (
							<CardFooter className='min-h-auto'>
								<CardFooterRight>
									<Button
										type='submit'
										color='primary'
										isDisable={
											!hasPermission('brand_assets', ['create', 'edit'], true)
										}
										onClick={() => {
											if (onStepCompleted) onStepCompleted();
										}}>
										Continue
									</Button>
								</CardFooterRight>
							</CardFooter>
						)}
					</>
				)}
			</Card>
		</>
	);
};

export default OutboundCommunications;
