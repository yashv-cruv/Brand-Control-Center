import SectionTitle from './SectionTitle';
import { BrandHandleField } from './BrandHandleField';
import { TFormik } from './types';

interface IProps {
	formik: TFormik;
	isReadOnly?: boolean;
}

const Sponsor = ({ formik, isReadOnly }: IProps) => {
	return (
		<div className='row g-3'>
			<div className='col-12'>
				<SectionTitle title='SPONSOR' />
			</div>

			<div className='col-12'>
				<BrandHandleField
					fieldName='brand'
					formik={formik as any}
					selectedBrand={formik.values.brand as any}
					onSelectBrand={(brand) => formik.setFieldValue('brand', brand)}
					mode='Add'
					brandScope='Consumer Brands'
					disabled={isReadOnly}
				/>
			</div>
		</div>
	);
};

export { Sponsor };
