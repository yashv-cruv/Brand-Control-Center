import Checks from '@components/bootstrap/forms/Checks';
import { isReadOnlyField } from '@common/function/permissionUtils';
import FormHeader from './FormHeader';
import { TFormikProps } from './types';

const VideoAspectRatioForm = ({ formik }: { formik: TFormikProps }) => {
	return (
		<>
			<FormHeader
				title='Video Aspect Ratio'
				subTitle='Choose a video display ratio for your posts.'
			/>

			<div className='col-12'>
				<div className='d-flex align-items-center justify-content-between'>
					<label htmlFor='vertical' className='d-flex flex-column gap-2'>
						<span className='fw-medium'>9:16 (Vertical)</span>
						<small className='text-gray-600'>
							Video will display with a vertical ratio by default.
						</small>
					</label>
					<Checks
						type='radio'
						id='9:16'
						value='9:16'
						name='video_aspect_ratio'
						onChange={formik?.handleChange}
						checked={formik.values.video_aspect_ratio}
						className='w-16px h-16px'
						disabled={isReadOnlyField('player_controls')}
					/>
				</div>
			</div>
			<div className='col-12'>
				<div className='d-flex align-items-center justify-content-between'>
					<label htmlFor='adaptive' className='d-flex flex-column gap-2 '>
						<span className='text-gray-600 fw-medium'>
							Adaptive
							<span className='border-radius-16 fw-semibold text-gray-600 bg-gray-200 px-2 ms-2'>
								Coming soon
							</span>
						</span>
						<small className='text-gray-600'>
							Video will display based on their file formats.
						</small>
					</label>
					<input
						className='form-check-input h-16px w-16px'
						type='radio'
						id='adaptive'
						checked={formik.values.video_aspect_ratio === 'adaptive'}
						onChange={formik.handleChange}
						disabled
					/>
				</div>
			</div>
		</>
	);
};

export default VideoAspectRatioForm;
