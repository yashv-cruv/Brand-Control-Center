import FormGroup from '@components/bootstrap/forms/FormGroup';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Input from '@components/bootstrap/forms/Input';
import Label from '@components/bootstrap/forms/Label';
import CustomSelect from '@components/CustomSelect';
import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';
import { AccessType, FormikFormProps } from '../types';
import { BILLING_CYCLE_OPTIONS } from '../helpers';
import ChargeInput from './ChargeInput';
import AccessCheckbox from './AccessCheckbox';
import FrequencyLimit from './FrequencyLimit';

interface IManageAccessProps {
	formik: FormikFormProps;
	accessValue?: AccessType;
	viewMode?: 'create' | 'view';
}

const ManageAccess = (props: IManageAccessProps) => {
	const { formik, accessValue, viewMode = 'create' } = props;

	const isPayAsYouGo = formik.values.pricingModel === 'pay_as_you_go';
	const isRecurringPayment = formik.values.pricingModel === 'recurring_payment';

	return (
		<div className='row g-3'>
			{isRecurringPayment && (
				<>
					<div className='col-12'>
						<div className='row'>
							<FormGroup className='col-6' label='Price' isRequired>
								<InputGroup>
									<InputGroupText className='text-gray-700 fw-medium'>
										$
									</InputGroupText>
									<Input
										id='price'
										value={formik.values.price}
										isTouched={formik.touched.price}
										invalidFeedback={formik.errors.price}
										isValid={formik.isValid}
										onChange={formik.handleChange}
										onBlur={formik.handleBlur}
										component='NumberFormat'
										disabled={viewMode === 'view'}
										// @ts-ignore
										allowNegative={false}
										decimalScale={3}
										maxLength={3}
									/>
								</InputGroup>
							</FormGroup>
							<div className='col-6'>
								<Label htmlFor='postPrice' className='white-space-nowrap'>
									Billing Period <span className='text-danger'>*</span>
								</Label>
								<CustomSelect
									options={BILLING_CYCLE_OPTIONS}
									placeholder='Select'
									value={formik.values.billingCycle ?? ''}
									defaultValue='monthly'
									onChange={(value) => {
										formik.setFieldValue('billingCycle', value);
									}}
									showSelected
									inputStyle={{ minWidth: '100%' }}
									disabled={viewMode === 'view'}
								/>
							</div>
						</div>
					</div>

					<div className='col-12'>
						<hr className='m-0 border-gray-300 border-bottom-0 opacity-100' />
					</div>
				</>
			)}

			{(viewMode === 'view' || isPayAsYouGo) && (
				<p className='text-gray-900 fw-medium mb-0'>
					Paid Access <span className='text-danger'> *</span>
				</p>
			)}

			{/* Upload and post */}
			<AccessCheckbox
				formik={formik}
				id='isUploadVideoAndPost'
				label='Upload and post video in groups'
				viewMode={viewMode}
				accessValue={accessValue}
			/>

			<ChargeInput
				formik={formik}
				id='postPrice'
				label='Charge per post creation'
				isVisible={formik.values.isUploadVideoAndPost && isPayAsYouGo}
				viewMode={viewMode}
			/>

			<FrequencyLimit
				formik={formik}
				switchName='postFrequency'
				limitName='postFrequencyLimit'
				label='Create'
				unit='Posts'
				isVisible={formik.values.isUploadVideoAndPost && isRecurringPayment}
				viewMode={viewMode}
			/>

			{/* Import and post videos */}
			<AccessCheckbox
				formik={formik}
				id='isSocialImport'
				label='Import and post videos from connected social accounts'
				viewMode={viewMode}
				accessValue={accessValue}
			/>

			<ChargeInput
				formik={formik}
				id='socialPrice'
				label='Charge to Import Videos via Social Handles'
				isVisible={formik.values.isSocialImport && isPayAsYouGo}
				viewMode={viewMode}
			/>

			<FrequencyLimit
				formik={formik}
				switchName='socialFrequency'
				limitName='socialFrequencyLimit'
				label='Import and post'
				unit='videos'
				isVisible={formik.values.isSocialImport && isRecurringPayment}
				viewMode={viewMode}
			/>

			{/* AI Generate and post */}
			<AccessCheckbox
				formik={formik}
				id='isAIGenerate'
				label='Generate and post videos with AI'
				viewMode={viewMode}
				accessValue={accessValue}
			/>

			<ChargeInput
				formik={formik}
				id='aiPrice'
				label='Charge per AI video generation for'
				showQuotaInput
				quotaId='aiQuota'
				quotaLabel='Min'
				isVisible={formik.values.isAIGenerate && isPayAsYouGo}
				viewMode={viewMode}
				// maxLength={4}
			/>

			<FrequencyLimit
				formik={formik}
				switchName='aiFrequency'
				limitName='aiFrequencyLimit'
				label='Generate and post'
				unit='mins videos'
				isVisible={formik.values.isAIGenerate && isRecurringPayment}
				viewMode={viewMode}
				// maxLength={4}
			/>
			{viewMode === 'create' &&
				!accessValue?.post_creation &&
				!accessValue?.import_videos &&
				!accessValue?.generate_ai_videos && (
					<div className='col-12'>
						<Alert className='mb-0 border-radius-8 small bg-flamingo-200 d-flex align-items-start gap-2 flex-lg-nowrap border border-flamingo-300 border-1 fw-medium text-gray-700 py-2'>
							<Icon icon='Info' color='danger' className='flex-shrink-0 fs-4' />
							Plan for selected groups already exists, change the pricing model or
							group selection to add this service
						</Alert>
					</div>
				)}
		</div>
	);
};

export default ManageAccess;
