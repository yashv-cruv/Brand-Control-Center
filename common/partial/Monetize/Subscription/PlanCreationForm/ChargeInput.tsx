import React from 'react';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Input from '@components/bootstrap/forms/Input';
import Label from '@components/bootstrap/forms/Label';

interface IChargeInputProps {
	formik: any;
	id: string;
	label: string;
	showQuotaInput?: boolean;
	quotaId?: string;
	quotaLabel?: string;
	isVisible: boolean;
	viewMode?: 'create' | 'view';
	// maxLength?: number;
}

const ChargeInput: React.FC<IChargeInputProps> = ({
	formik,
	id,
	label,
	showQuotaInput = false,
	quotaId,
	quotaLabel,
	isVisible,
	viewMode,
	// maxLength = 3,
}) => {
	if (!isVisible) return null;

	const renderQuotaInput: any = () => {
		if (!showQuotaInput || !quotaId) return null;

		return (
			<div className='col d-flex gap-2 align-items-center px-0'>
				<div className='d-flex flex-column'>
					<Input
						id={quotaId}
						value={formik.values[quotaId]}
						isTouched={formik.touched[quotaId]}
						invalidFeedback={formik.errors[quotaId]}
						isValid={formik.isValid}
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						component='NumberFormat'
						// @ts-ignore
						allowNegative={false}
						decimalScale={2}
						// maxLength={maxLength}
						className='w-50px px-2'
						disabled={viewMode === 'view'}
					/>
				</div>
				{quotaLabel && <span>{quotaLabel}</span>}
			</div>
		);
	};

	return (
		<div className='col-12'>
			<div className='w-100 border rounded p-3'>
				<div className='row align-items-center mx-0'>
					<div className='col ps-0'>
						<Label htmlFor={id} className='white-space-nowrap mb-0'>
							{label}
						</Label>
					</div>

					{renderQuotaInput()}

					<div className='col-3 pe-0'>
						<InputGroup>
							<InputGroupText className='text-gray-700 fw-medium'>$</InputGroupText>
							<Input
								id={id}
								value={formik.values[id]}
								isTouched={formik.touched[id]}
								invalidFeedback={formik.errors[id]}
								isValid={formik.isValid}
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								component='NumberFormat'
								disabled={viewMode === 'view'}
								// @ts-ignore
								allowNegative={false}
								decimalScale={2}
								// maxLength={3}
								className='px-2'
							/>
						</InputGroup>
					</div>
				</div>
			</div>
		</div>
	);
};

export default ChargeInput;
