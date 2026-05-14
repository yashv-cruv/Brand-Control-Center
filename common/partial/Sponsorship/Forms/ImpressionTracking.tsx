import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import SectionTitle from './SectionTitle';

interface IProps {
	formik: Record<string, any>;
	isReadOnly?: boolean;
}

const ImpressionTracking = ({ formik, isReadOnly }: IProps) => {
	return (
		<div className='row g-3'>
			<div className='col-12'>
				<SectionTitle title='IMPRESSION TRACKING' tooltipText='Video in view and loaded' />
			</div>
			<FormGroup
				className='col-12'
				label='Google Tag Manager ID'
				tooltipText='Video in view and loaded'>
				<Input
					id='gtm_track_id'
					onChange={formik.handleChange}
					value={formik.values.gtm_track_id ?? ''}
					isValid={formik.isValid}
					isTouched={
						formik.touched.gtm_track_id && (formik.values.gtm_track_id?.length ?? 0) > 0
					}
					invalidFeedback={formik.errors.gtm_track_id}
					disabled={isReadOnly}
					placeholder='Enter Google Tag Manager ID'
				/>
			</FormGroup>
			<FormGroup className='col-12' label='Pixel URL' tooltipText='Video in view and loaded'>
				<Input
					id='pixel_url'
					onChange={formik.handleChange}
					value={formik.values.pixel_url ?? ''}
					isValid={formik.isValid}
					isTouched={
						formik.touched.pixel_url && (formik.values.pixel_url?.length ?? 0) > 0
					}
					invalidFeedback={formik.errors.pixel_url}
					disabled={isReadOnly}
					placeholder='Enter Pixel URL'
				/>
			</FormGroup>
		</div>
	);
};

export { ImpressionTracking };
