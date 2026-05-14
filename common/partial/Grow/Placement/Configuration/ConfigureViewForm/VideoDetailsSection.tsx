import React from 'react';
import { getIn, useFormikContext } from 'formik';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import { FieldWrapper, SectionTitle } from './Components';
import { PlacementFormData } from '../../types';

type VideoDetailsSectionProps = {
	fieldName: string;
	isReadOnly?: boolean;
};

export const VideoDetailsSection: React.FC<VideoDetailsSectionProps> = ({
	fieldName,
	isReadOnly,
}) => {
	const { values, handleChange } = useFormikContext<PlacementFormData>();

	// const INTERACTION_OPTIONS = [
	// 	{ id: 'views', label: 'Views' },
	// 	{ id: 'reactions', label: 'Reactions' },
	// 	{ id: 'comments', label: 'Comments' },
	// 	{ id: 'share', label: 'Share' },
	// ];

	return (
		<>
			<SectionTitle>
				Video Details
				<span className='fs-12px fw-normal text-gray-800'>
					(Visible only when style is without sections)
				</span>
			</SectionTitle>
			{/* <div className='col-12'>
				<FieldWrapper
					title='Show Video Duration'
					description='Display the number of views on your videoDisplay the number of views on your video'>
					<ChecksGroup id={`${fieldName}.show_video_duration`}>
						<Checks
							id={`${fieldName}.show_video_duration`}
							name={`${fieldName}.show_video_duration`}
							checked={getIn(values, `${fieldName}.show_video_duration`)}
							onChange={handleChange}
							type='switch'
							className='w-40px h-24px'
						/>
					</ChecksGroup>
				</FieldWrapper>
			</div>
			<div className='col-12'>
				<FieldWrapper
					title='Show Social Interaction Counts'
					description='Number of views, reactions, comments, and shares.'>
					<ChecksGroup id={`${fieldName}.show_social_interaction_data`}>
						<Checks
							id={`${fieldName}.show_social_interaction_data`}
							name={`${fieldName}.show_social_interaction_data`}
							checked={getIn(values, `${fieldName}.show_social_interaction_data`)}
							onChange={handleChange}
							type='switch'
							className='w-40px h-24px'
						/>
					</ChecksGroup>
				</FieldWrapper>
			</div>
			{getIn(values, `${fieldName}.show_social_interaction_data`) && (
				<div className='col-12'>
					<ChecksGroup id={`${fieldName}.social_metrics`}>
						{INTERACTION_OPTIONS.map((option) => (
							<Checks
								type='radio'
								key={option.id}
								id={option.id}
								label={option.label}
								name={`${fieldName}.social_metrics`}
								value={option.id}
								onChange={handleChange}
								checked={getIn(values, `${fieldName}.social_metrics`)}
								isInline
							/>
						))}
					</ChecksGroup>
				</div>
			)} */}
			<div className='col-12'>
				<FieldWrapper
					title='Show Linkout'
					description='Display the links previously shared on your videos'>
					<ChecksGroup id={`${fieldName}.links.is_show_links`}>
						<Checks
							id={`${fieldName}.links.is_show_links`}
							name={`${fieldName}.links.is_show_links`}
							checked={getIn(values, `${fieldName}.links.is_show_links`)}
							onChange={handleChange}
							type='switch'
							className='w-40px h-24px'
							disabled={isReadOnly}
						/>
					</ChecksGroup>
				</FieldWrapper>
			</div>
		</>
	);
};
