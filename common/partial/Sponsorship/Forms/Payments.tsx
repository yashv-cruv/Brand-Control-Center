import FormGroup from '@components/bootstrap/forms/FormGroup';
import CustomSelect from '@components/CustomSelect';
import SectionTitle from './SectionTitle';
import { PAYMENT_TYPE_OPTIONS } from '../constants';

interface IProps {
	formik: Record<string, any>;
	isReadOnly?: boolean;
}

const Payments = ({ formik, isReadOnly }: IProps) => {
	return (
		<div className='row g-3'>
			<div className='col-12'>
				<SectionTitle title='PAYMENTS' />
			</div>

			<FormGroup className='col-12' label='Payment Type' isRequired>
				<CustomSelect
					options={PAYMENT_TYPE_OPTIONS}
					placeholder='Select Payment Type'
					value={formik.values.payment_type}
					onChange={(value) => formik.setFieldValue('payment_type', value)}
					disabled={isReadOnly}
					showSelected
				/>
			</FormGroup>

			<div className='col-12'>
				<p className='fs-12px text-gray-600 m-0'>
					You are responsible to pay Genuin the percentage of media as per the MSA of
					payment terms.
				</p>
			</div>
		</div>
	);
};

export { Payments };
