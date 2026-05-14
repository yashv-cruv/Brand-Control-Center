'use client';

import { getIn, useFormikContext } from 'formik';
import Checks from '@components/bootstrap/forms/Checks';
import Input from '@components/bootstrap/forms/Input';
// import { isReadOnlyField } from '@common/function/permissionUtils';
import SectionHeader from '../SectionHeader';
import {
	handleOnChange,
	handleOnKeyDownForInteger,
	playerControlsStyles,
} from '../../PlayerControls/helpers';
import { TFormData } from '../types';
import { TActionType } from '../helpers';

const LinkoutDelay = ({
	fieldName,
	platformType,
	setActionType,
}: {
	fieldName: string;
	platformType: 'mobile' | 'web';
	setActionType: (arg: TActionType) => void;
}) => {
	const { values, touched, errors, isValid, handleChange, setFieldTouched, setFieldValue } =
		useFormikContext<TFormData>();

	const classes = playerControlsStyles();
	const linkDelayType = getIn(values, `${fieldName}.linkout_delay.type`)?.toString();

	return (
		<>
			<SectionHeader
				title='Linkout Delay'
				subTitle='Choose when to add links to your posts.'
			/>

			<div className='col-12'>
				<div className='row g-3'>
					<div className='col-12'>
						<div className='d-flex align-items-center justify-content-between'>
							<label htmlFor='linkDelay1' className='d-flex flex-column gap-2'>
								<span className='fw-medium'>Custom</span>
								{linkDelayType === '1' ? (
									<small className='text-gray-600'>
										Links will appear after delay in
									</small>
								) : (
									<small className='text-gray-600'>
										Links will appear after delay in seconds.
									</small>
								)}
							</label>
							<Checks
								type='radio'
								id='linkDelay1'
								value='1'
								name={`${fieldName}.linkout_delay.type`}
								onChange={(e) => {
									handleChange(e);
									setActionType('linkout_delay__type__custom');
								}}
								checked={linkDelayType}
								className='w-16px h-16px'
							/>
						</div>
					</div>

					{linkDelayType === '1' && (
						<div className='col-auto'>
							<div className='d-flex flex-column gap-1'>
								<div
									className={`d-flex align-items-center gap-3 ${classes.inputWrapper}`}>
									<Input
										type='number'
										name={`${fieldName}.linkout_delay.appear_after`}
										value={getIn(
											values,
											`${fieldName}.linkout_delay.appear_after`,
										)}
										onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
											handleOnChange(
												e,
												{
													setFieldTouched,
													handleChange,
													setFieldValue,
												},
												1,
												10,
											);
											setActionType('linkout_delay__appear_after');
										}}
										onKeyDown={handleOnKeyDownForInteger}
										isTouched={
											getIn(
												touched,
												`${fieldName}.linkout_delay.appear_after`,
											) as boolean
										}
										invalidFeedback={
											getIn(
												errors,
												`${fieldName}.linkout_delay.appear_after`,
											) as string
										}
										isValid={isValid}
									/>
									<span className='fw-medium'>seconds</span>
								</div>
								{getIn(errors, `${fieldName}.linkout_delay.appear_after`) && (
									<small className='text-danger'>
										{
											getIn(
												errors,
												`${fieldName}.linkout_delay.appear_after`,
											) as string
										}
									</small>
								)}
							</div>
						</div>
					)}

					<div className='col-12'>
						<div className='d-flex align-items-center justify-content-between'>
							<label htmlFor='linkDelay2' className='d-flex flex-column gap-2'>
								<span className='fw-medium'>Immediately</span>
								<small className='text-gray-600'>
									Links will appear as soon as video plays.
								</small>
							</label>
							<Checks
								type='radio'
								id='linkDelay2'
								value='2'
								name={`${fieldName}.linkout_delay.type`}
								onChange={(e) => {
									handleChange(e);
									setActionType('linkout_delay__type__immediately');
								}}
								checked={linkDelayType}
								className='w-16px h-16px'
							/>
						</div>
					</div>
					{platformType === 'mobile' && (
						<div className='col-12'>
							<div className='d-flex align-items-center justify-content-between'>
								<label htmlFor='always' className='d-flex flex-column gap-2'>
									<span className='fw-medium'>Always Visible</span>
									<small className='text-gray-600'>
										Links will be displayed as soon as the video loads without
										any transition.
									</small>
								</label>
								<Checks
									type='radio'
									id='always'
									value='3'
									name={`${fieldName}.linkout_delay.type`}
									onChange={(e) => {
										handleChange(e);
										setActionType('linkout_delay__type__always_visible');
									}}
									checked={linkDelayType}
									className='w-16px h-16px'
								/>
							</div>
						</div>
					)}
				</div>
			</div>
		</>
	);
};

export { LinkoutDelay };
