import React from 'react';
import Checks from '@components/bootstrap/forms/Checks';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Label from '@components/bootstrap/forms/Label';
import Tooltips from '@components/bootstrap/Tooltips';
import CustomSelect from '@components/CustomSelect';
import Icon from '@components/icon/Icon';
import { FormikProps } from 'formik';
import { CustomizeFormValues } from '@common/partial/AdCreative/type';

const CustomizeOptions = ({ formik }: { formik: FormikProps<CustomizeFormValues> }) => {
	return (
		<div className='d-flex flex-column gap-4'>
			<div>
				<h5 className='fw-semibold mb-4'>Tracking Details</h5>
				<FormGroup id='gtmi' isRequired>
					<Label htmlFor='gtmi'>
						Google Tag Manager ID
						<span className='text-danger'>
							<Tooltips
								className='ms-2 mb-3'
								placement='right'
								title='Link your ad creative with Google Tag Manager for tracking and managing ad performance.'>
								<Icon icon='InfoOutline' className='ms-2 fs-5 text-gray-600' />
							</Tooltips>
						</span>
					</Label>
					<Input
						id='gtmi'
						type='text'
						onChange={formik.handleChange}
						onBlur={() => {
							formik.handleSubmit();
						}}
						value={formik.values.gtmi}
						isValid={formik.isValid}
						isTouched={formik.touched.gtmi}
						invalidFeedback={formik.errors.gtmi}
						placeholder='Enter Google Tag Manager ID'
					/>
				</FormGroup>
			</div>

			<div>
				<h5 className='fw-semibold mb-4'>Edit Ad Creative</h5>
				<div className='row m-0 mb-4'>
					<div className='col-6 d-flex flex-column gap-1'>
						<span className='fw-medium'>Size</span>
						<small className='fw-normal text-gray-600'>
							Adjust the dimensions of your creative
						</small>
					</div>
					<div className='col-6'>
						<CustomSelect
							options={[
								{ value: '300×600', label: '300×600' },
								{ value: '300×250', label: '300×250' },
							]}
							placeholder='Select Size'
							value={formik.values.size}
							onChange={(value) => {
								formik.setFieldValue('size', value);
								formik.handleSubmit();
							}}
						/>
					</div>
				</div>
				<div className='row m-0'>
					<div className='col-6 d-flex flex-column gap-1'>
						<span className='fw-medium'>Button Delay</span>
						<small className='fw-normal text-gray-600'>
							Adjust when the button shows up
						</small>
					</div>
					<div className='col-6'>
						<CustomSelect
							options={[
								{ value: 0, label: 'Immediately' },
								{ value: 3, label: '3 seconds' },
								{ value: 4, label: '4 seconds' },
								{ value: 5, label: '5 seconds' },
							]}
							placeholder='Select Size'
							value={formik.values.buttonDelay}
							onChange={(value) => {
								formik.setFieldValue('buttonDelay', value);
								formik.handleSubmit();
							}}
						/>
					</div>
				</div>
			</div>

			<div>
				<h5 className='fw-semibold mb-4'>View Details</h5>
				<div className='row m-0 mb-4'>
					<div className='col-10 d-flex flex-column gap-1'>
						<span className='fw-medium'>Redirect to Profile</span>
						<small className='fw-normal text-gray-600'>
							Allow users to click on to redirect to profile page
						</small>
					</div>
					<div className='col-2'>
						<Checks
							id='redirectToProfile'
							type='switch'
							onChange={(e: any) => {
								formik.setFieldValue('redirectToProfile', e.target.checked);
								formik.handleSubmit();
							}}
							className='w-36px h-20px'
							checked={formik.values.redirectToProfile}
						/>
					</div>
				</div>
				<div className='row m-0'>
					<div className='col-10 d-flex flex-column gap-1'>
						<span className='fw-medium'>Enable Engagement Tools</span>
						<small className='fw-normal text-gray-600'>
							Repost, Spark, Comments, Share
						</small>
					</div>
					<div className='col-2'>
						<Checks
							id='enableEngagementTools'
							type='switch'
							onChange={(e: any) => {
								formik.setFieldValue('enableEngagementTools', e.target.checked);
								formik.handleSubmit();
							}}
							className='w-36px h-20px'
							checked={formik.values.enableEngagementTools}
						/>
					</div>
				</div>
			</div>

			<div>
				<h5 className='fw-semibold mb-4'>Media Play</h5>
				<div className='row m-0 mb-4'>
					<div className='col-10 d-flex flex-column gap-1'>
						<span className='fw-medium'>Autoplay Video</span>
						<small className='fw-normal text-gray-600'>
							Play the video automatically
						</small>
					</div>
					<div className='col-2'>
						<Tooltips title='Coming soon' placement='top' className='mb-3'>
							<Checks
								id='autoplayVideo'
								type='switch'
								className='w-36px h-20px'
								checked
							/>
						</Tooltips>
					</div>
				</div>
			</div>
		</div>
	);
};

export default CustomizeOptions;
