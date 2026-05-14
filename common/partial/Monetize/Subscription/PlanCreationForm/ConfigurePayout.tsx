import Label from '@components/bootstrap/forms/Label';
import CustomSelect from '@components/CustomSelect';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import { PAYOUT_OPTIONS } from '../helpers';
import { FormikFormProps } from '../types';

const ConfigurePayout = ({
	formik,
	viewMode = 'create',
}: {
	formik: FormikFormProps;
	viewMode?: 'create' | 'view';
}) => {
	// const isRecurringPayment = formik.values.pricingModel === 'recurring_payment';

	return (
		<div className='row'>
			<div className='col-12 mb-2'>
				<Label htmlFor='postPrice' className='white-space-nowrap mb-2'>
					Payment Type <span className='text-danger'>*</span>
				</Label>
				<CustomSelect
					options={PAYOUT_OPTIONS}
					placeholder='Select Payment Method'
					value={formik.values.paymentType ?? ''}
					defaultValue='genuin_payout'
					onChange={(value) => {
						console.log('value', value);
						formik.setFieldValue('paymentType', value);
					}}
					showSelected
					inputStyle={{ minWidth: '100%' }}
					disabled={viewMode === 'view'}
				/>
			</div>
			<div className='col-12 mb-2'>
				<p className='small text-gray-600'>
					You are responsible to pay Genuin the percentage of media as per the MSA of
					payment terms.
				</p>
			</div>
			{formik.values.paymentType === 'brand_payment_gateway' && (
				<div className='col-12'>
					<p className='text-gray-900 fw-medium mb-2'>
						Add your credit value <span className='text-danger'> *</span>
					</p>
					<FormGroup
						className='row align-items-center border border-gray-300 border-radius-16 py-3 px-2 mx-0'
						id='creditPoints'>
						<div className='col-9'>
							<Label htmlFor='creditPoints' className='white-space-nowrap mb-0'>
								Your credit points per $1
							</Label>
						</div>
						<div className='col-3'>
							<Input
								id='creditPoints'
								value={formik.values.creditPoints}
								isTouched={formik.touched.creditPoints}
								invalidFeedback={formik.errors.creditPoints}
								isValid={formik.isValid}
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								component='NumberFormat'
								disabled={viewMode === 'view'}
								// @ts-ignore
								allowNegative={false}
								decimalScale={2}
								maxLength={3}
							/>
						</div>
					</FormGroup>
				</div>
			)}
		</div>
	);
};

export default ConfigurePayout;
