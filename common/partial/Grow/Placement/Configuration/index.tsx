import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { Formik } from 'formik';
import * as Yup from 'yup';
import Button from '@components/bootstrap/Button';
import Card, {
	CardBody,
	CardFooter,
	CardFooterRight,
	CardHeader,
} from '@components/bootstrap/Card';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Tooltips from '@components/bootstrap/Tooltips';
import CustomSelect from '@components/CustomSelect';
import Tabs from '@components/Tabs';
import Icon from '@components/icon/Icon';
import { useOptionsStore } from '@providers/store';
import { getPlacementDetailsAPI } from '@lib/api/placement';
import showNotification from '@components/extras/showNotification';
import { hasPermission } from '@common/function/permissionUtils';
import EnvironmentSelector from '@components/EnvironmentSelector';
import { updatePlacementAPI } from '@lib/api/v2/placement';
import { ConfigureView } from './ConfigureView';
import { ExpandView } from './ExpandView';
import { ImplementationGuide } from './ImplementationGuide';
import {
	PlacementData,
	PlacementFormData,
	PlacementAPIResponse,
	defaultPlacementForm,
} from '../types';
import { FilterBar } from './FilterBar';
import PlacementCode from '../PlacementCode';
import PlacementPreview from './PlacementPreview';

const PlacementLayoutFieldLabel = () => {
	return (
		<>
			Placement layout
			<Tooltips
				className='ms-1 mb-2'
				title='Placement layout render based on the availability of content'>
				<Icon icon='InfoOutline' className='ms-2 fs-5 text-gray-600' />
			</Tooltips>
		</>
	);
};

const validationSchema = Yup.object().shape({
	name: Yup.string()
		.required('Required field')
		.min(3, 'Name must be at least 3 characters long')
		.max(50, 'Name must be between 3 to 50 characters')
		.test('not-only-spaces', 'Invalid name', (value: any) => value?.trim() !== ''),
});

const Configuration: React.FC<{ isLive: boolean; setIsLive: (isLive: boolean) => void }> = ({
	isLive,
	setIsLive,
}) => {
	const router = useRouter();
	const { id, type } = router.query;
	const isRetailBrand = useOptionsStore((state) => state?.brandInfo?.type === 1);
	const [activeTab, setActiveTab] = useState('Configure View');
	const [modalStatus, setModalStatus] = useState<boolean>(false);
	const [placementDetails, setPlacementDetails] = useState<PlacementFormData | null>(null);
	const [placementDetailsForCode, setPlacementDetailsForCode] =
		useState<PlacementFormData | null>(null);
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [error, setError] = useState<string | null>(null);
	const [isSaving, setIsSaving] = useState<boolean>(false);
	const [dropdownItems, setDropdownItems] = useState<any>({});
	const [placementData, setPlacementData] = useState<PlacementData | null>(null);
	const [hasGridLayoutError, setHasGridLayoutError] = useState<boolean>(false);

	// Function to map form data to API payload
	const mapFormDataToAPI = (formData: PlacementFormData) => {
		let environments = { ...formData.environments };
		if (formData.environmentSelection?.environment_type === 'global') {
			// Copy web config to app config for API
			environments = {
				web: { ...formData.environments.web },
				app: { ...formData.environments.web },
			};
		}
		return {
			name: formData.name,
			feed_type: formData.feed_type,
			type: formData.type,
			environments,
			// Include environment_type in API payload
			environment_type: formData.environmentSelection?.environment_type || 'environment',
			environment: formData.environmentSelection?.environment || 'web',
			// Include octo_settings at root level
			octo_settings: formData.octo_settings || {
				content_order: ['agent_text'],
			},
		};
	};

	// Function to get button text
	const getButtonText = () => {
		// if (isSaving) return 'Saving...';
		if (type !== 'new') return 'Update & Generate Placement Code';
		return 'Save & Generate Placement Code';
	};

	const validateDropdownValues = (data: any) => {
		if (data?.placement_brand_ids && data?.placement_brand_ids.length === 0) {
			return 'Required Field';
		}
		if (data?.community_ids && data?.community_ids.length === 0) {
			return 'Select Community';
		}
		if (data?.community_loop_ids && data?.community_loop_ids.length === 0) {
			return 'Select Groups';
		}
		if (Object.keys(data).length === 0) {
			return 'Required Field';
		}
		return null;
	};

	// Function to save placement data
	const savePlacementData = async (values: PlacementFormData) => {
		// console.log('Saving placement data:', values);
		setPlacementDetailsForCode(values);
		// setModalStatus(true); // Open placement code modal
		// return;
		setIsSaving(true);
		// setError(null);
		try {
			const payload = { ...mapFormDataToAPI(values), is_live: isLive, ...dropdownItems };
			// Remove feed_type from payload if it hasn't changed and no dropdown selections are made
			if (
				placementDetails?.feed_type === values?.feed_type &&
				Object.keys(dropdownItems).length === 0
			) {
				delete payload.feed_type;
			}

			// Validate required dropdown selections when feed type is specified
			// if (payload?.feed_type && Object.keys(dropdownItems).length > 0) {
			if (payload?.feed_type) {
				const errorMessage = validateDropdownValues(dropdownItems);
				if (errorMessage) {
					setIsSaving(false);
					setError(errorMessage);
					return;
				}
			}

			if (!id || typeof id !== 'string') {
				throw new Error('Invalid placement ID');
			}

			// console.log('Updating existing placement with ID:', id);
			// Update existing placement
			await updatePlacementAPI(payload, id);
			await refreshPlacementDetails(id);

			// console.log('Placement saved successfully:', response);
			showNotification('Success', 'Placement updated successfully!');
			setModalStatus(true); // Open placement code modal
		} catch (err: any) {
			console.error('Error saving placement:', err);
			showNotification('Error', 'Failed to update placement');
		} finally {
			setIsSaving(false);
		}
	};

	// Function to map API response to form data
	const mapPlacementDataToForm = (apiData: PlacementAPIResponse): PlacementFormData => {
		// If we have existing placement data, merge it with defaults
		// console.log('Mapping API data to form:', apiData);
		if (apiData) {
			// Determine environment selection from API response
			let environmentSelection = {
				environment_type: 'specific' as 'global' | 'specific',
				environment: 'web' as 'web' | 'app',
			};

			// Check if API has environment_type data
			if (apiData.environment_type) {
				environmentSelection.environment_type = apiData.environment_type;

				// For environment type, ensure we have a valid environment selected
				if (apiData.environment_type === 'specific') {
					const envValue = apiData.environment || apiData.activeEnvironment;
					environmentSelection.environment =
						envValue === 'web' || envValue === 'app' ? envValue : 'web';
				}
				// For global type, environment field is not needed but we'll keep it for consistency
				else if (apiData.environment_type === 'global') {
					environmentSelection.environment = 'web'; // Default for global
				}
			}
			// Fallback: Check environmentSelection in API response
			else if (apiData.environmentSelection) {
				environmentSelection = {
					environment_type: apiData.environmentSelection.environment_type || 'specific',
					environment:
						apiData.environmentSelection.environment ||
						(apiData.activeEnvironment === 'web' || apiData.activeEnvironment === 'app'
							? apiData.activeEnvironment
							: 'web'),
				};
			}
			// Final fallback: Use activeEnvironment from API
			else {
				environmentSelection = {
					environment_type: 'specific',
					environment:
						apiData.activeEnvironment === 'web' || apiData.activeEnvironment === 'app'
							? apiData.activeEnvironment
							: 'web',
				};
			}

			return {
				name: apiData.name || '',
				feed_type: apiData.feed_type || 'brand',
				type: apiData.type || 'grid',
				is_live: apiData.is_live || false,
				environments: {
					web: {
						configure_view: {
							...defaultPlacementForm.environments.web.configure_view,
							...(apiData.environments?.web?.configure_view || {}),
						},
						expand_view: {
							...defaultPlacementForm.environments.web.expand_view,
							...(apiData.environments?.web?.expand_view || {}),
						},
						implementation_guide: {
							...defaultPlacementForm.environments.web.implementation_guide,
							...(apiData.environments?.web?.implementation_guide || {}),
						},
					},
					app: {
						configure_view: {
							...defaultPlacementForm.environments.app.configure_view,
							...(apiData.environments?.app?.configure_view || {}),
						},
						expand_view: {
							...defaultPlacementForm.environments.app.expand_view,
							...(apiData.environments?.app?.expand_view || {}),
						},
						implementation_guide: {
							...defaultPlacementForm.environments.app.implementation_guide,
							...(apiData.environments?.app?.implementation_guide || {}),
						},
					},
				},
				activeEnvironment: apiData.activeEnvironment || 'web',
				// Use the properly mapped environment selection
				environmentSelection,
				// Include octo_settings at root level with backward compatibility
				octo_settings: apiData.octo_settings || {
					content_order: ['agent_text'],
				},
			};
		}
		return defaultPlacementForm;
	};

	const refreshPlacementDetails = useCallback(
		async (placementId: string, withLoading = false) => {
			if (withLoading) setIsLoading(true);
			try {
				const response = await getPlacementDetailsAPI(placementId);
				const mappedData = mapPlacementDataToForm(response.data);
				setPlacementDetails(mappedData);
				setIsLive(mappedData.is_live);
				setPlacementData({
					community_ids: response?.data?.community_ids || [],
					community_loop_ids: response?.data?.community_ids || [],
					placement_brand_ids: response?.data?.placement_brand_ids || [],
					placement_brands: response?.data?.placement_brands || [],
					styles: response?.data?.styles || [],
					communities: response?.data?.communities || [],
					community_loops: response?.data?.community_loops || [],
				});
			} catch (err: any) {
				console.error('Error fetching placement details:', err);
			} finally {
				if (withLoading) setIsLoading(false);
			}
		},
		[setIsLive],
	);

	// Check if any style has an empty 'sections' array and return showDropdown and showConfig
	const hasEmptySections = useCallback(() => {
		const styles = placementData?.styles || [];
		const stylesLength = styles.length;
		const hasStylesWithoutSections = styles.some((style) => style.sections.length !== 0);
		const hasStylesWithSubtitle = styles.some((style) => style.sub_title);

		let showDropdown = false;
		let showConfig = false;

		if (stylesLength === 1) {
			showDropdown = false;
			showConfig = hasStylesWithoutSections;
		} else if (stylesLength > 1) {
			showDropdown = hasStylesWithoutSections;
			showConfig = hasStylesWithoutSections;
		}

		return { showDropdown, showConfig, hasStylesWithSubtitle };
	}, [placementData?.styles]);

	// Fetch placement details when component mounts and ID exists
	useEffect(() => {
		if (id && typeof id === 'string') {
			refreshPlacementDetails(id, true);
		}
	}, [id, refreshPlacementDetails]);

	const initialValues: PlacementFormData = placementDetails || defaultPlacementForm;

	const primaryStyleId = useCallback(
		() => placementData?.styles[0]?._id || '',
		[placementData?.styles],
	);

	const canEditOrCreate = !hasPermission('placement', ['create', 'edit'], true);

	return (
		<>
			<PlacementCode
				isOpen={modalStatus}
				setIsOpen={setModalStatus}
				placementId={id?.toString() || ''}
				placementDetails={
					placementDetailsForCode
						? {
								...placementDetailsForCode,
								styles: placementData?.styles || [],
								communities: placementData?.communities || [],
								community_loops: placementData?.community_loops,
								placement_brands: placementData?.placement_brands || [],
								placement_brand_ids: placementData?.placement_brand_ids || [],
								community_ids: placementData?.community_ids || [],
								community_loop_ids: placementData?.community_loop_ids || [],
							}
						: null
				}
				placementStyleId={primaryStyleId()}
			/>

			{!isLoading && (
				<Formik
					validationSchema={validationSchema}
					initialValues={initialValues}
					enableReinitialize
					onSubmit={savePlacementData}>
					{(formik) => (
						<>
							<Card className='mt-3 p-3 rounded-1'>
								<div className='row'>
									<div className='col-12 col-lg-5 mb-3 mb-lg-0'>
										<FormGroup>
											<InputGroup>
												<InputGroupText
													tag='label'
													htmlFor='name'
													className='text-gray-600 fw-medium'>
													Placement Name
												</InputGroupText>
												<Input
													id='name'
													aria-label='name'
													onChange={(e) => {
														formik.handleChange(e);
													}}
													value={formik.values.name}
													invalidFeedback={formik.errors.name}
													isTouched={formik.touched.name}
													placeholder='Enter Placement Name'
													disabled={canEditOrCreate}
												/>
											</InputGroup>
										</FormGroup>
									</div>
									<div className='col-12 col-lg-7'>
										<div className='row'>
											<div className='col-6 col-lg-6'>
												<InputGroup className='w-100 flex-nowrap'>
													<InputGroupText className='text-gray-600 fw-medium'>
														Feed Type
													</InputGroupText>
													<CustomSelect
														options={[
															{ label: 'Brand Feed', value: 'brand' },
															{
																label: 'Community Feed',
																value: 'community',
															},
															{ label: 'Group Feed', value: 'group' },
														]}
														placeholder='Select'
														value={formik.values.feed_type}
														onChange={(value) => {
															setError(null);
															setDropdownItems({});
															formik.setFieldValue(
																'feed_type',
																value,
															);
														}}
														className='flex-fill'
														inputStyle={{
															borderRadius: '0px 12px 12px 0px',
														}}
														showSelected
														disabled={canEditOrCreate}
													/>
												</InputGroup>
											</div>
											<div className='col-6 col-lg-6'>
												<InputGroup className='w-100 flex-nowrap'>
													<InputGroupText className='text-gray-600 fw-medium'>
														<PlacementLayoutFieldLabel />
													</InputGroupText>
													<CustomSelect
														options={[
															{
																label: 'Dynamic',
																value: 'dynamic',
																disabled: false,
																tooltip:
																	'Dynamic selection is not available for now',
															},
															{
																label: 'Carousel',
																value: 'carousel',
															},
															{ label: 'Feed', value: 'feed' },
															{
																label: 'Standard Wall',
																value: 'standard_wall',
																disabled: true,
																tooltip:
																	'Standard Wall selection is not available for now',
															},
															{ label: 'Grid', value: 'grid' },
														]}
														placeholder='Select'
														value={formik.values.type}
														onChange={(value) => {
															formik.setFieldValue('type', value);
															// Reset "outside_on_bottom" when the view type is changed to 'grid'
															if (value === 'grid') {
																formik.setFieldValue(
																	'environments.web.configure_view.outside_on_bottom',
																	{},
																);
																formik.setFieldValue(
																	'environments.app.configure_view.outside_on_bottom',
																	{},
																);
															}
														}}
														className='flex-fill'
														inputStyle={{
															borderRadius: '0px 12px 12px 0px',
														}}
														showSelected
														disabled={canEditOrCreate}
													/>
												</InputGroup>
											</div>
										</div>
									</div>
								</div>
							</Card>
							<Card stretch className='h-100 rounded-0 shadow-none bg-transparent'>
								<div className='row h-100'>
									<div className='col-8'>
										<FilterBar
											isRetailBrand={isRetailBrand}
											feedType={formik.values.feed_type}
											initialFeedType={formik.initialValues.feed_type}
											placementData={placementData}
											onChange={setDropdownItems}
											error={error}
											setError={setError}
										/>
										<Card className='p-3 rounded-1 mb-0'>
											<PlacementPreview
												placementDetails={{
													...formik.values,
													_id: id?.toString() || '',
													styles: placementData?.styles || [],
													communities: placementData?.communities || [],
													community_loops: placementData?.community_loops,
													placement_brands:
														placementData?.placement_brands || [],
													placement_brand_ids:
														dropdownItems?.placement_brand_ids ||
														placementData?.placement_brand_ids ||
														[],
													community_ids:
														dropdownItems?.community_ids ||
														placementData?.community_ids ||
														[],
													community_loop_ids:
														dropdownItems?.community_loop_ids ||
														placementData?.community_loop_ids ||
														[],
												}}
												showStyleSelection={hasEmptySections().showDropdown}
											/>
										</Card>
									</div>
									<div className='col-4'>
										<Card stretch className='rounded-1 m-0 h-100'>
											<CardHeader className='bg-transparent flex-column align-items-start gap-3'>
												<InputGroup>
													<InputGroupText className='text-gray-600 fw-medium'>
														Environment
													</InputGroupText>
													<EnvironmentSelector
														value={
															formik.values.environmentSelection || {
																environment_type: 'specific',
																environment: 'web',
															}
														}
														onChange={(value) => {
															formik.setFieldValue(
																'environmentSelection',
																value,
															);
															// Update activeEnvironment for backward compatibility
															if (
																value.environment_type === 'global'
															) {
																formik.setFieldValue(
																	'activeEnvironment',
																	'global',
																);
															} else {
																formik.setFieldValue(
																	'activeEnvironment',
																	value.environment || 'web',
																);
															}
														}}
														disabled={canEditOrCreate}
														className='flex-fill'
													/>
												</InputGroup>
												<div className='w-100 d-flex gap-3 mb-0 overflow-x-auto'>
													<Tabs
														tabs={[
															'Configure View',
															'Expand View',
															'Implementation Guide',
														]}
														activeTab={activeTab}
														onSetActiveTab={(tab) => {
															setActiveTab(tab);
														}}
													/>
												</div>
											</CardHeader>
											<CardBody isScrollable className='py-0'>
												{activeTab === 'Configure View' && (
													<ConfigureView
														showVideoDetailsSection={
															hasEmptySections().showConfig
														}
														showFeedScrollingBehavior={
															formik.values.type === 'feed'
														}
														enableStyleSubTitle={
															hasEmptySections().hasStylesWithSubtitle
														}
														fieldName={`environments.${
															formik.values.environmentSelection
																?.environment_type === 'global'
																? 'web' // Default to web for global
																: formik.values.environmentSelection
																		?.environment || 'web'
														}.configure_view`}
														isReadOnly={canEditOrCreate}
														onValidationChange={setHasGridLayoutError}
													/>
												)}
												{activeTab === 'Expand View' && (
													<ExpandView
														key={`expand-view-${formik.values.type}`}
														className='h-100'
														formik={formik}
														fieldName={`environments.${
															formik.values.environmentSelection
																?.environment_type === 'global'
																? 'web' // Default to web for global
																: formik.values.environmentSelection
																		?.environment || 'web'
														}.expand_view`}
														isReadOnly={canEditOrCreate}
													/>
												)}
												{activeTab === 'Implementation Guide' && (
													<ImplementationGuide
														className='h-100'
														formik={formik}
														fieldName={`environments.${
															formik.values.environmentSelection
																?.environment_type === 'global'
																? 'web' // Default to web for global
																: formik.values.environmentSelection
																		?.environment || 'web'
														}.implementation_guide`}
														isReadOnly={canEditOrCreate}
														placementData={placementData}
													/>
												)}
											</CardBody>
											<CardFooter>
												<CardFooterRight>
													<Button
														color='primary'
														type='button'
														onClick={() => formik.handleSubmit()}
														isDisable={
															canEditOrCreate ||
															isSaving ||
															error !== null ||
															hasGridLayoutError
														}>
														{isSaving && (
															<span
																className='spinner-border spinner-border-sm me-2'
																role='status'
																aria-hidden='true'
															/>
														)}
														{getButtonText()}
													</Button>
												</CardFooterRight>
											</CardFooter>
										</Card>
									</div>
								</div>
							</Card>
						</>
					)}
				</Formik>
			)}
		</>
	);
};

export default Configuration;
