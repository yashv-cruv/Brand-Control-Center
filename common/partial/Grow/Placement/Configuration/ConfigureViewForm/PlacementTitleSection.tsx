import React from 'react';
import { getIn, useFormikContext } from 'formik';
import { ColorPickerInput } from '@components/ColorPickerInput';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import { FieldWrapper, SectionTitle } from './Components';
import { PlacementFormData } from '../../types';

type PlacementTitleSectionProps = {
	fieldName: string;
	isReadOnly?: boolean;
	enableStyleSubTitle?: boolean;
};

export const PlacementTitleSection: React.FC<PlacementTitleSectionProps> = ({
	fieldName,
	isReadOnly,
	enableStyleSubTitle,
}) => {
	const { values, handleChange, setFieldValue } = useFormikContext<PlacementFormData>();

	return (
		<>
			<SectionTitle>Style Title</SectionTitle>
			<div className='col-12'>
				<FieldWrapper
					title='Show Style Details'
					description='Show or hide headline and subheadline'>
					<ChecksGroup>
						<Checks
							type='switch'
							id={`${fieldName}.show_style_details`}
							name={`${fieldName}.show_style_details`}
							onChange={handleChange}
							checked={getIn(values, `${fieldName}.show_style_details`)}
							className='w-40px h-24px'
							disabled={isReadOnly}
						/>
					</ChecksGroup>
				</FieldWrapper>
			</div>
			{getIn(values, `${fieldName}.show_style_details`) && (
				<>
					<div className='col-12'>
						<FieldWrapper title='Style Title Color'>
							<ColorPickerInput
								name='heading_text_color'
								setValue={(color) =>
									setFieldValue(`${fieldName}.heading_text_color`, color)
								}
								value={getIn(values, `${fieldName}.heading_text_color`)}
								style={{ maxWidth: 100 }}
								disabled={isReadOnly}
							/>
						</FieldWrapper>
					</div>

					{enableStyleSubTitle && (
						<div className='col-12'>
							<FieldWrapper title='Style Subtitle Color'>
								<ColorPickerInput
									name='sub_heading_text_color'
									setValue={(color) =>
										setFieldValue(`${fieldName}.sub_heading_text_color`, color)
									}
									// handle this when field is enabled.
									value={getIn(values, `${fieldName}.sub_heading_text_color`)}
									// value=''
									style={{ maxWidth: 100 }}
									disabled={isReadOnly}
								/>
							</FieldWrapper>
						</div>
					)}

					{/* For time beign this field is disabled */}
					{/* <div className='col-12'>
						<FieldWrapper title='Add Button' description='Display button' disabled>
							<ChecksGroup>
								<Checks
									type='switch'
									id=''
									onChange={handleChange}
									className='w-40px h-24px'
									disabled
								/>
							</ChecksGroup>
						</FieldWrapper>
					</div> */}
				</>
			)}
		</>
	);
};
