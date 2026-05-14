import Checks from '@components/bootstrap/forms/Checks';
import Input from '@components/bootstrap/forms/Input';
import { isReadOnlyField } from '@common/function/permissionUtils';
import FormHeader from './FormHeader';
import { TFormikProps } from './types';
import { handleOnChange, playerControlsStyles, TActionType } from './helpers';

const AUTOPLAY_OPTIONS = [
	{ id: '1', label: 'Always' },
	{ id: '2', label: 'Never' },
	{ id: '3', label: 'Custom' },
];

const RenderRadioButtons = ({
	formik,
	name,
	setActionType,
}: {
	formik: TFormikProps;
	name: string;
	setActionType: (arg: TActionType) => void;
}) => {
	const { values, handleChange } = formik;

	const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		handleChange(e);
		const { id } = e.target;
		setActionType(`${name}__${id}` as TActionType);

		/* When 'Never' or 'Custom' is select, the tab behavior type will automatically update */
		if (e?.target?.id === '2' || e?.target?.id === '3') {
			formik.setFieldValue('tap_behavior', '2');
		}
	};

	return (
		<div className='d-flex flex-column gap-3'>
			{AUTOPLAY_OPTIONS.map((option) => (
				<div className='d-flex align-items-center justify-content-between'>
					<label className='fw-medium' htmlFor={option.id}>
						{option.label}
					</label>
					<Checks
						type='radio'
						id={option.id}
						value={option.id}
						name={name}
						onChange={onChange}
						checked={values[name].toString()}
						className='w-16px h-16px'
						disabled={isReadOnlyField('player_controls')}
					/>
				</div>
			))}
		</div>
	);
};

const VideoAutoplayForm = ({
	formik,
	type,
	setActionType,
}: {
	formik: TFormikProps;
	type: 'mobile' | 'web';
	setActionType: (arg: TActionType) => void;
}) => {
	const classes = playerControlsStyles();

	return (
		<>
			<FormHeader
				title='Video Autoplay'
				subTitle='Select when videos should play automatically.'
			/>
			<div className='col-12'>
				<div className='row g-3'>
					<div className='col-12'>
						<div className='d-flex align-items-center gap-1'>
							<Checks
								type='checkbox'
								id='N/A'
								value='N/A'
								onChange={formik?.handleChange}
								checked={false}
								className='w-16px h-16px'
								disabled
							/>
							<label htmlFor='N/A' className='d-flex flex-column gap-2'>
								<span className='fw-medium text-gray-600'>
									Allow consumer to manage controls{' '}
									<span className='border-radius-16 fw-semibold text-gray-600 bg-gray-200 px-2 ms-2'>
										Coming soon
									</span>
								</span>
							</label>
						</div>
					</div>

					<div className='col-12'>
						<RenderRadioButtons
							formik={formik}
							name='video_autoplay__type'
							setActionType={setActionType}
						/>
					</div>

					{formik.values.video_autoplay__type.toString() === '3' && (
						<div className='col-12'>
							<div className='d-flex flex-column gap-1'>
								<div
									className={`d-flex align-items-center gap-3 ${classes.inputWrapper}`}>
									<span className='fw-medium'>Video autoplays after</span>
									<Input
										type='number'
										id='video_autoplay__auto_play_after'
										name='video_autoplay__auto_play_after'
										value={formik.values.video_autoplay__auto_play_after}
										onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
											handleOnChange(e, formik);
											setActionType(e?.target?.name as TActionType);
										}}
										className='w-100'
										style={{ maxWidth: '100px' }}
										isTouched={
											formik.touched
												.video_autoplay__auto_play_after as boolean
										}
										invalidFeedback={
											formik.errors.video_autoplay__auto_play_after as string
										}
										isValid={formik.isValid}
									/>
									<span className='fw-medium'>seconds</span>
								</div>
								{formik.errors.video_autoplay__auto_play_after && (
									<small className='text-danger'>
										{formik.errors.video_autoplay__auto_play_after as string}
									</small>
								)}
							</div>
						</div>
					)}

					{type === 'mobile' && (
						<div className='col-12'>
							<div className='d-flex align-items-center justify-content-between'>
								<label htmlFor='is_start_with_sound' className='fw-medium'>
									Video starts with sound on
								</label>
								<Checks
									id='is_start_with_sound'
									name='is_start_with_sound'
									type='switch'
									onChange={formik.handleChange}
									className='w-36px h-20px'
									checked={formik.values.is_start_with_sound}
									disabled={isReadOnlyField('player_controls')}
								/>
							</div>
						</div>
					)}
				</div>
			</div>
		</>
	);
};

export default VideoAutoplayForm;
