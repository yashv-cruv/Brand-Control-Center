// eslint-disable-next-line eslint-comments/disable-enable-pair
/* eslint-disable react/no-array-index-key */
// eslint-disable-next-line eslint-comments/disable-enable-pair
/* eslint-disable react/prop-types */
import React, { useRef, useState } from 'react';
// @ts-ignore
import TagsInput from 'react-tagsinput';
import { FieldArray, ErrorMessage } from 'formik';
import Button from '@components/bootstrap/Button';
import Icon from '@components/icon/Icon';
import { sanitizeInput } from '@components/bootstrap/utils';
import SanitizedInputField from '@common/partial/SanitizedInput';

interface LegalTeamFormArrayProps {
	values: {
		msa: {
			topics: {
				topic_name: string;
				keywords: string[]; // Assuming keywords are strings
			}[];
		}[];
	};
	index: number;
	setFieldValue: (field: string, value: any, shouldValidate?: boolean) => void;
}

const LegalTeamFormArray: React.FC<LegalTeamFormArrayProps> = ({
	values,
	index,
	setFieldValue,
}) => {
	const childRef = useRef<any>(null); // Ensure to set proper ref type
	const [currentValue, setCurrentValue] = useState<string[]>([]);

	const pasteSplit = (data: string): string[] => {
		const separators = ['::'];
		return data.split(new RegExp(separators.join('|'))).map((d) => d.trim());
	};

	const renderInput = (props: {
		onChange: React.ChangeEventHandler<HTMLInputElement>;
		value: string;
		[key: string]: any;
		actualIndex: number;
	}): JSX.Element => {
		const { onChange, value, actualIndex, ...other } = props;

		const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
			const newValue = sanitizeInput(event.target.value);
			setCurrentValue((prev) => {
				const updatedValues = [...prev];
				updatedValues[actualIndex] = newValue;
				return updatedValues;
			});
			onChange(event);
		};
		return <input id='tags' type='text' onChange={handleChange} value={value} {...other} />;
	};

	return (
		<FieldArray
			name={`msa.${index}.topics`}
			render={(arrayHelpers2) => (
				<div key={index}>
					<div className='row mb-3'>
						<div className='align-items-center d-flex col-12'>
							<legend className='h6 form-label mb-0 text-gray-900 fw-semibold'>
								Topics
							</legend>
							<Button
								className='w-50 px-0'
								isLight
								type='button'
								color='primary'
								onClick={() => {
									arrayHelpers2.push({ topic_name: '', keywords: [] });
								}}
								isDisable={values.msa[index].topics.some(
									(person) => !person?.topic_name?.trim(),
								)}>
								<Icon icon='add' size='lg' className='me-1' />
								Add Topic
							</Button>
						</div>
					</div>
					{values.msa[index].topics
						.slice()
						.reverse()
						.map((q, index2) => {
							const actualIndex = values.msa[index].topics.length - 1 - index2;
							return (
								<div
									key={actualIndex}
									className='border-gray-300 border-radius-12 margin-bottom-12 p-3'>
									<div className='row mb-3'>
										<div className='col-12 d-flex align-items-center justify-content-between'>
											<h6 className='form-label text-gray-900 small fw-semibold'>
												Topic {actualIndex + 1}:
											</h6>
											<div className='col-auto'>
												{values.msa[index].topics.length > 1 && (
													<Icon
														size='lg'
														icon='Delete'
														color='danger'
														className='cursor-pointer'
														onClick={() =>
															arrayHelpers2.remove(actualIndex)
														}
													/>
												)}
											</div>
										</div>
									</div>
									<div className='row'>
										<div className='col-12 mb-3'>
											<div className='align-items-center d-flex justify-content-between'>
												<label
													htmlFor='Topic'
													className='small mb-2 text-gray-600 fw-medium'>
													Topic <span className='text-danger'> *</span>
												</label>
												<small className='text-gray-500'>
													{
														values.msa[index].topics[actualIndex]
															.topic_name.length
													}
													/24
												</small>
											</div>
											<SanitizedInputField
												id={`msa.${index}.topics.${actualIndex}.topic_name`}
												name={`msa.${index}.topics.${actualIndex}.topic_name`}
												placeholder='Enter Topic'
												className='form-control'
												maxLength={24}
											/>
											<ErrorMessage
												name={`msa.${index}.topics.${actualIndex}.topic_name`}
												component='div'
												className='text-danger small'
											/>
										</div>
										<div className='col-12'>
											<div className='align-items-center d-flex justify-content-between'>
												<label
													htmlFor='Topic'
													className='small mb-2 text-gray-600 fw-medium'>
													Keywords
												</label>
												<small className='text-gray-500'>
													{values.msa[index].topics[
														actualIndex
													].keywords.join('').length +
														(currentValue[actualIndex]?.length ?? 0)}
													/1000
												</small>
											</div>
											<div className='topics-keywords'>
												<TagsInput
													ref={childRef}
													value={
														values.msa[index].topics[actualIndex]
															.keywords
													}
													onChange={(newTags: string[]) => {
														const sanitizedTags = newTags.map((tag) =>
															sanitizeInput(tag),
														);
														const newTopics = [...values.msa];
														newTopics[index].topics[
															actualIndex
														].keywords = sanitizedTags;
														setFieldValue(
															`msa.${index}.topics`,
															newTopics[index].topics,
														);
														setCurrentValue((prev) => {
															const updatedValues = [...prev];
															updatedValues[actualIndex] = '';
															return updatedValues;
														});
													}}
													addOnPaste
													renderInput={(inputProps: any) =>
														renderInput({
															...inputProps,
															placeholder:
																sanitizeInput('Enter Keywords'),
															actualIndex,
														})
													}
													pasteSplit={(data: string) => {
														const sanitizedData = sanitizeInput(data);
														return pasteSplit(sanitizedData);
													}}
												/>
												<small className='text-gray-600'>
													Press Enter after each keyword to add multiple
													keywords
												</small>
											</div>
										</div>
									</div>
								</div>
							);
						})}
				</div>
			)}
		/>
	);
};

export default LegalTeamFormArray;
