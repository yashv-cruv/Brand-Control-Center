import React, { ChangeEvent, useEffect } from 'react';
import { useFormikContext, getIn } from 'formik';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import CustomSelect from '@components/CustomSelect';
import { FieldWrapper, SectionTitle } from './Components';
import { PlacementFormData } from '../../types';

type MediaPlaySectionProps = {
	fieldName: string;
	isReadOnly?: boolean;
};

export const MediaPlaySection: React.FC<MediaPlaySectionProps> = ({ fieldName, isReadOnly }) => {
	const { values, handleChange, setFieldValue } = useFormikContext<PlacementFormData>();

	const getFieldValue = () => {
		return getIn(values, `${fieldName}.media_play.enable_loop_video`)?.toString();
	};

	// Check if "auto_advance_playback" is undefined so set default value 0
	useEffect(() => {
		const advancePlaybackField = `${fieldName}.media_play.auto_advance_playback`;
		const currentAutoAdvance = getIn(values, advancePlaybackField);
		if (typeof currentAutoAdvance === 'undefined' || currentAutoAdvance === null) {
			setFieldValue(advancePlaybackField, 0);
		}
	}, [fieldName, setFieldValue, values]);

	return (
		<>
			<SectionTitle>Media Play</SectionTitle>
			<FieldWrapper title='Autoplay Video' description='Play the video automatically'>
				<ChecksGroup id={`${fieldName}.media_play.enable_autoplay`}>
					<Checks
						id={`${fieldName}.media_play.enable_autoplay`}
						name={`${fieldName}.media_play.enable_autoplay`}
						checked={getIn(values, `${fieldName}.media_play.enable_autoplay`)}
						onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
							if (e.target.checked) {
								setFieldValue(`${fieldName}.media_play.enable_loop_video`, false);
							}
							handleChange(e);
						}}
						type='switch'
						className='w-40px h-24px'
						disabled={isReadOnly}
					/>
				</ChecksGroup>
			</FieldWrapper>

			{getIn(values, `${fieldName}.media_play.enable_autoplay`) && (
				<>
					<div className='col-12'>
						{/* eslint-disable-next-line jsx-a11y/label-has-associated-control */}
						<label htmlFor='false' className='d-flex align-items-center gap-2'>
							<ChecksGroup id='false'>
								<Checks
									id='false'
									value='false'
									name={`${fieldName}.media_play.enable_loop_video`}
									checked={getFieldValue()}
									onChange={(event: ChangeEvent<HTMLInputElement>) => {
										const value = event.target.value !== 'false';
										setFieldValue(event.target.name, value);
									}}
									type='radio'
									className='w-16px h-16px'
									disabled={isReadOnly}
								/>
							</ChecksGroup>
							<FieldWrapper title='Auto-Advance Playback'>
								<CustomSelect
									inputStyle={{ minWidth: '112px' }}
									options={[
										{ value: 0, label: 'Full Video' },
										{ value: 3, label: '3s' },
										{ value: 5, label: '5s' },
										{ value: 7, label: '7s' },
									]}
									placeholder='Select'
									value={getIn(
										values,
										`${fieldName}.media_play.auto_advance_playback`,
									)}
									onChange={(value) => {
										setFieldValue(
											`${fieldName}.media_play.auto_advance_playback`,
											value,
										);
									}}
									showSelected
									disabled={isReadOnly}
								/>
							</FieldWrapper>
						</label>
					</div>

					<div className='col-12'>
						<label htmlFor='true' className='d-flex align-items-center gap-2'>
							<Checks
								id='true'
								value='true'
								name={`${fieldName}.media_play.enable_loop_video`}
								checked={getFieldValue()}
								onChange={(event: ChangeEvent<HTMLInputElement>) => {
									const value = event.target.value === 'true';
									setFieldValue(event.target.name, value);
								}}
								type='radio'
								className='w-16px h-16px'
								disabled={isReadOnly}
							/>
							<FieldWrapper
								title='Loop Video'
								description='Replay a first video until another video plays on hover'
							/>
						</label>
					</div>
				</>
			)}
		</>
	);
};
