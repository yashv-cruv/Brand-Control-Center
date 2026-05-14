import React, { FC } from 'react';
import Checks from '@components/bootstrap/forms/Checks';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import Input from '@components/bootstrap/forms/Input';
import Icon from '@components/icon/Icon';
import { FormikProps } from 'formik';
import { SegmentFormValues, ShowFieldSchema } from '../type';

interface ViewSettingsSectionProps {
	formik: FormikProps<SegmentFormValues>;
	showField: ShowFieldSchema;
	activeView: string;
	setIsFormikDirty: (status: boolean) => void;
	isDisabled?: boolean;
}

const ViewSettingsSection: FC<ViewSettingsSectionProps> = ({
	formik,
	showField,
	activeView,
	setIsFormikDirty,
	isDisabled,
}) => {
	return (
		<>
			{(showField?.embed_size ||
				showField?.floating_view ||
				showField?.expanded_view ||
				showField?.popup_view) && (
				<div className='row mb-4 mt-4'>
					<div className='col-12'>
						<h5 className='fw-semibold text-gray-800 mb-0'>View Settings</h5>
					</div>
				</div>
			)}
			{showField?.embed_size && (
				<div className='row mb-4'>
					<div className='col-6'>
						<h5 className='form-label'>Embed Size</h5>
						<p className='mb-0 small text-gray-600'>
							Adjust the dimensions of the embed frame
						</p>
					</div>
					<div className='col-6'>
						<FormGroup>
							<InputGroup>
								<Input
									disabled={activeView === 'mobile' || isDisabled}
									id='width'
									placeholder='0'
									aria-label='Width'
									onChange={(e) => {
										formik.handleChange(e);
									}}
									onBlur={() => {
										formik.handleSubmit();
										setIsFormikDirty(true);
									}}
									value={formik.values.width}
									component='NumberFormat'
									// @ts-ignore
									allowNegative={false}
									decimalScale={0}
								/>
								<InputGroupText className='text-gray-500 px-3'>
									<Icon icon='Close' className='fs-4' />
								</InputGroupText>
								<Input
									disabled={activeView === 'mobile' || isDisabled}
									id='height'
									placeholder='0'
									aria-label='Height'
									onChange={(e) => {
										formik.handleChange(e);
									}}
									onBlur={() => {
										formik.handleSubmit();
										setIsFormikDirty(true);
									}}
									value={formik.values.height}
									component='NumberFormat'
									// @ts-ignore
									allowNegative={false}
									decimalScale={0}
								/>
							</InputGroup>
						</FormGroup>
					</div>
				</div>
			)}
			{showField?.floating_view && (
				<div className='row mb-4 align-items-center'>
					<div className='col'>
						<h5 className='form-label'>Enable Floating View</h5>
						<p className='mb-0 small text-gray-600'>
							Keep the video playing in a floating mode when page is scrolled up or
							down
						</p>
					</div>
					<div className='col-auto'>
						<Checks
							id='enableFloatingView'
							type='switch'
							onChange={(e: any) => {
								formik.setFieldValue('enableFloatingView', e.target.checked);
								formik.handleSubmit();
								setIsFormikDirty(true);
							}}
							checked={formik.values.enableFloatingView}
							className='w-40px h-24px cursor-pointer'
							disabled={isDisabled}
						/>
					</div>
				</div>
			)}
			{showField?.show_navigation && (
				<div className='row mb-4 align-items-center'>
					<div className='col'>
						<h5 className='form-label'>Show Header</h5>
						<p className='mb-0 small text-gray-600'>Display the top nav bar</p>
					</div>
					<div className='col-auto'>
						<Checks
							id='showNavigation'
							type='switch'
							onChange={(e: any) => {
								formik.setFieldValue('showNavigation', e.target.checked);
								formik.handleSubmit();
								setIsFormikDirty(true);
							}}
							checked={formik.values.showNavigation}
							className='w-40px h-24px cursor-pointer'
							disabled={isDisabled}
						/>
					</div>
				</div>
			)}
			{showField?.show_side_panel && (
				<div className='row mb-4 align-items-center'>
					<div className='col'>
						<h5 className='form-label'>Show Side Panel</h5>
						<p className='mb-0 small text-gray-600'>Show or hide the side menu</p>
					</div>
					<div className='col-auto'>
						<Checks
							id='showSidePanel'
							type='switch'
							onChange={(e: any) => {
								formik.setFieldValue('showSidePanel', e.target.checked);
								formik.handleSubmit();
								setIsFormikDirty(true);
							}}
							checked={formik.values.showSidePanel}
							className='w-40px h-24px cursor-pointer'
							disabled={isDisabled}
						/>
					</div>
				</div>
			)}
			{showField?.show_join_community_button && (
				<div className='row mb-4 align-items-center'>
					<div className='col'>
						<h5 className='form-label'>Show Join Community Button</h5>
						<p className='mb-0 small text-gray-600'>
							Show or hide Join community button
						</p>
					</div>
					<div className='col-auto'>
						<Checks
							id='showJoinCommunityButton'
							type='switch'
							onChange={(e: any) => {
								formik.setFieldValue('showJoinCommunityButton', e.target.checked);
								formik.handleSubmit();
								setIsFormikDirty(true);
							}}
							checked={formik.values.showJoinCommunityButton}
							className='w-40px h-24px cursor-pointer'
							disabled={isDisabled}
						/>
					</div>
				</div>
			)}
			{showField?.show_community_share_button && (
				<div className='row mb-4 align-items-center'>
					<div className='col'>
						<h5 className='form-label'>Show Community Share Button</h5>
						<p className='mb-0 small text-gray-600'>
							Show or hide the community share button
						</p>
					</div>
					<div className='col-auto'>
						<Checks
							id='showCommunityShareButton'
							type='switch'
							onChange={(e: any) => {
								formik.setFieldValue('showCommunityShareButton', e.target.checked);
								formik.handleSubmit();
								setIsFormikDirty(true);
							}}
							checked={formik.values.showCommunityShareButton}
							className='w-40px h-24px cursor-pointer'
							disabled={isDisabled}
						/>
					</div>
				</div>
			)}
			{showField?.video_crop && (
				<div className='row mb-4 align-items-center'>
					<div className='col'>
						<h5 className='form-label'>Adaptive Video Display</h5>
						<p className='mb-0 small text-gray-600'>
							Enable to let videos automatically adjust to screen size. Disable to
							keep fixed 9:16 aspect ratio.
						</p>
					</div>
					<div className='col-auto'>
						<Checks
							id='VideoCrop'
							type='switch'
							onChange={(e: any) => {
								formik.setFieldValue('VideoCrop', e.target.checked);
								formik.handleSubmit();
								setIsFormikDirty(true);
							}}
							checked={formik.values.VideoCrop}
							className='w-40px h-24px cursor-pointer'
							disabled={isDisabled}
						/>
					</div>
				</div>
			)}
			{showField?.popup_view && (
				<div className='row mb-4 align-items-center'>
					<div className='col'>
						<h5 className='form-label'>Enable Expand view</h5>
						<p className='mb-0 small text-gray-600'>
							Allow clicking on a video to watch it in a larger window
						</p>
					</div>
					<div className='col-auto'>
						<Checks
							id='enablePopUpView'
							type='switch'
							onChange={(e: any) => {
								formik.setFieldValue('enablePopUpView', e.target.checked);
								formik.handleSubmit();
								setIsFormikDirty(true);
							}}
							checked={formik.values.enablePopUpView}
							className='w-40px h-24px cursor-pointer'
							disabled={isDisabled}
						/>
					</div>
				</div>
			)}
			{/* Commented below until the new expand view is implemented and enabled in the web-sdk */}
			{/* {showField?.expanded_view && (
				<div className='row mb-2 align-items-center'>
					<div className='col'>
						<h5 className='form-label'>Enable Expanded View</h5>
						<p className='mb-0 small text-gray-600'>
							Allow clicking on a video to watch it in a larger window
						</p>
					</div>
					<div className='col-auto'>
						<Checks
							id='enableExpandedView'
							type='switch'
							onChange={(e: any) => {
								formik.setFieldValue('enableExpandedView', e.target.checked);
								formik.handleSubmit();
								setIsFormikDirty(true);
							}}
							checked={formik.values.enableExpandedView}
							className='w-40px h-24px cursor-pointer'
						/>
					</div>
				</div>
			)} */}
		</>
	);
};
export default ViewSettingsSection;
