'use client';

import { getIn, useFormikContext } from 'formik';
import Checks from '@components/bootstrap/forms/Checks';
import SectionHeader from '../SectionHeader';
import { TFormData } from '../types';

type LinkoutSourcePreference =
	| 'my_own_brand_domains'
	| 'my_network_of_brand_domains'
	| 'genuin_in_network_brand_domains'
	| 'any_relevant_open_web_domains';

const CHECKBOX_OPTIONS = [
	{
		value: 'my_own_brand_domains' as const,
		label: 'My Own Brand Domains',
		description: "Suggests linkouts only from your brand's official websites.",
	},
	{
		value: 'my_network_of_brand_domains' as const,
		label: 'My Network of Brand Domains',
		description:
			'Suggests linkouts from brands within your network, including your own brand domains.',
	},
	{
		value: 'genuin_in_network_brand_domains' as const,
		label: 'Genuin In-Network Brand Domains',
		description:
			'Suggests linkouts from trusted brands partnered with Genuin, including your network and your own brand domains.',
	},
	{
		value: 'any_relevant_open_web_domains' as const,
		label: 'Any Relevant Open Web Domains',
		description: 'Suggests linkouts from verified and relevant open-web sources.',
	},
];

const LinkSourcePref = ({ fieldName }: { fieldName: string }) => {
	const { values, setFieldValue, errors } = useFormikContext<TFormData>();

	// Get current value from form (single string) and convert to array for UI logic
	const currentValue = getIn(values, `${fieldName}.linkout_source_preference`) as
		| LinkoutSourcePreference
		| undefined;

	// Convert single string to array based on hierarchy
	const selectedPreferences: LinkoutSourcePreference[] = (() => {
		if (!currentValue) return [];
		const index = CHECKBOX_OPTIONS.findIndex((opt) => opt.value === currentValue);
		if (index === -1) return [];
		return CHECKBOX_OPTIONS.slice(0, index + 1).map((opt) => opt.value);
	})();

	// Get error message for this field
	const errorMessage = getIn(errors, `${fieldName}.linkout_source_preference`) as
		| string
		| undefined;

	const handleCheckboxChange = (optionValue: LinkoutSourcePreference, checked: boolean) => {
		if (checked) {
			// When checking an option, set the highest selected value as the single string
			setFieldValue(`${fieldName}.linkout_source_preference`, optionValue);
		} else {
			// When unchecking any option, uncheck all checkboxes
			setFieldValue(`${fieldName}.linkout_source_preference`, undefined);
		}
	};

	// Determine if a checkbox should be disabled
	const isCheckboxDisabled = (optionValue: LinkoutSourcePreference): boolean => {
		const currentIndex = CHECKBOX_OPTIONS.findIndex((opt) => opt.value === optionValue);

		// Check if any option below this one is selected
		for (let i = currentIndex + 1; i < CHECKBOX_OPTIONS.length; i += 1) {
			if (selectedPreferences.includes(CHECKBOX_OPTIONS[i].value)) {
				return true;
			}
		}

		return false;
	};

	return (
		<>
			<SectionHeader
				title='Linkout Source Preferences'
				subTitle='Choose the domains and networks that should be used to recommend linkouts while posting.'
			/>

			<div className='col-12'>
				<div className='d-flex flex-column gap-2'>
					<h6 className='fw-semibold mb-2'>Allow adding URLs from</h6>

					{errorMessage && <small className='text-danger mb-2'>{errorMessage}</small>}

					<div className='d-flex flex-column gap-3'>
						{CHECKBOX_OPTIONS.map((option) => {
							const isDisabled = isCheckboxDisabled(option.value);
							const isChecked =
								selectedPreferences.includes(option.value) || isDisabled;

							return (
								<div key={option.value} className='d-flex align-items-start gap-3'>
									<Checks
										type='checkbox'
										id={`${fieldName}.${option.value}`}
										checked={isChecked}
										disabled={isDisabled}
										onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
											handleCheckboxChange(option.value, e.target.checked)
										}
										className='mt-1'
									/>
									<label
										htmlFor={`${fieldName}.${option.value}`}
										className={`d-flex flex-column gap-1 cursor-pointer ${
											isDisabled ? 'opacity-50' : ''
										}`}>
										<span className='fw-medium'>{option.label}</span>
										<small className='text-gray-600'>
											{option.description}
										</small>
									</label>
								</div>
							);
						})}
					</div>
				</div>
			</div>
		</>
	);
};

export { LinkSourcePref };
