'use client';

import { useCallback, useState } from 'react';
import { getIn, useFormikContext } from 'formik';
import { SectionTitle } from './Components';
import { getValidKeys, OverlayDropdown } from '../OverlayDropdown';
import { PlacementFormData } from '../../types';
import FIELDS_CONFIG from './fieldsConfig';

type CustomizeSectionLayoutProps = {
	fieldName: string;
	showVideoDetailsSection?: boolean;
	isReadOnly?: boolean;
};

export const CustomizeSectionLayout = ({
	fieldName,
	showVideoDetailsSection,
	isReadOnly,
}: CustomizeSectionLayoutProps) => {
	const { values: formValues, setFieldValue } = useFormikContext<PlacementFormData>();

	const [open, setOpen] = useState(false);
	const [openBottom, setOpenBottom] = useState(false);
	const [openOutsideBottom, setOpenOutsideBottom] = useState(false);

	const getDisabledSections = (currentKey: string) => {
		const locked: string[] = [];
		const formikValues = getIn(formValues, fieldName);
		Object.entries(formikValues).forEach(([key, values]) => {
			if (key === currentKey) return; // skip current dropdown
			const activeSections = getValidKeys(values as any);
			locked.push(...activeSections);
		});
		return locked;
	};

	const getFilteredFieldsConfig = useCallback(
		(fieldKey?: string) => {
			let config = [...FIELDS_CONFIG];

			// Apply conditional filters
			if (fieldKey === 'overlay_on_top') {
				config = config.filter((item) =>
					['section_details', 'video_details', 'no_of_clips', 'none'].includes(item.key),
				);
			} else if (fieldKey === 'outside_on_bottom') {
				config = config.filter((item) =>
					['social_interaction_counts', 'linkouts', 'none'].includes(item.key),
				);
			}

			// Always apply this if video details section is hidden
			if (!showVideoDetailsSection) {
				config = config.filter((item) => item.key !== 'section_details');
			}
			return config;
		},
		[showVideoDetailsSection],
	);

	return (
		<>
			<SectionTitle>Customize Section Layout</SectionTitle>
			<div className='col-12'>
				<OverlayDropdown
					currentKey='overlay_on_top'
					label='Select components you want to show on top'
					open={open}
					setOpen={setOpen}
					value={getIn(formValues, `${fieldName}.overlay_on_top`)}
					onChange={(val) => setFieldValue(`${fieldName}.overlay_on_top`, val)}
					getDisabledSections={getDisabledSections}
					config={getFilteredFieldsConfig('overlay_on_top')}
					disabled={isReadOnly}
				/>
			</div>
			<div className='col-12'>
				<OverlayDropdown
					currentKey='overlay_on_bottom'
					label='Select components you want to show on the bottom'
					open={openBottom}
					setOpen={setOpenBottom}
					value={getIn(formValues, `${fieldName}.overlay_on_bottom`)}
					onChange={(val) => setFieldValue(`${fieldName}.overlay_on_bottom`, val)}
					getDisabledSections={getDisabledSections}
					config={getFilteredFieldsConfig('overlay_on_bottom')}
					disabled={isReadOnly}
				/>
			</div>
			<div className='col-12'>
				<OverlayDropdown
					currentKey='outside_on_bottom'
					label='Select components you want to show outside on the Bottom'
					open={openOutsideBottom}
					setOpen={setOpenOutsideBottom}
					value={getIn(formValues, `${fieldName}.outside_on_bottom`)}
					onChange={(val) => setFieldValue(`${fieldName}.outside_on_bottom`, val)}
					getDisabledSections={getDisabledSections}
					disabled={isReadOnly || formValues.type === 'grid'}
					config={getFilteredFieldsConfig('outside_on_bottom')}
				/>
			</div>
		</>
	);
};
