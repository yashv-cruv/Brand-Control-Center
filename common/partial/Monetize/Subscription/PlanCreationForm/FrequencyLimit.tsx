import React from 'react';
import Checks from '@components/bootstrap/forms/Checks';
import Input from '@components/bootstrap/forms/Input';

interface FrequencyLimitProps {
	formik: any;
	switchName: string;
	limitName: string;
	label: string;
	unit: string;
	isVisible: boolean;
	viewMode?: 'create' | 'view';
	// maxLength?: number;
}

const FrequencyLimit: React.FC<FrequencyLimitProps> = ({
	formik,
	switchName,
	limitName,
	label,
	unit,
	isVisible,
	viewMode,
	// maxLength = 3,
}) => {
	if (!isVisible) return null;

	// If the toggle is off and the viewMore is view only, there's no need to show the card view
	if (viewMode === 'view' && !formik.values[switchName]) return null;

	return (
		<div className='col-12'>
			<div className='d-flex flex-column border rounded p-3'>
				<div className='d-flex align-items-center gap-2'>
					<Checks
						id={switchName}
						type='switch'
						onChange={(e: any) => {
							formik.setFieldValue(switchName, e.target.checked);
						}}
						checked={formik.values[switchName]}
						disabled={viewMode === 'view'}
						className='w-40px h-24px cursor-pointer'
					/>
					<p className='text-gray-900 m-0 fw-medium'>Add frequency limit</p>
				</div>

				{formik.values[switchName] && (
					<div className='d-flex gap-2 align-items-center px-0 mt-2'>
						<span>{label}</span>
						<div>
							<Input
								id={limitName}
								value={formik.values[limitName]}
								isTouched={formik.touched[limitName]}
								invalidFeedback={formik.errors[limitName]}
								isValid={formik.isValid}
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								component='NumberFormat'
								disabled={viewMode === 'view'}
								// @ts-ignore
								allowNegative={false}
								decimalScale={0}
								// maxLength={maxLength}
								className='w-50px px-2'
							/>
						</div>
						<span>{unit}</span>
					</div>
				)}
			</div>
		</div>
	);
};

export default FrequencyLimit;
