import Card, { CardBody } from '@components/bootstrap/Card';
import classNames from 'classnames';
import { useEffect, useRef, useMemo, useCallback } from 'react';
import { FormikProps } from 'formik';
import Divider from '@common/partial/Settings/GuidedOnboardingControls/Divider';
import Checks from '@components/bootstrap/forms/Checks';
import OctoContentOrder from '@common/components/OctoContentOrder';
import { normalizeOctoSettings } from '@common/utils/octoSettingsHelper';
import { ExpandViewFormData, defaultExpandView } from '../types';
import { placementCustomisation } from '../functions';

interface ExpandViewProps {
	formik: FormikProps<any>;
	className?: string; // Optional className prop
	fieldName: string;
	isReadOnly?: boolean;
}

interface SwitchSectionProps {
	title: string;
	description: string;
	fieldPath: string;
	isEnabled: boolean;
	onToggle: (value: boolean) => void;
	disabled?: boolean;
	className?: string;
}

interface CheckboxOption {
	label: string;
	id: string;
	fieldPath: string;
}

interface CheckboxGroupProps {
	options: CheckboxOption[];
	getFieldValue: (path: string) => any;
	handleFieldChange: (fieldPath: string, value: boolean) => void;
	disabled?: boolean;
	className?: string;
}

const SwitchSection = ({
	title,
	description,
	fieldPath,
	isEnabled,
	onToggle,
	disabled = false,
	className,
}: SwitchSectionProps) => (
	<div className={classNames('row align-items-center', className)}>
		<div className='col'>
			<p className='fw-semibold text-gray-700 fs-14px mb-0'>{title}</p>
			<p className='mb-0 small text-gray-600 fs-10px'>{description}</p>
		</div>
		<div className='col-auto'>
			<Checks
				id={fieldPath}
				type='switch'
				onChange={(e: any) => onToggle(e.target.checked)}
				checked={isEnabled}
				disabled={disabled}
				className='w-40px h-24px cursor-pointer'
			/>
		</div>
	</div>
);

const CheckboxGroup = ({
	options,
	getFieldValue,
	handleFieldChange,
	disabled = false,
	className,
}: CheckboxGroupProps) => (
	<div className={classNames('row', className)}>
		{options.map(({ label, id, fieldPath }) => (
			<div key={id} className='col-auto'>
				<Checks
					label={label}
					id={id}
					type='checkbox'
					onChange={(e: any) => handleFieldChange(fieldPath, e.target.checked)}
					checked={getFieldValue(fieldPath) || false}
					disabled={disabled}
					className='w-16px h-16px'
				/>
			</div>
		))}
	</div>
);

const ReportCheckboxGroup = ({
	options,
	disabled = true,
}: {
	options: CheckboxOption[];
	disabled?: boolean;
}) => (
	<div className='row mb-4'>
		<div className='col-12'>
			<div className='row'>
				{options.map(({ label, id }) => (
					<div key={id} className='col-6 mb-2'>
						<Checks
							label={label}
							id={id}
							type='checkbox'
							onChange={() => {}} // Disabled - no action allowed
							checked // Always checked
							disabled={disabled}
							className='w-16px h-16px'
						/>
					</div>
				))}
			</div>
		</div>
	</div>
);

export const ExpandView = ({
	formik,
	className,
	fieldName = 'expand_view',
	isReadOnly,
}: ExpandViewProps) => {
	const initializedRef = useRef(false);
	const lastPlacementTypeRef = useRef<string>();

	// Get placement type to determine schema
	const { placementType } = formik.values;
	const schema = useMemo(() => {
		return placementCustomisation({ eType: placementType });
	}, [placementType]);

	// Optimized field change handler with automatic form submission
	const handleFieldChange = useCallback(
		(fieldPath: string, value: boolean) => {
			formik.setFieldValue(`${fieldName}.${fieldPath}`, value);
			// Use setTimeout to ensure state is updated before submission
			// setTimeout(() => formik.handleSubmit(), 0);
		},
		[formik, fieldName],
	);

	// Helper function to get nested field value
	const getFieldValue = useCallback(
		(path: string = '') => {
			const fullPath = path ? `${fieldName}.${path}` : fieldName;
			return fullPath.split('.').reduce((obj, key) => obj?.[key], formik.values);
		},
		[formik.values, fieldName],
	);

	// Enhanced toggle handlers for engagement and redirection
	const handleEngagementToggle = useCallback(
		(value: boolean) => {
			formik.setFieldValue(`${fieldName}.is_enable_engagement_tools`, value);
			if (value) {
				// When toggle is turned on, check all engagement options
				formik.setFieldValue(`${fieldName}.enable_engagement_tools`, {
					repost: true,
					spark: true,
					comment: true,
					share: true,
					octo: true,
				});
			}
		},
		[formik, fieldName],
	);

	const handleRedirectionToggle = useCallback(
		(value: boolean) => {
			formik.setFieldValue(`${fieldName}.is_enable_redirection`, value);
			if (value) {
				// When toggle is turned on, check all redirection options
				formik.setFieldValue(`${fieldName}.enable_redirection_tools`, {
					community: true,
					group: true,
					user: true,
				});
			}
		},
		[formik, fieldName],
	);

	// Enhanced field change handler that checks if all options are unchecked
	const handleEngagementOptionChange = useCallback(
		(fieldPath: string, value: boolean) => {
			formik.setFieldValue(`${fieldName}.${fieldPath}`, value);

			// If unchecking an option, check if all options will be unchecked
			if (!value) {
				const engagementTools = getFieldValue('enable_engagement_tools') || {};
				const fieldKey = fieldPath.split('.')[1]; // Get the key (repost, spark, etc.)

				// Create updated engagement tools object
				const updatedTools = { ...engagementTools, [fieldKey]: false };

				// Check if all options are now false
				const allUnchecked =
					!updatedTools.repost &&
					!updatedTools.spark &&
					!updatedTools.comment &&
					!updatedTools.share &&
					!updatedTools.octo;

				if (allUnchecked) {
					formik.setFieldValue(`${fieldName}.is_enable_engagement_tools`, false);
				}
			}
		},
		[formik, fieldName, getFieldValue],
	);

	const handleRedirectionOptionChange = useCallback(
		(fieldPath: string, value: boolean) => {
			formik.setFieldValue(`${fieldName}.${fieldPath}`, value);

			// If unchecking an option, check if all options will be unchecked
			if (!value) {
				const redirectionTools = getFieldValue('enable_redirection_tools') || {};
				const fieldKey = fieldPath.split('.')[1]; // Get the key (community, group, user)

				// Create updated redirection tools object
				const updatedTools = { ...redirectionTools, [fieldKey]: false };

				// Check if all options are now false
				const allUnchecked =
					!updatedTools.community && !updatedTools.group && !updatedTools.user;

				if (allUnchecked) {
					formik.setFieldValue(`${fieldName}.is_enable_redirection`, false);
				}
			}
		},
		[formik, fieldName, getFieldValue],
	);

	useEffect(() => {
		// Only run initialization once
		if (initializedRef.current) return;

		// Get the current field value using dot notation
		const fieldValue = fieldName.split('.').reduce((obj, key) => obj?.[key], formik.values);

		// Initialize expand_view field if it doesn't exist with default values
		if (!fieldValue) {
			const initialValues = {
				...defaultExpandView,
				// Always ensure report section is enabled with all options selected
				enable_report: true,
				report_options: {
					inappropriate_content: true,
					non_professional_content: true,
					spam: true,
					threatening_violent: true,
					other: true,
				},
			};
			formik.setFieldValue(fieldName, initialValues);
		} else {
			// Initialize any missing nested fields with defaults
			(Object.keys(defaultExpandView) as Array<keyof ExpandViewFormData>).forEach((key) => {
				if (fieldValue && fieldValue[key] === undefined) {
					formik.setFieldValue(`${fieldName}.${key}`, defaultExpandView[key]);
				}
			});

			if (
				!fieldValue.enable_engagement_tools ||
				fieldValue.enable_engagement_tools.octo === undefined
			) {
				formik.setFieldValue(`${fieldName}.enable_engagement_tools`, {
					...defaultExpandView.enable_engagement_tools,
					...fieldValue.enable_engagement_tools,
				});
			}

			// Initialize octo_settings at root level if it doesn't exist
			if (!formik.values.octo_settings) {
				formik.setFieldValue('octo_settings', {
					content_order: ['agent_text'],
				});
			}

			// Only set report values if they are not already set correctly
			if (!fieldValue.enable_report) {
				formik.setFieldValue(`${fieldName}.enable_report`, true);
			}
			if (
				!fieldValue.report_options ||
				!fieldValue.report_options.inappropriate_content ||
				!fieldValue.report_options.non_professional_content ||
				!fieldValue.report_options.spam ||
				!fieldValue.report_options.threatening_violent ||
				!fieldValue.report_options.other
			) {
				formik.setFieldValue(`${fieldName}.report_options`, {
					inappropriate_content: true,
					non_professional_content: true,
					spam: true,
					threatening_violent: true,
					other: true,
				});
			}
		}

		initializedRef.current = true;
	}, [formik, fieldName]);

	// Effect to update field values based on schema when placementType changes
	useEffect(() => {
		if (!initializedRef.current) return; // Don't run before initialization
		if (lastPlacementTypeRef.current === placementType) return; // Don't run if placement type hasn't changed

		lastPlacementTypeRef.current = placementType;

		const fieldValue = fieldName.split('.').reduce((obj, key) => obj?.[key], formik.values);
		if (!fieldValue) return;

		// Only update values if they need to change to prevent infinite loops
		if (!schema.expand_view.engagement_options && fieldValue.is_enable_engagement_tools) {
			formik.setFieldValue(`${fieldName}.is_enable_engagement_tools`, false);
			formik.setFieldValue(`${fieldName}.enable_engagement_tools`, {
				repost: false,
				spark: false,
				comment: false,
				share: false,
				octo: false,
			});
		}
		if (!schema.expand_view.is_enable_redirection && fieldValue.is_enable_redirection) {
			formik.setFieldValue(`${fieldName}.is_enable_redirection`, false);
			formik.setFieldValue(`${fieldName}.enable_redirection_tools`, {
				community: false,
				group: false,
				user: false,
			});
		}
		if (!schema.expand_view.enable_report && fieldValue.enable_report) {
			formik.setFieldValue(`${fieldName}.enable_report`, false);
			formik.setFieldValue(`${fieldName}.report_options`, {
				inappropriate_content: false,
				non_professional_content: false,
				spam: false,
				threatening_violent: false,
				other: false,
			});
		}
		if (!schema.expand_view.show_links && fieldValue.enable_linkout) {
			formik.setFieldValue(`${fieldName}.enable_linkout`, false);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [placementType]); // Only depend on placementType to prevent infinite loops

	// Configuration data for checkbox groups - memoized to prevent recreation
	const checkboxConfigs = useMemo(
		() => ({
			socialCountsOptions: [
				{
					label: 'Repost',
					id: 'enable_engagement_tools_repost',
					fieldPath: 'enable_engagement_tools.repost',
				},
				{
					label: 'Reaction',
					id: 'enable_engagement_tools_spark',
					fieldPath: 'enable_engagement_tools.spark',
				},
				{
					label: 'Comment',
					id: 'enable_engagement_tools_comment',
					fieldPath: 'enable_engagement_tools.comment',
				},
				{
					label: 'Share',
					id: 'enable_engagement_tools_share',
					fieldPath: 'enable_engagement_tools.share',
				},
				{
					label: 'Octo',
					id: 'enable_engagement_tools_octo',
					fieldPath: 'enable_engagement_tools.octo',
				},
			],
			redirectionToolsOptions: [
				{
					label: 'Community',
					id: 'redirection_tools_community',
					fieldPath: 'enable_redirection_tools.community',
				},
				{
					label: 'Group',
					id: 'redirection_tools_group',
					fieldPath: 'enable_redirection_tools.group',
				},
				{
					label: 'User',
					id: 'redirection_tools_user',
					fieldPath: 'enable_redirection_tools.user',
				},
			],
			reportOptions: [
				{
					label: 'Inappropriate Content',
					id: 'report_options_inappropriate_content',
					fieldPath: 'report_options.inappropriate_content',
				},
				{
					label: 'Non-Professional Content',
					id: 'report_options_non_professional_content',
					fieldPath: 'report_options.non_professional_content',
				},
				{ label: 'Spam', id: 'report_options_spam', fieldPath: 'report_options.spam' },
				{
					label: 'Threatening/Violent',
					id: 'report_options_threatening_violent',
					fieldPath: 'report_options.threatening_violent',
				},
				{ label: 'Other', id: 'report_options_other', fieldPath: 'report_options.other' },
			],
		}),
		[],
	);

	// Render helper functions for better code organization
	const renderEngagementSection = () => {
		if (!schema.expand_view.engagement_options) return null;

		const isEngagementEnabled = getFieldValue('is_enable_engagement_tools') || false;

		return (
			<>
				<SwitchSection
					title='Show Engagement Icons'
					description='Repost, Reaction, Comment, Share, and Octo'
					fieldPath='is_enable_engagement_tools'
					isEnabled={isEngagementEnabled}
					onToggle={handleEngagementToggle}
					className={classNames({
						'mb-4': !isEngagementEnabled,
						'mb-3': isEngagementEnabled,
					})}
					disabled={isReadOnly}
				/>

				{isEngagementEnabled && (
					<>
						<CheckboxGroup
							options={checkboxConfigs.socialCountsOptions}
							getFieldValue={getFieldValue}
							handleFieldChange={handleEngagementOptionChange}
							className='mb-3'
							disabled={isReadOnly}
						/>

						{getFieldValue('enable_engagement_tools.octo') && (
							<div className='row mb-4'>
								<div className='col-12'>
									<OctoContentOrder
										value={
											formik.values.octo_settings?.content_order || [
												'agent_text',
											]
										}
										onChange={(newOrder) => {
											// Update octo_settings at root level
											formik.setFieldValue('octo_settings', {
												content_order: newOrder,
											});
										}}
										disabled={isReadOnly}
									/>
								</div>
							</div>
						)}
					</>
				)}
			</>
		);
	};

	const renderRedirectionSection = () => {
		if (!schema.expand_view.is_enable_redirection) return null;

		const isRedirectionEnabled = getFieldValue('is_enable_redirection') || false;

		return (
			<>
				<SwitchSection
					title='Enable Redirection'
					description='Allow user to go to community/group/user pages'
					fieldPath='is_enable_redirection'
					isEnabled={isRedirectionEnabled}
					onToggle={handleRedirectionToggle}
					className={classNames({
						'mb-4': !isRedirectionEnabled,
						'mb-3': isRedirectionEnabled,
					})}
					disabled={isReadOnly}
				/>

				{isRedirectionEnabled && (
					<CheckboxGroup
						options={checkboxConfigs.redirectionToolsOptions}
						getFieldValue={getFieldValue}
						handleFieldChange={handleRedirectionOptionChange}
						className='mb-4'
						disabled={isReadOnly}
					/>
				)}
			</>
		);
	};

	const renderReportSection = () => {
		if (!schema.expand_view.enable_report) return null;

		return (
			<>
				<SwitchSection
					title='Enable Report'
					description='Allow users to report inappropriate content'
					fieldPath='enable_report'
					isEnabled // Always enabled
					onToggle={() => {}} // No action allowed
					disabled
					className='mb-4'
				/>

				{/* Report Options - Always visible and enabled */}
				<ReportCheckboxGroup options={checkboxConfigs.reportOptions} />
			</>
		);
	};

	const renderLinksSection = () => {
		if (!schema.expand_view.show_links) return null;

		return (
			<>
				<div className='col-12 mt-4 mb-4'>
					<h5 className='fw-semibold text-gray-800 fs-16px'>Links</h5>
				</div>

				<SwitchSection
					title='Show Linkouts'
					description='Display the links previously added to your videos'
					fieldPath='enable_linkout'
					isEnabled={getFieldValue('enable_linkout') || false}
					onToggle={(value) => handleFieldChange('enable_linkout', value)}
					className='mb-4'
					disabled={isReadOnly}
				/>
			</>
		);
	};

	return (
		<Card stretch className={classNames('p-0 shadow-none', className)}>
			<CardBody isScrollable className='p-0 pe-3'>
				<div className='col-12 mb-4'>
					<h5 className='fw-semibold text-gray-800 fs-16px'>Engagement Details</h5>
				</div>

				{/* Render sections based on schema */}
				{renderEngagementSection()}
				{renderRedirectionSection()}
				{renderReportSection()}

				{/* Divider before Links section if it exists */}
				{schema.expand_view.show_links && <Divider />}

				{renderLinksSection()}
			</CardBody>
		</Card>
	);
};
