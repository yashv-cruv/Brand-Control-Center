import React, { FC } from 'react';
import Select from '@components/bootstrap/forms/Select';
import Checks from '@components/bootstrap/forms/Checks';
import { Options } from '@components/bootstrap/Option';
import { FormikProps } from 'formik';
import { SegmentFormValues, ShowFieldSchema } from '../type';

interface LinksSectionProps {
	formik: FormikProps<SegmentFormValues>;
	showField: ShowFieldSchema;
	setIsFormikDirty: (status: boolean) => void;
	isDisabled?: boolean;
}

const SELECT_OPTIONS = [
	{ value: 'outside', label: 'Outside' },
	{ value: 'overlay', label: 'Overlay' },
];
const LinksSection: FC<LinksSectionProps> = ({
	formik,
	showField,
	setIsFormikDirty,
	isDisabled,
}) => (
	<>
		{(showField?.show_links || showField?.position_link) && (
			<div className='row mb-4'>
				<div className='col-12 mb-3'>
					<hr className='text-gray-300 opacity-100' />
				</div>
				<div className='col-12'>
					<h5 className='fw-semibold text-gray-800'>Links</h5>
				</div>
			</div>
		)}
		{showField?.show_links && (
			<div className='row mb-4 align-items-center'>
				<div className='col'>
					<h5 className='form-label'>Show Links</h5>
					<p className='mb-0 small text-gray-600'>Show links added to videos</p>
				</div>
				<div className='col-auto'>
					<Checks
						id='showLinks'
						type='switch'
						onChange={(e: any) => {
							formik.setFieldValue('showLinks', e.target.checked);
							formik.handleSubmit();
							setIsFormikDirty(true);
						}}
						checked={formik.values.showLinks}
						className='w-40px h-24px cursor-pointer'
						disabled={isDisabled}
					/>
				</div>
			</div>
		)}
		{showField?.position_link && formik.values.showLinks && (
			<div className='row mb-3 align-items-center'>
				<div className='col'>
					<h5 className='form-label'>Position</h5>
					<p className='mb-0 small text-gray-600'>
						Overlay links on top of the video or place them outside the video frame
					</p>
				</div>
				<div className='col-6'>
					<Select
						id='linkPosition'
						ariaLabel='Link Position'
						value={formik.values.linkPosition}
						disabled={isDisabled}
						onChange={(e: React.FocusEvent<HTMLSelectElement>) => {
							formik.setFieldValue('linkPosition', e.target.value);
							formik.handleSubmit();
							setIsFormikDirty(true);
						}}>
						<Options list={SELECT_OPTIONS} />
					</Select>
				</div>
			</div>
		)}
	</>
);

export default LinksSection;
