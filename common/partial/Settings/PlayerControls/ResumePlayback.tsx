import { isReadOnlyField } from '@common/function/permissionUtils';
import CustomSelect from '@components/CustomSelect';
import { TFormikProps } from './types';

const ResumePlayback = ({ formik }: { formik: TFormikProps }) => {
	return (
		<div className='col-12'>
			<div className='d-flex align-items-center justify-content-between'>
				<label htmlFor='share_transcript_enabled' className='d-flex flex-column gap-2'>
					<h5 className='mb-0 fw-semibold'>Resume Playback Settings</h5>
					<small className='text-gray-600'>
						Select how clip playback should behave when a user scrolls away and returns
					</small>
				</label>
			</div>

			<div className='d-flex align-items-center gap-3'>
				<span className='fw-medium'>Resume playback from</span>
				<CustomSelect
					options={[
						{ value: 3, label: 'Last 3 seconds' },
						{ value: 5, label: 'Last 5 seconds' },
						{ value: -1, label: 'Beginning' },
						{ value: 0, label: 'Exact point left off' },
					]}
					placeholder='Select'
					value={formik.values.resume_playback_from}
					showSelected
					onChange={(value) => {
						formik.setFieldValue('resume_playback_from', value);
					}}
					inputStyle={{ minWidth: '160px' }}
					disabled={isReadOnlyField('player_controls')}
				/>
			</div>
		</div>
	);
};

export default ResumePlayback;
