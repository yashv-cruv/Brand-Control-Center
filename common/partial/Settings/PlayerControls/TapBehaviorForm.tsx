import classNames from 'classnames';
import Checks from '@components/bootstrap/forms/Checks';
import Icon from '@components/icon/Icon';
import { isReadOnlyField } from '@common/function/permissionUtils';
import FormHeader from './FormHeader';
import { TFormikProps } from './types';
import { TActionType } from './helpers';

const TapBehaviorForm = ({
	formik,
	type,
	setActionType,
}: {
	formik: TFormikProps;
	type: 'mobile' | 'web';
	setActionType: (arg: TActionType) => void;
}) => {
	const title = type === 'mobile' ? 'Tap Behavior' : 'Click/Tap Behavior';
	const subTitle =
		type === 'mobile'
			? 'Choose a tap behavior control access in the ecosystem in feeds. '
			: 'Choose a click or tap behavior control access in the ecosystem in feeds.';

	// Check if the video loop is enabled with a repeat time other than 'INFINITE'
	const isVideoLoopWithLimitedRepeat =
		formik.values?.feed_video_play__type.toString() === '1' &&
		formik.values?.feed_video_play__repeat_video.toString() !== '0';

	// Check if the video autoplay is set to 'Never' or 'Custom', or if the loop has a limited repeat time
	const isAutoplayDisabledForTap =
		['2', '3'].includes(formik.values?.video_autoplay__type.toString()) ||
		isVideoLoopWithLimitedRepeat;

	return (
		<>
			<FormHeader title={title} subTitle={subTitle} />

			<div className='col-12'>
				<div className='row g-3'>
					{type === 'web' && (
						<div className='col-12'>
							<div className='d-flex align-items-center justify-content-between gap-2'>
								<label
									htmlFor='tapBehavior3'
									className={classNames('d-flex flex-column gap-2', {
										'opacity-50': isAutoplayDisabledForTap,
									})}>
									<span className='fw-medium'>
										Tap to Unmute <Icon icon='ArrowForward' /> Play/Pause
									</span>
									<small className='text-gray-600' id='mu'>
										On first tap unmute the video if it’s mute else on tap user
										will be able to play/pause
									</small>
								</label>
								<Checks
									type='radio'
									id='tapBehavior3'
									value='3'
									name='tap_behavior'
									onChange={formik?.handleChange}
									checked={formik.values.tap_behavior.toString()}
									disabled={
										isAutoplayDisabledForTap ||
										isReadOnlyField('player_controls')
									}
									className='w-16px h-16px'
								/>
							</div>
						</div>
					)}

					<div className='col-12'>
						<div className='d-flex align-items-center justify-content-between'>
							<label
								htmlFor='tapBehavior1'
								className={classNames('d-flex flex-column gap-2', {
									'opacity-50': isAutoplayDisabledForTap,
								})}>
								<span className='fw-medium'>Tap to Mute/Unmute</span>
								<small className='text-gray-600'>
									On tap your user can mute/unmute the video.
								</small>
							</label>
							<Checks
								type='radio'
								id='tapBehavior1'
								value='1'
								name='tap_behavior'
								onChange={(e) => {
									formik?.handleChange(e);
									setActionType('tap_behavior__mute_unmute');
								}}
								checked={formik.values.tap_behavior.toString()}
								disabled={
									isAutoplayDisabledForTap || isReadOnlyField('player_controls')
								}
								className='w-16px h-16px'
							/>
						</div>
					</div>

					<div className='col-12'>
						<div className='d-flex align-items-center justify-content-between'>
							<label htmlFor='tapBehavior2' className='d-flex flex-column gap-2'>
								<span className='fw-medium'>Tap to Play/Pause</span>
								<small className='text-gray-600'>
									On tap your user can play/pause the video.
								</small>
							</label>
							<Checks
								type='radio'
								id='tapBehavior2'
								value='2'
								name='tap_behavior'
								onChange={(e) => {
									formik?.handleChange(e);
									setActionType('tap_behavior__play_pause');
								}}
								checked={formik.values.tap_behavior.toString()}
								className='w-16px h-16px'
								disabled={isReadOnlyField('player_controls')}
							/>
						</div>
					</div>
				</div>
			</div>
		</>
	);
};

export default TapBehaviorForm;
