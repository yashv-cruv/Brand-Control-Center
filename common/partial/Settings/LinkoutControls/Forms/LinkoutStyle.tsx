'use client';

import { getIn, useFormikContext } from 'formik';
import Checks from '@components/bootstrap/forms/Checks';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import InputGroup, { InputGroupText } from '@components/bootstrap/forms/InputGroup';
import { ColorPickerInput } from '@components/ColorPickerInput';
import Input from '@components/bootstrap/forms/Input';
import Alert from '@components/bootstrap/Alert';
import Icon from '@components/icon/Icon';
import SectionHeader from '../SectionHeader';
import { TFormData } from '../types';

const CTAPreview = ({
	buttonText = 'Button Text here',
	buttonColor = '#0645FF',
	textColor = '#FFFFFF',
	cornerRadius = 8,
	showArrowIcon = true,
}: {
	buttonText?: string;
	buttonColor?: string;
	textColor?: string;
	cornerRadius?: number;
	showArrowIcon?: boolean;
}) => (
	<div className='d-flex justify-content-center mb-4 w-100 bg-blue-200 border-radius-8 p-3'>
		<div
			className={`d-flex align-items-center px-4 py-2 fw-medium ${
				showArrowIcon ? 'justify-content-between' : 'justify-content-center'
			}`}
			style={{
				backgroundColor: buttonColor,
				color: textColor,
				borderRadius: `${cornerRadius}px`,
				minHeight: '40px',
				fontSize: '14px',
				minWidth: '200px',
				maxWidth: '300px',
				width: 'auto',
			}}>
			<span
				style={{
					flex: showArrowIcon ? '1' : 'none',
					textAlign: showArrowIcon ? 'left' : 'center',
				}}>
				{buttonText}
			</span>
			{showArrowIcon && (
				<svg width='16' height='16' viewBox='0 0 16 16' fill='none'>
					<path
						d='M6 12L10 8L6 4'
						stroke='currentColor'
						strokeWidth='2'
						strokeLinecap='round'
						strokeLinejoin='round'
					/>
				</svg>
			)}
		</div>
	</div>
);

const LinkStyle = ({ fieldName }: { fieldName: string }) => {
	const { values, setFieldValue } = useFormikContext<TFormData>();

	// Synchronize style changes across both environments
	const handleStyleChange = (field: string, value: any) => {
		setFieldValue(`environments.web.style.${field}`, value);
		setFieldValue(`environments.app.style.${field}`, value);
	};

	const handleSyncedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const fieldParts = e.target.name.split('.');
		const styleField = fieldParts[fieldParts.length - 1];
		const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
		handleStyleChange(styleField, value);
	};

	return (
		<>
			<SectionHeader
				title='Customize Link out button'
				subTitle='Select text and button color for your link out to show on your embed environment'
			/>

			<div className='col-12'>
				<Alert className='border-radius-8 small bg-l10-warning d-flex align-items-start gap-2 flex-nowrap border border-warning-subtle border-1 fw-medium text-gray-700 py-2'>
					<Icon icon='Info' color='warning' className='flex-shrink-0 fs-4' />
					Changing this setting will update the selection across all platforms.
				</Alert>
			</div>

			<div className='col-12'>
				<div className='row g-3'>
					{/* CTA Preview */}
					<div className='col-12'>
						<CTAPreview
							buttonText={
								(getIn(values, `${fieldName}.style.button_text`) as string) ||
								'Button Text here'
							}
							buttonColor={
								(getIn(values, `${fieldName}.style.button_color`) as string) ||
								'#0645FF'
							}
							textColor={
								(getIn(values, `${fieldName}.style.button_text_color`) as string) ||
								'#FFFFFF'
							}
							cornerRadius={
								Number(getIn(values, `${fieldName}.style.corner_radius`)) || 8
							}
							showArrowIcon={getIn(values, `${fieldName}.style.show_arrow`) !== false}
						/>
					</div>
					<div className='col-12'>
						<div className='d-flex align-items-center justify-content-between gap-1'>
							<label
								htmlFor={`${fieldName}.style.show_arrow`}
								className='d-flex flex-column gap-2'>
								<span className='fw-medium'>Add Arrow Icon</span>
							</label>
							<Checks
								id={`${fieldName}.style.show_arrow`}
								type='switch'
								value='1'
								onChange={handleSyncedChange}
								checked={getIn(values, `${fieldName}.style.show_arrow`)}
								className='w-40px h-24px'
							/>
						</div>
					</div>

					<div className='col-12'>
						<div className='d-flex align-items-center justify-content-between gap-1'>
							<label htmlFor='linkDelay1' className='d-flex flex-column gap-2'>
								<span className='fw-medium'>Corner Radius</span>
							</label>
							<FormGroup style={{ maxWidth: 120 }}>
								<InputGroup>
									<Input
										id={`${fieldName}.style.corner_radius`}
										name={`${fieldName}.style.corner_radius`}
										placeholder='20'
										aria-label='Corner Radius'
										onChange={(e: any) => {
											const { value } = e.target;
											handleStyleChange('corner_radius', value);
										}}
										value={getIn(values, `${fieldName}.style.corner_radius`)}
										component='NumberFormat'
										// @ts-ignore
										allowNegative={false}
										decimalScale={0}
									/>
									<InputGroupText className='text-gray-500 px-3'>
										px
									</InputGroupText>
								</InputGroup>
							</FormGroup>
						</div>
					</div>

					<div className='col-12'>
						<div className='d-flex align-items-center justify-content-between gap-1'>
							<label htmlFor='button-color' className='d-flex flex-column gap-2'>
								<span className='fw-medium'>Button Color</span>
							</label>
							<div style={{ maxWidth: '160px' }}>
								<ColorPickerInput
									value={getIn(values, `${fieldName}.style.button_color`)}
									setValue={(value) => handleStyleChange('button_color', value)}
								/>
							</div>
						</div>
					</div>

					<div className='col-12'>
						<div className='d-flex align-items-center justify-content-between gap-1'>
							<label htmlFor='button-text-color' className='d-flex flex-column gap-2'>
								<span className='fw-medium'>Button Text Color</span>
							</label>
							<div style={{ maxWidth: '160px' }}>
								<ColorPickerInput
									value={getIn(values, `${fieldName}.style.button_text_color`)}
									setValue={(value) =>
										handleStyleChange('button_text_color', value)
									}
								/>
							</div>
						</div>
					</div>
				</div>
			</div>
		</>
	);
};

export { LinkStyle };
