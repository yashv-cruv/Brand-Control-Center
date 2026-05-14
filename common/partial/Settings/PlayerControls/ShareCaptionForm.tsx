import Checks from '@components/bootstrap/forms/Checks';
import { isReadOnlyField } from '@common/function/permissionUtils';
import { TFormikProps } from './types';

const ShareCaptionsForm = ({ formik }: { formik: TFormikProps }) => {
	return (
		<div className='col-12'>
			<div className='d-flex align-items-center justify-content-between'>
				<label htmlFor='share_transcript_enabled' className='d-flex flex-column gap-2'>
					<h5 className='mb-0 fw-semibold'>Enable Share Caption</h5>
					<small className='text-gray-600'>Allow User to see and share caption</small>
				</label>

				<Checks
					id='share_transcript_enabled'
					name='share_transcript_enabled'
					type='switch'
					onChange={formik.handleChange}
					className='w-36px h-20px'
					checked={formik.values.share_transcript_enabled}
					disabled={isReadOnlyField('player_controls')}
				/>
			</div>
		</div>
	);
};

export default ShareCaptionsForm;
