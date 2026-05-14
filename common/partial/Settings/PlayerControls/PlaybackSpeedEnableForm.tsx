import Checks from '@components/bootstrap/forms/Checks';
import { isReadOnlyField } from '@common/function/permissionUtils';
import { TFormikProps } from './types';

const PlaybackSpeedEnableForm = ({ formik }: { formik: TFormikProps }) => {
	return (
		<div className='col-12'>
			<div className='d-flex align-items-center justify-content-between'>
				<label htmlFor='playback_speed_enabled' className='d-flex flex-column gap-2'>
					<h5 className='mb-0 fw-semibold'>Playback speed</h5>
					<small className='text-gray-600'>Allow users to view video in 2x speed</small>
				</label>

				<Checks
					id='playback_speed_enabled'
					name='playback_speed_enabled'
					type='switch'
					onChange={formik.handleChange}
					className='w-36px h-20px'
					checked={formik.values.playback_speed_enabled}
					disabled={isReadOnlyField('player_controls')}
				/>
			</div>
		</div>
	);
};

export default PlaybackSpeedEnableForm;
