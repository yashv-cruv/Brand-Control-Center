import React from 'react';
import SanitizedInputField from '@common/partial/SanitizedInput';

interface Props {
	index: number;
	values: any;
	errors: any;
	touched: any;
	isSignNow: boolean;
}

const PrimaryContactField: React.FC<Props> = ({ index, values, errors, touched, isSignNow }) => {
	return (
		<div className='row mb-3'>
			{!isSignNow && (
				<div className='col-12'>
					<legend className='h6 form-label mb-3 text-gray-800 fw-semibold'>
						Primary Contact
					</legend>
				</div>
			)}
			<div className='col-12 col-md-6 mb-3 mb-md-0'>
				<label
					className='form-label small text-gray-600'
					htmlFor={values.msa[index].signerName}>
					Full Name <span className='text-danger'> *</span>
				</label>
				<SanitizedInputField
					type='text'
					className='form-control'
					placeholder='Full name'
					name={`msa.${index}.signerName`}
				/>
				{errors.msa &&
					errors?.msa[0]?.signerName &&
					touched.msa &&
					touched?.msa[0]?.signerName && (
						<div className='mt-1 small text-danger'>
							{errors.msa && errors?.msa[0]?.signerName}
						</div>
					)}
			</div>
			<div className='col-12 col-md-6'>
				<label
					className='form-label small text-gray-600'
					htmlFor={values.msa[index].signerEmail}>
					Email <span className='text-danger'> *</span>
				</label>
				<SanitizedInputField
					type='text'
					className='form-control'
					placeholder='name@work-email.com'
					name={`msa.${index}.signerEmail`}
					disabled={isSignNow}
				/>
				{errors.msa &&
					errors?.msa[0]?.signerEmail &&
					touched.msa &&
					touched?.msa[0]?.signerEmail && (
						<div className='mt-1 small text-danger'>
							{errors.msa && errors?.msa[0]?.signerEmail}
						</div>
					)}
			</div>
		</div>
	);
};

export default PrimaryContactField;
