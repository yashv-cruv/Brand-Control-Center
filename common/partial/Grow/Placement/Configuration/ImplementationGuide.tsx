import Button from '@components/bootstrap/Button';
import Card, { CardBody } from '@components/bootstrap/Card';
import Icon from '@components/icon/Icon';
import ClipboardCopyIcon from '@components/ClipboardCopyIcon';
import classNames from 'classnames';
import { useState, useEffect } from 'react';
import { FormikProps } from 'formik';
import Divider from '@common/partial/Settings/GuidedOnboardingControls/Divider';
import { isReadOnlyField } from '@common/function/permissionUtils';
import Checks from '@components/bootstrap/forms/Checks';
import { ImplementationGuideFormData, defaultImplementationGuide } from '../types';

// IMPLEMENTATION_GUIDE data moved to top
const IMPLEMENTATION_GUIDE = [
	{
		title: 'Style ID',
		objective: 'Show feed content relevant to mentioned style ID',
		paramName: 'style_id',
		example: '68c29867baf74a077145b040',
		key: 'show_style_id',
		disabled: true,
		type: 'default',
	},
];

const IMPLEMENTATION_GUIDE_MACRO = [
	{
		title: 'Style Title',
		example: 'Your Morning Brief',
		macro: '{{style_title}}',
		variable: '@style_title',
		key: 'show_style_title',
		type: 'macro',
	},
	{
		title: 'Style Subtitle',
		example: "Discover what's popular in our community",
		macro: '{{style_subtitle}}',
		variable: '@style_subtitle',
		key: 'show_style_sub_title',
		type: 'macro',
	},
	{
		title: 'Section Title',
		example: 'Episode 5',
		macro: '{{section_title}}',
		variable: '@section_title',
		key: 'show_section_title',
		type: 'macro',
		disabled: true,
	},
	{
		title: 'Section Subtitle',
		example: 'The Sunday Read: The Cryptocurrency Scam That Turned a Small Town Against Itself',
		macro: '{{section_subtitle}}',
		variable: '@section_subtitle',
		key: 'show_section_sub_title',
		type: 'macro',
	},
	{
		title: 'Section Cover',
		example: 'https://example.com/cover.jpg',
		macro: '{{section_cover}}',
		variable: '@section_cover',
		key: 'show_section_cover',
		type: 'macro',
	},
	{
		title: 'Section Thumbnail',
		example: 'https://example.com/thumbnail.jpg',
		macro: '{{section_thumbnail}}',
		variable: '@section_thumbnail',
		key: 'show_section_thumbnail',
		type: 'macro',
	},
];

const REMAINING_IMPLEMENTATION_GUIDE = [
	{
		title: 'Location',
		objective: "Show feed content relevant to a user's location",
		paramName: 'geo',
		example: '{"lat":24.2422, "long":34.332, "radius_limit":10}',
		key: 'show_location',
		type: 'default',
	},
	{
		title: 'Place',
		objective: 'Show feed content relevant to a place',
		paramName: 'place',
		example: '{"country":"USA", "state":"", "city":"", "zipcode":000000}',
		key: 'show_place',
		type: 'default',
	},
	{
		title: 'Time',
		objective: 'Show feed content relevant to a specific time',
		paramName: 'time',
		example: '1756128872',
		key: 'show_time',
		type: 'default',
	},
	{
		title: 'User Segmentation',
		objective:
			'Show content tailored to a specific audience segment (e.g., Premium members, First-time buyers, age).',
		paramName: 'user_segments',
		example:
			'{"age":33,"min_age":13,"max_age":90,"segment":"Premium","gender":"M/F/O","race":"Asian"}',
		key: 'show_user_segmentation',
		type: 'default',
	},
	{
		title: 'Product Detail Page (PDP) URL',
		objective: 'Personalize feed content related to a specific product page being displayed.',
		paramName: 'url',
		example: 'https://www.walmart.com/',
		key: 'show_pdp_url',
		type: 'default',
	},
	{
		title: 'Custom Context',
		objective: 'Pass any other contextual data for deeper personalization',
		paramName: 'user_context',
		example: 'Smart phone',
		key: 'show_custom_context',
		type: 'default',
	},
	{
		title: 'Brand ID',
		objective: 'Show feed content relevant to a specific brands',
		paramName: 'brand_id',
		example: '[1234, 5678]',
		key: 'show_brand_id',
		type: 'default',
	},
	{
		title: 'Community & Group ID',
		objective: 'Show feed content relevant to a specific community & groups',
		paramName: 'community_ids, group_ids',
		example:
			'community_ids=\'["49a7c012-d666-472a-bd21-acd4d39d3421"]\', group_ids=\'["f76b9d96-5e6a-4a75-83fc-441c03748388"]\'',
		key: 'show_community_group_id',
		type: 'default',
	},
	{
		title: 'User Interests',
		objective: "Show feed content relevant to a user's interest",
		paramName: 'user_interests',
		example: '["technology", "sports"]',
		key: 'show_user_interests',
		type: 'default',
	},
	{
		title: 'Posted By User',
		objective: "Show feed content relevant to a specific user's posts",
		paramName: 'posted_by_user_ids',
		example: '["5cd91fr9-9fcd-4fd9-9077-d0023b54b88c","49a7c012-d666-472a-bd21-acd4d39d3421"]',
		key: 'show_posted_by_user',
		type: 'default',
	},
	{
		title: 'Previous Page Context',
		objective: "Personalise feed content related to user's previous page journeys",
		paramName: 'previous_page_context',
		example: 'Samsung Galaxy',
		key: 'show_previous_page_context',
		type: 'default',
	},
];

const IMPLEMENTATION_TOGGLE = [
	{
		id: 'is_on_page_context_fetch',
		name: 'is_on_page_context_fetch',
		title: 'On-Page Context Gathering by Crawler',
		description:
			'Access for your domain to get all links and context on page when placement is being rendered.',
	},
	{
		id: 'is_real_time_context_fetch',
		name: 'is_real_time_context_fetch',
		title: 'Real-time context gathering',
		description: 'Ads running on the page.',
	},
];

interface ImplementationGuideProps {
	formik: FormikProps<any>;
	fieldName: string; // The field name that will store the selected guides
	className?: string; // Optional className prop
	isReadOnly?: boolean;
	placementData?: any; // Placement data to filter macro variables
}

export const ImplementationGuide = ({
	formik,
	fieldName = 'implementation_guide',
	className,
	isReadOnly,
	placementData,
}: ImplementationGuideProps) => {
	const [openGuides, setOpenGuides] = useState<Record<string, boolean>>({});

	// Function to filter macro variables based on placement data
	const getFilteredMacroVariables = () => {
		if (!placementData || !placementData.styles) {
			// If no placement data, don't show any macro variables
			return [];
		}

		const styles = placementData.styles || [];
		const actualVariables = {
			style_title: null as string | null,
			style_subtitle: null as string | null,
			section_title: null as string | null,
			section_subtitle: null as string | null,
			section_cover: null as string | null,
			section_thumbnail: null as string | null,
		};

		// Check style variables and collect actual variable names
		styles.forEach((style: any) => {
			if (style.title && typeof style.title === 'string' && style.title.startsWith('@')) {
				actualVariables.style_title = style.title;
			}
			if (
				style.sub_title &&
				typeof style.sub_title === 'string' &&
				style.sub_title.startsWith('@')
			) {
				actualVariables.style_subtitle = style.sub_title;
			}

			// Check section variables
			if (style.sections && Array.isArray(style.sections)) {
				style.sections.forEach((section: any) => {
					if (
						section.title &&
						typeof section.title === 'string' &&
						section.title.startsWith('@')
					) {
						actualVariables.section_title = section.title;
					}
					if (
						section.sub_title &&
						typeof section.sub_title === 'string' &&
						section.sub_title.startsWith('@')
					) {
						actualVariables.section_subtitle = section.sub_title;
					}
					if (
						section.cover &&
						typeof section.cover === 'string' &&
						section.cover.startsWith('@')
					) {
						actualVariables.section_cover = section.cover;
					}
					if (
						section.thumbnail &&
						typeof section.thumbnail === 'string' &&
						section.thumbnail.startsWith('@')
					) {
						actualVariables.section_thumbnail = section.thumbnail;
					}
				});
			}
		});

		// Helper function to get actual variable for a macro key
		const getActualVariable = (key: string): string | null => {
			switch (key) {
				case 'show_style_title':
					return actualVariables.style_title;
				case 'show_style_sub_title':
					return actualVariables.style_subtitle;
				case 'show_section_title':
					return actualVariables.section_title;
				case 'show_section_sub_title':
					return actualVariables.section_subtitle;
				case 'show_section_cover':
					return actualVariables.section_cover;
				case 'show_section_thumbnail':
					return actualVariables.section_thumbnail;
				default:
					return null;
			}
		};

		// Filter and customize macro variables based on actual variables used
		const filteredMacros = IMPLEMENTATION_GUIDE_MACRO.filter((macro) => {
			const actualVariable = getActualVariable(macro.key);
			return actualVariable !== null;
		}).map((macro) => {
			const actualVariable = getActualVariable(macro.key);
			if (actualVariable) {
				const variableName = actualVariable.substring(1); // Remove @ prefix
				return {
					...macro,
					macro: `{{${variableName}}}`,
					variable: actualVariable,
				};
			}
			return macro;
		});

		return filteredMacros;
	};

	// Get filtered macro variables based on placement data
	const filteredMacroVariables = getFilteredMacroVariables();

	// Combined implementation guide with filtered macro variables
	const COMBINED_IMPLEMENTATION_GUIDE = [
		...IMPLEMENTATION_GUIDE, // First item (Style ID)
		...filteredMacroVariables, // Filtered macro variables
		...REMAINING_IMPLEMENTATION_GUIDE, // Remaining default items
	];

	useEffect(() => {
		// Get the current field value using dot notation
		const fieldValue = fieldName.split('.').reduce((obj, key) => obj?.[key], formik.values);

		// Initialize implementation_guide field if it doesn't exist with default values
		if (!fieldValue) {
			formik.setFieldValue(fieldName, defaultImplementationGuide);
		} else {
			// Initialize any missing nested fields with defaults
			(
				Object.keys(defaultImplementationGuide) as Array<keyof ImplementationGuideFormData>
			).forEach((key) => {
				if (fieldValue && fieldValue[key] === undefined) {
					formik.setFieldValue(
						`${fieldName}.${String(key)}`,
						defaultImplementationGuide[key],
					);
				}
			});
		}
	}, [formik, fieldName, placementData]);

	// Helper function to get nested field value
	const getFieldValue = (path: string = '') => {
		const fullPath = path ? `${fieldName}.${path}` : fieldName;
		return fullPath.split('.').reduce((obj, key) => obj?.[key], formik.values);
	};

	// Helper function to handle field changes
	const handleFieldChange = (fieldPath: string, value: boolean) => {
		formik.setFieldValue(`${fieldName}.${fieldPath}`, value);
		// formik.handleSubmit();
	};

	// Get current selected guides from formik values
	const selectedGuides = getFieldValue() || {};

	const toggleGuide = (paramName: string) => {
		setOpenGuides((prev) => ({
			...prev,
			[paramName]: !prev[paramName],
		}));
	};

	const handleGuideSelection = (guide: any) => {
		// Don't allow selection if guide is disabled
		if (guide.disabled) return;

		const currentSelected = getFieldValue() || {};
		const isCurrentlySelected = currentSelected[guide.key];

		handleFieldChange(guide.key, !isCurrentlySelected);
	};

	const handleMacroSelection = (macro: any) => {
		const currentSelected = getFieldValue() || {};
		const isCurrentlySelected = currentSelected[macro.key];

		handleFieldChange(macro.key, !isCurrentlySelected);
	};

	// Helper function to render content based on item type
	const renderItemContent = (item: any) => {
		if (item.type === 'macro') {
			return (
				<div className='accordion-body show'>
					<p className='text-gray-600 mb-3'>
						<span className='text-gray-900 fw-medium'>Macro: </span>
					</p>
					<div className='d-flex align-items-stretch'>
						<div
							className='px-3 py-2 text-gray-600 fw-medium bg-light d-flex align-items-center border border-light-subtle'
							style={{
								borderRadius: '12px 0 0 12px',
								border: '1px solid var(--BCC-Neutral-Gray-100, #F8F9FA)',
							}}>
							{item.macro}
						</div>
						<div
							className='flex-grow-1 px-3 py-2 text-primary fw-medium d-flex align-items-center position-relative border border-light-subtle'
							style={{
								borderRadius: '0 12px 12px 0',
								border: '1px solid #F8F9FA',
								background: '#F8F9FA',
							}}>
							<span className='flex-grow-1'>{item.variable}</span>
							<div className='position-absolute end-0 top-50 translate-middle-y me-3'>
								<ClipboardCopyIcon
									content={item.variable}
									iconSize='sm'
									classNames='text-gray-600'
								/>
							</div>
						</div>
					</div>
					{item.example && (
						<p className='text-gray-600 mt-3'>
							<span className='text-gray-900 fw-medium'>Sample Value: </span>
							<span className='text-break'>{item.example}</span>
						</p>
					)}
				</div>
			);
		}

		// Default type - original implementation guide layout
		return (
			<div className='accordion-body show'>
				<p className='text-gray-600'>
					<span className='text-gray-900 fw-medium'>Objective: </span>
					{item.objective}
				</p>
				<p className='text-gray-600'>
					<span className='text-gray-900 fw-medium'>Parameter Name: </span>
					{item.paramName}
				</p>
				{item.example && (
					<p className='text-gray-600'>
						<span className='text-gray-900 fw-medium'>Example: </span>
						{item.example}
					</p>
				)}
			</div>
		);
	};

	// Helper function to get unique key for toggle state
	const getToggleKey = (item: any) => {
		return item.type === 'macro' ? item.macro : item.paramName;
	};

	// Helper function to handle item selection
	const handleItemSelection = (item: any) => {
		if (item.type === 'macro') {
			handleMacroSelection(item);
		} else {
			handleGuideSelection(item);
		}
	};

	return (
		<Card stretch className={classNames('p-0 shadow-none', className)}>
			<CardBody isScrollable className='p-0 pe-3'>
				<div className='col-12 mb-4'>
					<p className='fw-semibold text-gray-800 fs-16px mb-0'>
						Feed Personalization Parameters
					</p>
					<small className='text-gray-600'>
						Pass these as part of your placement configuration.
					</small>
				</div>
				{COMBINED_IMPLEMENTATION_GUIDE.map((item: any) => (
					<div className='categories-topic' key={getToggleKey(item)}>
						<Button
							onClick={() => {
								toggleGuide(getToggleKey(item));
							}}
							className={classNames(
								'p-0 border-0 text-start',
								'd-flex justify-content-between w-100 cursor-pointer',
							)}>
							<div className='align-items-center d-flex w-100 gap-3'>
								<Checks
									type='checkbox'
									className={classNames(
										'w-15px h-15px flex-shrink-0',
										item.disabled ? 'cursor-not-allowed' : 'cursor-pointer',
									)}
									checked={selectedGuides[item.key] || false}
									onClick={(e: React.MouseEvent) => e.stopPropagation()}
									onChange={() => handleItemSelection(item)}
									disabled={isReadOnly || item.disabled}
								/>
								<span
									className={classNames(
										'fw-medium topic-name w-100',
										item.disabled ? 'text-muted' : 'text-gray-900',
									)}>
									{item.title}
								</span>
							</div>

							<Icon
								icon={
									openGuides[getToggleKey(item)]
										? 'KeyboardArrowUp'
										: 'KeyboardArrowDown'
								}
								className='text-gray-600 fs-3 ms-2'
							/>
						</Button>
						{openGuides[getToggleKey(item)] && (
							<div>
								<hr className='mt-3 mb-4 text-gray-300 opacity-50' />
								{renderItemContent(item)}
							</div>
						)}
					</div>
				))}

				<Divider className='my-4' />

				{IMPLEMENTATION_TOGGLE.map((toggle) => (
					<div className='col-12 mt-4' key={toggle.id}>
						<div className='d-flex align-items-center justify-content-between'>
							<label htmlFor={toggle.id} className='d-flex flex-column gap-2'>
								<span className='fw-medium'>{toggle.title}</span>
								<small className='text-gray-600'>{toggle.description}</small>
							</label>
							<Checks
								id={toggle.id}
								name={`${fieldName}.${toggle.name}`}
								type='switch'
								onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
									handleFieldChange(toggle.name, e.target.checked);
								}}
								className='w-36px h-20px'
								checked={getFieldValue(toggle.name) || false}
								disabled={isReadOnlyField('onsite')}
							/>
						</div>
					</div>
				))}
			</CardBody>
		</Card>
	);
};
