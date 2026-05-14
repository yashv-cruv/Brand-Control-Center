import React, { useEffect, useState } from 'react';
import { Form, Formik } from 'formik';
import Card, {
	CardBody,
	CardFooter,
	CardHeader,
	CardLabel,
	CardSubTitle,
	CardTitle,
} from '@components/bootstrap/Card';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Button from '@components/bootstrap/Button';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import Tooltips from '@components/bootstrap/Tooltips';
import Icon from '@components/icon/Icon';
import { getThirdPartySsoDetailsAPI, updateSsoConfigurationAPI } from '@lib/api/sso';
import showNotification from '@components/extras/showNotification';
import Spinner from '@components/bootstrap/Spinner';
import { useRudderEvents } from '@providers/useRudderAnalytics';
import { formValidationSchema } from '@common/partial/Settings/SsoConfiguration/formValidationSchema';
import { inputFieldStyles } from '@common/partial/Settings/SsoConfiguration/styles';
import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import ParamsInput from './ParamsInput';
import InfoMappingFields from './InfoMappingFields';

const SetupSso = () => {
	const { track } = useRudderEvents();
	const styles = inputFieldStyles();
	const [isShowSecret, setIsShowSecret] = useState(false);
	const [ssoDetails, setSsoDetails] = useState<any>({});
	const [isUpdating, setIsUpdating] = useState(false);

	const firstClient = (ssoDetails?.clients && ssoDetails?.clients[0]) || {};

	const formInitialValue: any = {
		name: ssoDetails?.name ?? '',
		clientId: firstClient.clientId ?? '',
		clientSecret: firstClient?.clientSecret ?? '',
		thirdPartyId: ssoDetails?.thirdPartyId ?? '',

		isOidcDiscoveryEndpoint: ssoDetails?.oidcDiscoveryEndpoint ? 'true' : 'false',
		oidcDiscoveryEndpoint: ssoDetails?.oidcDiscoveryEndpoint ?? '',
		authorisedEndpointBodyParams: ssoDetails?.authorizationEndpointQueryParams ?? [],
		userInfoMap: ssoDetails?.userInfoMap ?? [
			{ key: 'userid', value: '' },
			{ key: 'email', value: '' },
			{ key: 'emailVerified', value: '' },
		],
		scopes: firstClient?.scope ?? ['openid', 'profile', 'email'],
		authEndpoint: ssoDetails?.authorizationEndpoint ?? '',
		authEndpointQueryParams: ssoDetails?.authorizationEndpointQueryParams ?? [],
		tokenEndpoint: ssoDetails?.tokenEndpoint ?? '',
		tokenEndpointBodyParams: ssoDetails?.tokenEndpointBodyParams ?? [],
		userInfoEndpoint: ssoDetails?.userInfoEndpoint ?? '',
	};

	useEffect(() => {
		getThirdPartySsoDetailsAPI()
			.then((data) => {
				if (data.code === 200 && data.data.configs) {
					const userMappingArray = Object.entries(
						data.data.configs.userInfoMap.fromUserInfoAPI,
					).map(([key, value]) => {
						return { key, value };
					});

					setSsoDetails({ ...data.data.configs, userInfoMap: [...userMappingArray] });
				}
			})
			.catch(() => null);
	}, []);

	const updateSsoDetails = (values: any, actions: any) => {
		const userMappingObj = values.userInfoMap.reduce(
			(acc: { [key: string]: string }, item: { [key: string]: string }) => {
				acc[item.key] = item.value; // Set the key-value pair in the accumulator
				return acc;
			},
			{},
		);

		const payload = {
			cta_display_name: values.name,
			client_id: values.clientId,
			client_secret: values.clientSecret,
			...(values.thirdPartyId && { third_party_id: values.thirdPartyId }),
			is_OIDC_given: values.isOidcDiscoveryEndpoint === 'true',
			...(values.oidcDiscoveryEndpoint && { OIDC_endpoint: values.oidcDiscoveryEndpoint }),
			authorization_end_point_query_params:
				values.isOidcDiscoveryEndpoint === 'true'
					? values.authorisedEndpointBodyParams
					: values.authEndpointQueryParams,

			...(values.authEndpoint && { authorization_end_point: values.authEndpoint }),
			scopes: values.scopes,
			...(values.tokenEndpoint && { token_end_point: values.tokenEndpoint }),
			...(values.tokenEndpointBodyParams.length > 0 && {
				token_end_point_body_params: values.tokenEndpointBodyParams,
			}),
			...(values.userInfoEndpoint && { user_info_end_point: values.userInfoEndpoint }),
			user_mapping_obj: userMappingObj,
		};
		setIsUpdating(true);
		updateSsoConfigurationAPI(payload)
			.then((data) => {
				if (data.code === 200) {
					showNotification('Success!', 'SSO configuration successfully updated.');
					actions.setValues({
						...values,
						userInfoMap: values.userInfoMap.map(
							({ key, value }: { key: string; value: string }) => ({
								key,
								value,
							}),
						),
					});
					track('SingleSignOnSetup', payload);
				}
			})
			.catch(() => null)
			.finally(() => setIsUpdating(false));
	};

	return (
		<Formik
			validateOnBlur
			validateOnChange
			enableReinitialize
			initialValues={formInitialValue}
			validationSchema={formValidationSchema}
			onSubmit={updateSsoDetails}>
			{({
				errors,
				touched,
				values,
				isValid,
				dirty,
				setFieldValue,
				setFieldTouched,
				handleChange,
				handleBlur,
			}: any) => (
				<Form className='h-100'>
					<Card stretch className='mb-0 rounded-1'>
						<CardHeader className='pb-0'>
							<div className='d-flex w-100 border-2 border-bottom'>
								<CardLabel>
									<CardTitle tag='h4' className='h5'>
										Setup Single Sign On (SSO)
									</CardTitle>
									<CardSubTitle className='text-gray-700 mb-4 fw-normal'>
										Configure SSO settings to enable users to log in once and
										gain access to all integrated platforms effortlessly.
									</CardSubTitle>
								</CardLabel>
							</div>
						</CardHeader>

						<CardBody isScrollable>
							{/* TITLE SECTION */}
							<div className='row g-4'>
								<div className='col-12'>
									<CardLabel>
										<CardSubTitle className='fw-semibold'>
											Primary Details
										</CardSubTitle>
									</CardLabel>
								</div>

								<FormGroup
									className='col-6'
									id='name'
									label='CTA Display Name'
									tooltipText='The name displayed on the call-to-action button for SSO.'
									isRequired>
									<Input
										name='name'
										value={values.name}
										isValid={touched.name && !errors.name}
										isTouched={touched.name}
										invalidFeedback={errors.name}
										onChange={handleChange}
										onBlur={handleBlur}
										placeholder='Enter CTA Display Name'
										disabled={isReadOnlyField('sso')}
									/>
								</FormGroup>

								<FormGroup
									className='col-6'
									id='clientId'
									label='Client ID'
									tooltipText='Unique identifier assigned to your application for authentication.'
									isRequired>
									<Input
										name='clientId'
										value={values.clientId}
										isValid={touched.clientId && !errors.clientId}
										isTouched={touched.clientId}
										invalidFeedback={errors.clientId}
										onChange={handleChange}
										onBlur={handleBlur}
										placeholder='Enter Client ID'
										autoComplete='off'
										disabled={isReadOnlyField('sso')}
									/>
								</FormGroup>

								<FormGroup
									className={`${styles.secretInput} col-6`}
									id='clientSecret'
									label='Client Secret'
									isRequired>
									<Input
										name='clientSecret'
										value={values.clientSecret}
										isValid={touched.clientSecret && !errors.clientSecret}
										isTouched={touched.clientSecret}
										invalidFeedback={errors.clientSecret}
										onChange={handleChange}
										onBlur={handleBlur}
										type={isShowSecret ? 'text' : 'password'}
										placeholder='Enter Client Secret'
										className='pe-5'
										autoComplete='off'
										disabled={isReadOnlyField('sso')}
									/>
									<Icon
										icon='RemoveRedEye'
										onClick={() => setIsShowSecret(!isShowSecret)}
										className={`eye-icon ${
											isShowSecret ? 'text-primary' : 'text-body-tertiary'
										}`}
									/>
								</FormGroup>

								<FormGroup
									className='col-6'
									id='thirdPartyId'
									label='Third Party ID'
									tooltipText='Optional ID for integrating third-party services, if applicable'>
									<Input
										name='thirdPartyId'
										value={values.thirdPartyId}
										isValid={touched.thirdPartyId && !errors.thirdPartyId}
										isTouched={touched.thirdPartyId}
										invalidFeedback={errors.thirdPartyId}
										onChange={handleChange}
										onBlur={handleBlur}
										placeholder='Enter Third Party ID'
										disabled={isReadOnlyField('sso')}
									/>
								</FormGroup>
							</div>

							{/* DIVIDER */}
							<div className='row my-4'>
								<div className='col-12'>
									<div className='d-flex border-bottom border-2' />
								</div>
							</div>

							{/* OIDC DISCOVERY ENDPOINT SECTION */}
							<div className='row g-4'>
								<div className='col-12'>
									<CardLabel>
										<CardSubTitle className='fw-semibold'>
											Have an “OIDC Discovery Endpoint”?
											<Tooltips
												title='This is used to automatically fetch OpenID Connect configuration.'
												placement='top'
												className='mb-2'>
												<Icon
													icon='InfoOutline'
													className='ms-1 text-gray-600'
													size='lg'
												/>
											</Tooltips>
										</CardSubTitle>
									</CardLabel>

									<ChecksGroup
										className='d-flex gap-4 mt-4'
										isValid={
											touched.isOidcDiscoveryEndpoint &&
											!errors.isOidcDiscoveryEndpoint
										}
										isTouched={touched.isOidcDiscoveryEndpoint}
										invalidFeedback={errors.isOidcDiscoveryEndpoint}>
										<Checks
											type='radio'
											id='true'
											label='Yes'
											name='isOidcDiscoveryEndpoint'
											value='true'
											onChange={handleChange}
											checked={values.isOidcDiscoveryEndpoint}
											isInline
											disabled={isReadOnlyField('sso')}
										/>
										<Checks
											type='radio'
											id='false'
											label='No'
											name='isOidcDiscoveryEndpoint'
											value='false'
											onChange={handleChange}
											checked={values.isOidcDiscoveryEndpoint}
											isInline
											disabled={isReadOnlyField('sso')}
										/>
									</ChecksGroup>
								</div>

								<FormGroup
									className='col-12'
									id='scopes'
									label='Scope'
									tooltipText='These are the permissions or access levels required during authentication'>
									<ParamsInput
										id='scope'
										values={values}
										invalidFeedback={touched.scopes ? errors.scopes : ''}
										setFieldValue={setFieldValue}
										setFieldTouched={setFieldTouched}
										nonRemovableTags={['openid', 'profile', 'email']}
									/>
								</FormGroup>

								{values.isOidcDiscoveryEndpoint === 'true' && (
									<>
										<FormGroup
											className='col-12'
											id='oidcDiscoveryEndpoint'
											label='OIDC Discovery Endpoint'
											tooltipText='This URL is used to automatically fetch OpenID Connect configuration'
											isRequired>
											<Input
												name='oidcDiscoveryEndpoint'
												value={values.oidcDiscoveryEndpoint}
												isValid={
													touched.oidcDiscoveryEndpoint &&
													!errors.oidcDiscoveryEndpoint
												}
												isTouched={touched.oidcDiscoveryEndpoint}
												invalidFeedback={errors.oidcDiscoveryEndpoint}
												onChange={handleChange}
												onBlur={handleBlur}
												placeholder='Enter string'
												disabled={isReadOnlyField('sso')}
											/>
										</FormGroup>

										<FormGroup
											className='col-12'
											id='authorisedEndpointBodyParams'
											label='Authorised Endpoint Body Params'
											tooltipText='These are optional parameters sent in the body of the authorized endpoint request.'>
											<ParamsInput
												id='authorisedEndpointBodyParams'
												values={values}
												invalidFeedback={
													touched.authorisedEndpointBodyParams
														? errors.authorisedEndpointBodyParams
														: ''
												}
												setFieldValue={setFieldValue}
												setFieldTouched={setFieldTouched}
											/>
										</FormGroup>
									</>
								)}

								{/* OIDS DISCOVERY = FALSE */}
								{values.isOidcDiscoveryEndpoint === 'false' && (
									<>
										<FormGroup
											className='col-12'
											id='authEndpoint'
											label='Authorization Endpoint'
											tooltipText='This is the URL used to authorize the user for access to your application'
											isRequired>
											<Input
												name='authEndpoint'
												value={values.authEndpoint}
												isValid={
													touched.authEndpoint && !errors.authEndpoint
												}
												isTouched={touched.authEndpoint}
												invalidFeedback={errors.authEndpoint}
												onChange={handleChange}
												onBlur={handleBlur}
												placeholder='Enter string'
												disabled={isReadOnlyField('sso')}
											/>
										</FormGroup>

										<FormGroup
											className='col-12'
											id='authEndpointQueryParams'
											label='Authorization Endpoint Query Params'
											tooltipText='These are the optional parameters passed in the query string for authorization'>
											<ParamsInput
												id='authEndpointQueryParams'
												values={values}
												invalidFeedback={
													touched.authEndpointQueryParams
														? errors.authEndpointQueryParams
														: ''
												}
												setFieldValue={setFieldValue}
												setFieldTouched={setFieldTouched}
											/>
										</FormGroup>

										<FormGroup
											className='col-12'
											id='tokenEndpoint'
											label='Token Endpoint'
											tooltipText='This will be used to retrieve the authentication token after authorization'
											isRequired>
											<Input
												name='tokenEndpoint'
												value={values.tokenEndpoint}
												isValid={
													touched.tokenEndpoint && !errors.tokenEndpoint
												}
												isTouched={touched.tokenEndpoint}
												invalidFeedback={errors.tokenEndpoint}
												onChange={handleChange}
												onBlur={handleBlur}
												placeholder='Enter string'
												disabled={isReadOnlyField('sso')}
											/>
										</FormGroup>

										<FormGroup
											className='col-12'
											id='tokenEndpointBodyParams'
											label='Token Endpoint Body Params'
											tooltipText='This will be used to retrieve the authentication token after authorization'>
											<ParamsInput
												id='tokenEndpointBodyParams'
												values={values}
												invalidFeedback={
													touched.tokenEndpointBodyParams
														? errors.tokenEndpointBodyParams
														: ''
												}
												setFieldValue={setFieldValue}
												setFieldTouched={setFieldTouched}
											/>
										</FormGroup>

										<FormGroup
											className='col-12'
											id='userInfoEndpoint'
											label='User Info Endpoint'
											tooltipText='This URL will help fetch user details after authentication'
											isRequired>
											<Input
												name='userInfoEndpoint'
												value={values.userInfoEndpoint}
												isValid={
													touched.userInfoEndpoint &&
													!errors.userInfoEndpoint
												}
												isTouched={touched.userInfoEndpoint}
												invalidFeedback={errors.userInfoEndpoint}
												onChange={handleChange}
												onBlur={handleBlur}
												placeholder='Enter string'
												disabled={isReadOnlyField('sso')}
											/>
										</FormGroup>
									</>
								)}
							</div>

							{/* USER INFO MAPPING SECTION */}
							<div className='row mt-4'>
								<div className='col-12'>
									<CardLabel>
										<CardSubTitle className='fw-semibold'>
											User Info Mapping
										</CardSubTitle>
									</CardLabel>
								</div>

								<div className='d-flex'>
									<div className='col-12 border rounded-1 border-2 p-3 mt-3'>
										<div className='row'>
											<div className='col-6'>
												<CardLabel>
													<CardSubTitle className='fw-medium'>
														Key
													</CardSubTitle>
												</CardLabel>
											</div>
											<div className='col-6'>
												<CardLabel>
													<CardSubTitle className='fw-medium'>
														Value
													</CardSubTitle>
												</CardLabel>
											</div>

											<div className='col-12 mt-3'>
												<InfoMappingFields
													values={values}
													handleChange={handleChange}
												/>
											</div>
										</div>
									</div>
								</div>
							</div>
						</CardBody>

						<CardFooter className='pt-0'>
							<div className='d-flex justify-content-end w-100 border-2 border-top pt-4'>
								<Button
									color='primary'
									type='submit'
									isDisable={
										!dirty ||
										!isValid ||
										isUpdating ||
										!hasPermission('sso', ['create', 'edit'])
									}>
									{isUpdating && <Spinner isSmall inButton />}
									Save
								</Button>
							</div>
						</CardFooter>
					</Card>
				</Form>
			)}
		</Formik>
	);
};

export default SetupSso;
