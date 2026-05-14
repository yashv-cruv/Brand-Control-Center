import Checks from '@components/bootstrap/forms/Checks';
import CustomSelect from '@components/CustomSelect';
import Input from '@components/bootstrap/forms/Input';
import { isReadOnlyField } from '@common/function/permissionUtils';
import FormHeader from './FormHeader';
import { TFormikProps } from './types';
import { handleOnChange, playerControlsStyles, TActionType } from './helpers';

const VideoPlayInFeedForm = ({
	formik,
	setActionType,
}: {
	formik: TFormikProps;
	setActionType: (arg: TActionType) => void;
}) => {
	const classes = playerControlsStyles();
	const feedVideoType = formik.values.feed_video_play__type.toString();

	return (
		<>
			<FormHeader
				title='Video Play in Feed'
				subTitle='Select how videos should play automatically.'
			/>

			<div className='col-12'>
				<div className='row g-3'>
					<div className='col-12'>
						<div className='d-flex align-items-center justify-content-between'>
							<label htmlFor='videoLoop' className='d-flex flex-column gap-2'>
								<span className='fw-medium'>Video Loop</span>
								<small className='text-gray-600'>
									The same video plays and repeats multiple times.
								</small>
							</label>
							<Checks
								type='radio'
								id='videoLoop'
								value='1'
								name='feed_video_play__type'
								onChange={(e) => {
									formik?.handleChange(e);
									setActionType('feed_video_play__type__video_loop');
									/* Check 'Repeat video upto' value is not zero */
									if (formik.values.feed_video_play__repeat_video !== 0) {
										formik.setFieldValue('tap_behavior', '2');
									}
								}}
								checked={feedVideoType}
								className='w-16px h-16px'
								disabled={isReadOnlyField('player_controls')}
							/>
						</div>
					</div>

					{feedVideoType === '1' && (
						<div className='col-12'>
							<div className='d-flex align-items-center gap-3'>
								<span className='fw-medium'>Repeat video upto</span>
								<CustomSelect
									options={[
										{ value: 0, label: 'Infinite', icon: 'CustomInfinite' },
										{ value: 10, label: '10' },
										{ value: 5, label: '5' },
										{ value: 2, label: '2' },
									]}
									placeholder=''
									value={formik.values.feed_video_play__repeat_video}
									showSelected
									onChange={(value) => {
										formik.setFieldValue(
											'feed_video_play__repeat_video',
											value,
										);
										if (value !== 0) {
											formik.setFieldValue('tap_behavior', '2');
										}
										setActionType('feed_video_play__repeat_video');
									}}
									inputStyle={{ minWidth: '128px' }}
									disabled={isReadOnlyField('player_controls')}
								/>
								<span className='fw-medium'>times</span>
							</div>
						</div>
					)}

					<div className='col-12'>
						<div className='d-flex align-items-center justify-content-between'>
							<label htmlFor='autoSwipe' className='d-flex flex-column gap-2'>
								<span className='fw-medium'>Auto Swipe</span>
								<small className='text-gray-600'>
									The next video automatically plays based on the video autoplay
									settings and appears in feed after the current video finishes.
								</small>
							</label>
							<Checks
								type='radio'
								id='autoSwipe'
								value='2'
								name='feed_video_play__type'
								onChange={(e) => {
									formik?.handleChange(e);
									setActionType('feed_video_play__type__auto_swipe');
								}}
								checked={feedVideoType}
								className='w-16px h-16px'
								disabled={isReadOnlyField('player_controls')}
							/>
						</div>
					</div>

					{feedVideoType === '2' && (
						<div className='col-12'>
							<div className='d-flex flex-column gap-1'>
								<div
									className={`d-flex align-items-center gap-3 ${classes.inputWrapper}`}>
									<span className='fw-medium'>Swipe video after</span>
									<Input
										type='number'
										name='feed_video_play__swipe_after'
										value={formik.values.feed_video_play__swipe_after}
										onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
											handleOnChange(e, formik);
											setActionType('feed_video_play__swipe_after');
										}}
										className='w-100'
										style={{ maxWidth: '100px' }}
										isTouched={
											formik.touched.feed_video_play__swipe_after as boolean
										}
										invalidFeedback={
											formik.errors.feed_video_play__swipe_after as string
										}
										isValid={formik.isValid}
									/>
									<span className='fw-medium'>repeats</span>
								</div>
								{formik.errors.feed_video_play__swipe_after && (
									<small className='text-danger'>
										{formik.errors.feed_video_play__swipe_after as string}
									</small>
								)}
							</div>
						</div>
					)}
				</div>
			</div>
		</>
	);
};

export default VideoPlayInFeedForm;
