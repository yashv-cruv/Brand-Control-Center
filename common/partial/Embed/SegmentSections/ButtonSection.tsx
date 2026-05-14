import React, { FC } from 'react';
import { FormikProps } from 'formik';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Checks from '@components/bootstrap/forms/Checks';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import { SegmentFormValues, ShowFieldSchema } from '../type';

interface ButtonSectionProps {
	formik: FormikProps<SegmentFormValues>;
	showField: ShowFieldSchema;
	setIsFormikDirty: (status: boolean) => void;
	isDisabled?: boolean;
}

const ButtonSection: FC<ButtonSectionProps> = ({
	formik,
	showField,
	setIsFormikDirty,
	isDisabled,
}) => (
	<>
		{showField?.button && (
			<div className='row align-items-center'>
				<div className='col'>
					<h5 className='form-label'>Button</h5>
					<p className='mb-0 small text-gray-600'>Show or hide button</p>
				</div>
				<div className='col-auto'>
					<Checks
						id='checkedHideButton'
						type='switch'
						onChange={async (e: any) => {
							const isChecked = e.target.checked;
							formik.setFieldValue('checkedHideButton', isChecked);
							// onToggleChange(isChecked);

							if (!isChecked) {
								// formik.handleSubmit();
								formik.setFieldValue('buttonText', '');
								formik.setFieldValue('buttonURL', '');
							}
							await formik.validateForm();
							formik.handleSubmit();
							setIsFormikDirty(true);
						}}
						checked={formik.values.checkedHideButton}
						className='w-40px h-24px cursor-pointer'
						disabled={isDisabled}
					/>
				</div>
			</div>
		)}
		{formik.values.checkedHideButton && (
			<div className='row'>
				<div className='col-12'>
					<div className='row align-items-center margin-top-24 margin-bottom-24'>
						<div className='col'>
							<h5 className='form-label mb-0'>Button Color</h5>
						</div>
						<div className='col-auto d-flex gap-2'>
							{/* Color Picker */}
							<div className='border-radius-12 border-gray-300'>
								<Input
									className='border-radius-12 p-0 border-0 shadow-none w-36px h-36px'
									name='buttonColor'
									type='color'
									value={formik.values.buttonColor || '#023F9A'}
									onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
										const colorValue = e.target.value;
										if (/^#[0-9A-Fa-f]{0,6}$/.test(colorValue)) {
											formik.setFieldValue('buttonColor', `${colorValue}`);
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
									name='buttonColor'
									placeholder='HEX Code'
									aria-label='colorCode'
									autoComplete='colorCode'
									ariaDescribedby='colorCode'
									value={formik.values.buttonColor?.replace('#', '') || ''}
									onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
										// eslint-disable-next-line prefer-const
										let hexValue = e.target.value
											.replace(/[^a-fA-F0-9]/g, '')
											.slice(0, 6);
										formik.setFieldValue('buttonColor', `#${hexValue}`);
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
				</div>
				<div className='col-12'>
					<FormGroup
						id='buttonText'
						label='Button Text'
						currentCharLength={formik.values?.buttonText?.length}
						charLength={24}
						isRequired>
						<Input
							type='text'
							name='buttonText'
							onChange={(e) => {
								formik.handleChange(e);
							}}
							onBlur={() => {
								formik.handleSubmit();
								setIsFormikDirty(true);
							}}
							value={formik.values.buttonText}
							isValid={formik.touched.buttonText && !formik.errors.buttonText}
							isTouched={formik.touched.buttonText}
							invalidFeedback={formik.errors.buttonText}
							placeholder='Enter Text'
							disabled={isDisabled}
						/>
					</FormGroup>
				</div>

				<div className='col-12 margin-top-24 margin-bottom-24'>
					<div className='row align-items-center'>
						<div className='col'>
							<h5 className='form-label mb-0'>Button Text Color</h5>
						</div>
						<div className='col-auto d-flex gap-2'>
							{/* Color Picker */}
							<div className='border-radius-12 border-gray-300'>
								<Input
									className='border-radius-12 p-0 border-0 shadow-none w-36px h-36px'
									name='buttonTextColor'
									type='color'
									value={formik.values.buttonTextColor || '#023F9A'}
									onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
										const colorValue = e.target.value;
										if (/^#[0-9A-Fa-f]{0,6}$/.test(colorValue)) {
											formik.setFieldValue(
												'buttonTextColor',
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
									name='buttonTextColor'
									placeholder='HEX Code'
									aria-label='colorCode'
									autoComplete='colorCode'
									ariaDescribedby='colorCode'
									value={formik.values.buttonTextColor?.replace('#', '') || ''}
									onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
										// eslint-disable-next-line prefer-const
										let hexValue = e.target.value
											.replace(/[^a-fA-F0-9]/g, '')
											.slice(0, 6);
										formik.setFieldValue('buttonTextColor', `#${hexValue}`);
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
				</div>
				<div className='col-12 mb-4'>
					<FormGroup id='buttonURL' label='Button URL' isRequired>
						<Input
							type='text'
							name='buttonURL'
							onChange={(e) => {
								formik.handleChange(e);
							}}
							onBlur={() => {
								formik.handleSubmit();
								setIsFormikDirty(true);
							}}
							value={formik.values.buttonURL}
							isValid={formik.touched.buttonURL && !formik.errors.buttonURL}
							isTouched={formik.touched.buttonURL}
							invalidFeedback={formik.errors.buttonURL}
							placeholder='Enter URL'
							disabled={isDisabled}
						/>
					</FormGroup>
					<small className='text-gray-600'>
						Users will be redirected to this page on clicking the button.
					</small>
				</div>
			</div>
		)}
		<div className='col-12 mb-3'>
			<hr className='text-gray-300 opacity-100' />
		</div>
	</>
);

export default ButtonSection;
