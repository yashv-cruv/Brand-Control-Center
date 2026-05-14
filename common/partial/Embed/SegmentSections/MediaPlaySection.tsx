import React, { FC } from 'react';
import { FormikProps } from 'formik';
import Checks from '@components/bootstrap/forms/Checks';
import Select from '@components/bootstrap/forms/Select';
import { Options } from '@components/bootstrap/Option';
import { SegmentFormValues, ShowFieldSchema } from '../type';

interface MediaPlaySectionProps {
	formik: FormikProps<SegmentFormValues>;
	showField: ShowFieldSchema;
	setIsFormikDirty: (status: boolean) => void;
	isDisabled?: boolean;
}

const SELECT_OPTIONS = [
	{ value: 'default', label: 'Default' },
	{ value: 'focus', label: 'Focus View' },
];

const FEED_DISPLAY_SELECT_OPTIONS = [
	{ value: 'default', label: 'Default' },
	{ value: 'pinned-post', label: 'Pinned Post First' },
];

const MediaPlaySection: FC<MediaPlaySectionProps> = ({
	formik,
	showField,
	setIsFormikDirty,
	isDisabled,
}) => (
	<>
		{(showField?.autoplay || showField?.loop_video) && (
			<div className='row mb-4'>
				<div className='col-12 mb-3'>
					<hr className='text-gray-300 opacity-100' />
				</div>
				<div className='col-12'>
					<h5 className='fw-semibold text-gray-800'>Media Play</h5>
				</div>
			</div>
		)}

		{showField?.autoplay && (
			<div className='row mb-3 align-items-center'>
				<div className='col'>
					<h5 className='form-label'>Autoplay Video</h5>
					<p className='mb-0 small text-gray-600'>Play the video automatically</p>
				</div>
				<div className='col-auto'>
					<Checks
						id='autoplayVideo'
						type='switch'
						onChange={(e: any) => {
							formik.setFieldValue('autoplayVideo', e.target.checked);
							formik.handleSubmit();
							setIsFormikDirty(true);
							if (!e.target.checked) {
								formik.setFieldValue('carouselStyle', SELECT_OPTIONS[0]?.value);
							}
						}}
						checked={formik.values.autoplayVideo}
						className='w-40px h-24px cursor-pointer'
						disabled={isDisabled}
					/>
				</div>
			</div>
		)}
		{showField?.carousel_style && formik.values.autoplayVideo && (
			<div className='row mb-3 align-items-center'>
				<div className='col'>
					<h5 className='form-label'>Carousel Style</h5>
					<p className='mb-0 small text-gray-600'>
						Select a style to highlight the video playing
					</p>
				</div>
				<div className='col-6'>
					<Select
						id='carouselStyle'
						ariaLabel='Carousel Style'
						value={formik.values.carouselStyle}
						onChange={(e: React.FocusEvent<HTMLSelectElement>) => {
							formik.setFieldValue('carouselStyle', e.target.value);
							formik.handleSubmit();
							setIsFormikDirty(true);
						}}
						disabled={isDisabled}>
						<Options list={SELECT_OPTIONS} />
					</Select>
				</div>
			</div>
		)}

		<div className='row mb-3 align-items-center'>
			<div className='col'>
				<h5 className='form-label'>Feed Display Preference</h5>
				<p className='mb-0 small text-gray-600'>Control how content appears in your feed</p>
			</div>
			<div className='col-6'>
				<Select
					id='feedDisplayPref'
					ariaLabel='Feed Display Preference'
					value={formik.values.feedDisplayPref}
					onChange={(e: React.FocusEvent<HTMLSelectElement>) => {
						formik.setFieldValue('feedDisplayPref', e.target.value);
						formik.handleSubmit();
						setIsFormikDirty(true);
					}}
					disabled={isDisabled}>
					<Options list={FEED_DISPLAY_SELECT_OPTIONS} />
				</Select>
			</div>
		</div>

		{showField?.loop_video && (
			<div className='row mb-3 align-items-center'>
				<div className='col'>
					<h5 className='form-label'>Loop Video</h5>
					<p className='mb-0 small text-gray-600'>
						Replay until a different video is selected
					</p>
				</div>
				<div className='col-auto'>
					<Checks
						id='loopVideo'
						type='switch'
						onChange={(e: any) => {
							formik.setFieldValue('loopVideo', e.target.checked);
							formik.handleSubmit();
							setIsFormikDirty(true);
						}}
						checked={formik.values.loopVideo}
						className='w-40px h-24px cursor-pointer'
						disabled={isDisabled}
					/>
				</div>
			</div>
		)}
	</>
);

export default MediaPlaySection;
