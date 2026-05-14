import React, { FC } from 'react';
import { FormikProps } from 'formik';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import { COLORS } from '@styles/colors';
import { SegmentFormValues, ShowFieldSchema } from '../type';

interface TitleSectionProps {
	formik: FormikProps<SegmentFormValues>;
	showField: ShowFieldSchema;
	setIsFormikDirty: (status: boolean) => void;
	isDisabled?: boolean;
}

const isValidHex = (color: string) => /^#[0-9A-Fa-f]{6}$/.test(color);

const TitleSection: FC<TitleSectionProps> = ({
	formik,
	showField,
	setIsFormikDirty,
	isDisabled,
}) => {
	return (
		<>
			{showField?.heading && (
				<div className='row mb-4'>
					<div className='col-12 mb-4'>
						<h5 className='fw-semibold text-gray-800 mb-0'>Title</h5>
					</div>
					<div className='col-12'>
						<FormGroup
							id='headline'
							label='Headline'
							currentCharLength={formik.values?.headline?.length}
							charLength={50}>
							<Input
								type='text'
								name='headline'
								onChange={(e) => {
									formik.handleChange(e);
								}}
								onBlur={() => {
									formik.handleSubmit();
									setIsFormikDirty(true);
								}}
								value={formik.values.headline}
								isValid={formik.touched.headline && !formik.errors.headline}
								isTouched={formik.touched.headline}
								invalidFeedback={formik.errors.headline}
								validFeedback='Looks good!'
								placeholder='Enter Headline'
								disabled={isDisabled}
							/>
						</FormGroup>
					</div>
				</div>
			)}
			{showField?.heading_text_color && (
				<div className='row align-items-center margin-top-24 margin-bottom-24'>
					<div className='col'>
						<h5 className='form-label mb-0'>Headline Text Color</h5>
					</div>
					<div className='col-auto d-flex gap-2'>
						{/* Color Picker */}
						<div className='border-radius-12 border-gray-300'>
							<Input
								className='border-radius-12 p-0 border-0 shadow-none w-36px h-36px'
								name='headingTextColor'
								type='color'
								value={formik.values.headingTextColor || '#212529'}
								onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
									const colorValue = e.target.value;
									if (isValidHex(colorValue)) {
										formik.setFieldValue('headingTextColor', `${colorValue}`);
										formik.handleSubmit();
										setIsFormikDirty(true);
									}
								}}
								disabled={isDisabled}
							/>
						</div>
						{/* HEX Input */}
						<InputGroup style={{ maxWidth: 130 }}>
							<InputGroupText id='colorCode'>#</InputGroupText>
							<Input
								id='colorCode'
								name='headingTextColor'
								placeholder='HEX Code'
								aria-label='colorCode'
								autoComplete='colorCode'
								ariaDescribedby='colorCode'
								value={formik.values.headingTextColor?.replace('#', '') || ''}
								onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
									// eslint-disable-next-line prefer-const
									let hexValue = e.target.value
										.replace(/[^a-fA-F0-9]/g, '')
										.slice(0, 6);
									formik.setFieldValue('headingTextColor', `#${hexValue}`);
								}}
								onBlur={() => {
									formik.handleSubmit();
									setIsFormikDirty(true);
								}}
								disabled={isDisabled}
							/>
						</InputGroup>
					</div>
				</div>
			)}

			{showField?.sub_heading && (
				<div className='row mb-4'>
					<div className='col-12'>
						<FormGroup
							id='subHeadline'
							label='Sub Headline'
							currentCharLength={formik.values?.subHeadline?.length}
							charLength={50}>
							<Input
								type='text'
								name='subHeadline'
								onChange={(e) => {
									formik.handleChange(e);
								}}
								onBlur={() => {
									formik.handleSubmit();
									setIsFormikDirty(true);
								}}
								value={formik.values.subHeadline}
								isValid={formik.touched.subHeadline && !formik.errors.subHeadline}
								isTouched={formik.touched.subHeadline}
								invalidFeedback={formik.errors.subHeadline}
								validFeedback='Looks good!'
								placeholder='Enter Sub Headline'
								disabled={isDisabled}
							/>
						</FormGroup>
					</div>
				</div>
			)}

			{showField?.sub_heading_text_color && (
				<div className='row align-items-center margin-top-24 margin-bottom-24'>
					<div className='col'>
						<h5 className='form-label mb-0'>Sub Headline Text Color</h5>
					</div>
					<div className='col-auto d-flex gap-2'>
						{/* Color Picker */}
						<div className='border-radius-12 border-gray-300'>
							<Input
								className='border-radius-12 p-0 border-0 shadow-none w-36px h-36px'
								name='subHeadingTextColor'
								type='color'
								value={formik.values.subHeadingTextColor || COLORS.gray600}
								onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
									const colorValue = e.target.value;
									if (isValidHex(colorValue)) {
										formik.setFieldValue(
											'subHeadingTextColor',
											`${colorValue}`,
										);
										formik.handleSubmit();
										setIsFormikDirty(true);
									}
								}}
								disabled={isDisabled}
							/>
						</div>
						{/* HEX Input */}
						<InputGroup style={{ maxWidth: 130 }}>
							<InputGroupText id='colorCode'>#</InputGroupText>
							<Input
								id='colorCode'
								name='subHeadingTextColor'
								placeholder='HEX Code'
								aria-label='colorCode'
								autoComplete='colorCode'
								ariaDescribedby='colorCode'
								value={formik.values.subHeadingTextColor?.replace('#', '') || ''}
								onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
									// eslint-disable-next-line prefer-const
									let hexValue = e.target.value
										.replace(/[^a-fA-F0-9]/g, '')
										.slice(0, 6);
									formik.setFieldValue('subHeadingTextColor', `#${hexValue}`);
								}}
								onBlur={() => {
									formik.handleSubmit();
									setIsFormikDirty(true);
								}}
								disabled={isDisabled}
							/>
						</InputGroup>
					</div>
				</div>
			)}
		</>
	);
};

export default TitleSection;
