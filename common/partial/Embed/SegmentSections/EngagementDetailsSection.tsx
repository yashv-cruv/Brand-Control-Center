import React, { FC, useEffect } from 'react';
import classNames from 'classnames';
import Checks from '@components/bootstrap/forms/Checks';
import { FormikProps } from 'formik';
import OctoContentOrder from '@common/components/OctoContentOrder';
import { SegmentFormValues, ShowFieldSchema } from '../type';

interface EngagementDetailsSectionProps {
	formik: FormikProps<SegmentFormValues>;
	showField: ShowFieldSchema;
	setIsFormikDirty: (status: boolean) => void;
	activeTab?: string;
	embedStyle?: string;
	isDisabled?: boolean;
}

const EngagementDetailsSection: FC<EngagementDetailsSectionProps> = ({
	formik,
	showField,
	setIsFormikDirty,
	activeTab,
	embedStyle,
	isDisabled,
}) => {
	useEffect(() => {
		if (!formik.values.enableEngagementTools) {
			formik.setValues({
				...formik.values,
				repost: false,
				spark: false,
				comment: false,
				share: false,
				octo: false,
			});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [formik.values.enableEngagementTools]);

	useEffect(() => {
		if (!formik.values.enableRedirection) {
			formik.setValues({
				...formik.values,
				community: false,
				group: false,
				user: false,
			});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [formik.values.enableRedirection]);

	// console.log('formik', formik.values.enablePopUpView);

	return (
		<>
			{(showField?.show_username ||
				showField?.show_view_count ||
				showField?.engagement_options) &&
				(embedStyle === 'standard_wall' ||
					(formik.values.enablePopUpView && activeTab === 'Expand View')) && (
					<div className='row mb-4'>
						<div className='col-12 mb-3'>
							<hr className='text-gray-300 opacity-100' />
						</div>
						<div className='col-12'>
							<h5 className='fw-semibold text-gray-800'>Engagement Details</h5>
						</div>
					</div>
				)}

			{showField?.show_username && (
				<div className='row mb-4 align-items-center'>
					<div className='col'>
						<h5 className='form-label'>Show Username</h5>
						<p className='mb-0 small text-gray-600'>
							Display the username of the video creator
						</p>
					</div>
					<div className='col-auto'>
						<Checks
							id='showUsername'
							type='switch'
							onChange={(e: any) => {
								formik.setFieldValue('showUsername', e.target.checked);
								formik.handleSubmit();
								setIsFormikDirty(true);
							}}
							checked={formik.values.showUsername}
							className='w-40px h-24px cursor-pointer'
							disabled={isDisabled}
						/>
					</div>
				</div>
			)}
			{showField?.show_view_count && (
				<div className='row mb-4 align-items-center'>
					<div className='col'>
						<h5 className='form-label'>Show View Count</h5>
						<p className='mb-0 small text-gray-600'>
							Display the number of views on your video
						</p>
					</div>
					<div className='col-auto'>
						<Checks
							id='showViewCount'
							type='switch'
							onChange={(e: any) => {
								formik.setFieldValue('showViewCount', e.target.checked);
								formik.handleSubmit();
								setIsFormikDirty(true);
							}}
							checked={formik.values.showViewCount}
							className='w-40px h-24px cursor-pointer'
							disabled={isDisabled}
						/>
					</div>
				</div>
			)}
			{showField?.engagement_options &&
				(embedStyle === 'standard_wall' ||
					(formik.values.enablePopUpView && activeTab === 'Expand View')) && (
					<div
						className={classNames('row align-items-center', {
							'mb-4': !formik.values.enableEngagementTools,
							'mb-3': formik.values.enableEngagementTools,
						})}>
						<div className='col'>
							<h5 className='form-label'>Enable Engagement Tools</h5>
							<p className='mb-0 small text-gray-600'>
								Allow user to Repost, Spark, Comment, Share, Octo
							</p>
						</div>
						<div className='col-auto'>
							<Checks
								id='enableEngagementTools'
								type='switch'
								onChange={(e: any) => {
									formik.setFieldValue('enableEngagementTools', e.target.checked);
									formik.handleSubmit();
									setIsFormikDirty(true);
								}}
								checked={formik.values.enableEngagementTools}
								className='w-40px h-24px cursor-pointer'
								disabled={isDisabled}
							/>
						</div>
					</div>
				)}
			{formik.values.enableEngagementTools &&
				showField?.engagement_options &&
				(embedStyle === 'standard_wall' ||
					(formik.values.enablePopUpView && activeTab === 'Expand View')) && (
					<div className='row mb-4'>
						<div className='col-auto'>
							<Checks
								label='Repost'
								id='repost'
								type='checkbox'
								onChange={(e: any) => {
									formik.setFieldValue('repost', e.target.checked);
									formik.handleSubmit();
									setIsFormikDirty(true);
								}}
								checked={formik.values.repost}
								className='w-16px h-16px'
								disabled={isDisabled}
							/>
						</div>
						<div className='col-auto'>
							<Checks
								label='Spark'
								id='spark'
								type='checkbox'
								onChange={(e: any) => {
									formik.setFieldValue('spark', e.target.checked);
									formik.handleSubmit();
									setIsFormikDirty(true);
								}}
								checked={formik.values.spark}
								className='w-16px h-16px'
								disabled={isDisabled}
							/>
						</div>
						<div className='col-auto'>
							<Checks
								label='Comment'
								id='comment'
								type='checkbox'
								onChange={(e: any) => {
									formik.setFieldValue('comment', e.target.checked);
									formik.handleSubmit();
									setIsFormikDirty(true);
								}}
								checked={formik.values.comment}
								className='w-16px h-16px'
								disabled={isDisabled}
							/>
						</div>
						<div className='col-auto'>
							<Checks
								label='Share'
								id='share'
								type='checkbox'
								onChange={(e: any) => {
									formik.setFieldValue('share', e.target.checked);
									formik.handleSubmit();
									setIsFormikDirty(true);
								}}
								checked={formik.values.share}
								className='w-16px h-16px'
								disabled={isDisabled}
							/>
						</div>
						<div className='col-auto'>
							<Checks
								label='Octo'
								id='octo'
								type='checkbox'
								onChange={(e: any) => {
									formik.setFieldValue('octo', e.target.checked);
									formik.handleSubmit();
									setIsFormikDirty(true);
								}}
								checked={formik.values.octo}
								className='w-16px h-16px'
								disabled={isDisabled}
							/>
						</div>
					</div>
				)}
			{formik.values.octo &&
				formik.values.enableEngagementTools &&
				showField?.engagement_options &&
				(embedStyle === 'standard_wall' ||
					(formik.values.enablePopUpView && activeTab === 'Expand View')) && (
					<div className='row mb-4'>
						<div className='col-12'>
							<OctoContentOrder
								value={formik.values.octoContentOrder}
								onChange={(newOrder) => {
									formik.setFieldValue('octoContentOrder', newOrder);
									formik.handleSubmit();
									setIsFormikDirty(true);
								}}
								disabled={isDisabled}
							/>
						</div>
					</div>
				)}
			{showField?.enable_redirection &&
				(embedStyle === 'standard_wall' ||
					(formik.values.enablePopUpView && activeTab === 'Expand View')) && (
					<div
						className={classNames('row align-items-center', {
							'mb-4': !formik.values.enableRedirection,
							'mb-3': formik.values.enableRedirection,
						})}>
						<div className='col'>
							<h5 className='form-label'>Enable Redirection</h5>
							<p className='mb-0 small text-gray-600'>
								Allow users to navigate to Community, Group, or User profile page
							</p>
						</div>
						<div className='col-auto'>
							<Checks
								id='enableRedirection'
								type='switch'
								onChange={(e: any) => {
									formik.setFieldValue('enableRedirection', e.target.checked);
									formik.handleSubmit();
									setIsFormikDirty(true);
								}}
								checked={formik.values.enableRedirection}
								className='w-40px h-24px cursor-pointer'
								disabled={isDisabled}
							/>
						</div>
					</div>
				)}
			{formik.values.enableRedirection &&
				showField?.enable_redirection &&
				(embedStyle === 'standard_wall' ||
					(formik.values.enablePopUpView && activeTab === 'Expand View')) && (
					<div className='row mb-4'>
						<div className='col-auto'>
							<Checks
								label='Community'
								id='community'
								type='checkbox'
								onChange={(e: any) => {
									formik.setFieldValue('community', e.target.checked);
									formik.handleSubmit();
									setIsFormikDirty(true);
								}}
								checked={formik.values.community}
								className='w-16px h-16px'
								disabled={isDisabled}
							/>
						</div>
						<div className='col-auto'>
							<Checks
								label='Group'
								id='group'
								type='checkbox'
								onChange={(e: any) => {
									formik.setFieldValue('group', e.target.checked);
									formik.handleSubmit();
									setIsFormikDirty(true);
								}}
								checked={formik.values.group}
								className='w-16px h-16px'
								disabled={isDisabled}
							/>
						</div>
						<div className='col-auto'>
							<Checks
								label='User'
								id='user'
								type='checkbox'
								onChange={(e: any) => {
									formik.setFieldValue('user', e.target.checked);
									formik.handleSubmit();
									setIsFormikDirty(true);
								}}
								checked={formik.values.user}
								className='w-16px h-16px'
								disabled={isDisabled}
							/>
						</div>
					</div>
				)}
			{showField?.social_interaction && (
				<div className='row mb-2 align-items-center'>
					<div className='col'>
						<h5 className='form-label'>Show Social Interaction Data</h5>
						<p className='mb-0 small text-gray-600'>
							Number of Sparks, Comments, and Share
						</p>
					</div>
					<div className='col-auto'>
						<Checks
							id='showSocialInteractionData'
							type='switch'
							onChange={(e: any) => {
								formik.setFieldValue('showSocialInteractionData', e.target.checked);
								formik.handleSubmit();
								setIsFormikDirty(true);
							}}
							checked={formik.values.showSocialInteractionData}
							className='w-40px h-24px cursor-pointer'
							disabled={isDisabled}
						/>
					</div>
				</div>
			)}
		</>
	);
};

export default EngagementDetailsSection;
