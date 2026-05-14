/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable react/no-unused-prop-types */
/* eslint-disable react/no-array-index-key */
import React from 'react';
import { FieldArray, ErrorMessage } from 'formik';
import Button from '@components/bootstrap/Button';
import { emailRegex } from '@lib/regex';
import SanitizedInputField from '@common/partial/SanitizedInput';

interface LegalNotificationFormArrayProps {
	values: {
		msa: {
			legalNotificationCC: {
				name: string;
				email: string;
			}[];
		}[];
	};
	index: number;
}

const LegalNotificationFormArray: React.FC<LegalNotificationFormArrayProps> = ({
	values,
	index,
}) => {
	const isEmailValid = (email: string) => {
		return emailRegex.test(email);
	};

	return (
		<FieldArray
			name={`msa.${index}.legalNotificationCC`}
			render={(arrayHelpers2) => (
				<div className='mb-3'>
					<legend className='align-items-center d-flex form-label fw-semibold h6 justify-content-between mb-3 text-gray-800'>
						Team Members for Notice{' '}
						<Button
							color='primary'
							isLight
							onClick={() => {
								arrayHelpers2.push({ name: '', email: '' });
							}}
							isDisable={values.msa[index].legalNotificationCC.some(
								(person) =>
									!person?.name?.trim() ||
									!person?.email?.trim() ||
									!isEmailValid(person?.email?.trim()),
							)}>
							+ Add a person
						</Button>
					</legend>
					{values.msa[index].legalNotificationCC.map((q, index2) => (
						<div className='flex-md-nowrap row mb-3' key={index2}>
							<div className='col-12 col-md-auto'>
								<h6 className='form-label mt-2 text-gray-700'>
									Person {index2 + 1}:
								</h6>
							</div>
							<div className='col-12 col-md mb-3 mb-md-0'>
								<SanitizedInputField
									id={`msa.${index}.legalNotificationCC.${index2}.name`}
									name={`msa.${index}.legalNotificationCC.${index2}.name`}
									placeholder='Full name'
									className='form-control'
								/>
								<ErrorMessage
									name={`msa.${index}.legalNotificationCC.${index2}.name`}
									component='div'
									className='text-danger'
								/>
							</div>
							<div className='col-12 col-md mb-3 mb-md-0'>
								<SanitizedInputField
									id={`msa.${index}.legalNotificationCC.${index2}.email`}
									name={`msa.${index}.legalNotificationCC.${index2}.email`}
									placeholder='name@work-email.com'
									className='form-control'
									validate={(value: string) =>
										value?.trim() !== '' && !isEmailValid(value?.trim())
											? 'Invalid email'
											: undefined
									}
								/>
								<ErrorMessage
									name={`msa.${index}.legalNotificationCC.${index2}.email`}
									component='div'
									className='text-danger small'
								/>
							</div>

							{values.msa[index].legalNotificationCC.length > 1 && (
								<div className='col-auto'>
									<Button
										isOutline
										type='button'
										color='danger'
										onClick={() => arrayHelpers2.remove(index2)}>
										-
									</Button>
								</div>
							)}

							{/* {index2 === 0 && values.msa[index].legalNotificationCC.length > 1 && (
								<div className='col-auto'>
									<span className={`d-block ${btnWidth}`}>&nbsp;</span>
								</div>
							)} */}
						</div>
					))}
				</div>
			)}
		/>
	);
};

export default LegalNotificationFormArray;
