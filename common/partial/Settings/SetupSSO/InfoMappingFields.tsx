import { hasPermission, isReadOnlyField } from '@common/function/permissionUtils';
import SanitizedInputField from '@common/partial/SanitizedInput';
import Button from '@components/bootstrap/Button';
import Select from '@components/bootstrap/forms/Select';
import { Options } from '@components/bootstrap/Option';
import { ErrorMessage, FieldArray } from 'formik';
import React from 'react';

const InfoMappingFields = ({ values, handleChange }: { values: any; handleChange: any }) => {
	const OPTIONS = [
		{ label: 'age', value: 'age' },
		{ label: 'bio', value: 'bio' },
		{ label: 'birthdate', value: 'birthdate' },
		{ label: 'country_code', value: 'country_code' },
		{ label: 'gender', value: 'gender' },
		{ label: 'is_mobile_verified', value: 'is_mobile_verified' },
		{ label: 'mobile', value: 'mobile' },
	];

	return (
		<FieldArray
			name='userInfoMap'
			render={(helper) => (
				<div className='row g-4'>
					{values.userInfoMap.map((e: any, index: number) => {
						return (
							// eslint-disable-next-line react/no-array-index-key
							<React.Fragment key={`userInfoMap.${index}.key`}>
								<div className='col-6'>
									{!e.isEditable ? (
										<div className='form-control fw-semibold bg-gray-200'>
											{values.userInfoMap[index].key ?? ''}{' '}
											<span className='text-danger'> *</span>
										</div>
									) : (
										<Select
											id={`userInfoMap.${index}.key`}
											ariaLabel='Link Position'
											value={values.userInfoMap[index].key ?? ''}
											placeholder='Select key'
											onChange={handleChange}
											disabled={!e.isEditable}>
											<Options list={OPTIONS} />
										</Select>
									)}
								</div>
								<div className='col-6 d-flex align-items-center gap-2'>
									<div className='w-100'>
										<SanitizedInputField
											id={`userInfoMap.${index}.value`}
											name={`userInfoMap.${index}.value`}
											placeholder='Enter value'
											className='form-control'
											disabled={isReadOnlyField('sso')}
										/>
										<ErrorMessage
											name={`userInfoMap.${index}.value`}
											component='div'
											className='text-danger small'
										/>
									</div>

									{e.isEditable && (
										<Button
											icon='Delete'
											color='light'
											isLight
											type='button'
											rounded={1}
											className='bg-gray-100 flex-shrink-0'
											onClick={() => helper.remove(index)}
										/>
									)}
								</div>
							</React.Fragment>
						);
					})}

					<div>
						<Button
							isLink
							icon='Add'
							color='primary'
							type='button'
							onClick={() => {
								helper.push({ key: '', value: '', isEditable: true });
							}}
							isDisable={!hasPermission('sso', ['create', 'edit'])}>
							New
						</Button>
					</div>
				</div>
			)}
		/>
	);
};

export default InfoMappingFields;
