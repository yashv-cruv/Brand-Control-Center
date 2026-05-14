import { useState } from 'react';
import { FormikProps } from 'formik';
import classNames from 'classnames';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import Icon from '@components/icon/Icon';
import Label from '@components/bootstrap/forms/Label';
import CustomSelect from '@components/CustomSelect';
import { countries } from '@common/data/countries';
import { TFormFieldConfig } from './types';

interface IRenderFormField {
	config: TFormFieldConfig;
	formik: FormikProps<{ [key: string]: any }>;
	isInDrawer?: boolean;
	className?: string;
}

const RenderFormField = ({
	config,
	formik,
	isInDrawer = false,
	className = '',
}: IRenderFormField) => {
	const { id, label, isRequired, info, placeholder, type, additionalLabel } = config;
	const [showText, setShowText] = useState('');

	if (type === 'password') {
		return (
			<div className={`position-relative ${className} ${isInDrawer ? 'col-12' : 'col-6'}`}>
				<Icon
					icon='RemoveRedEye'
					className={classNames('eye-icon', {
						'text-primary': showText,
						'text-body-tertiary': !showText,
					})}
					size='2x'
					forceFamily='material'
					onClick={() => setShowText((prev) => (prev === id ? '' : id))}
				/>
				<FormGroup label={label} isRequired={isRequired} tooltipText={info?.tooltip}>
					<Input
						id={id}
						type={showText ? 'text' : 'password'}
						onChange={formik.handleChange}
						onBlur={formik.handleBlur}
						value={formik.values[id]}
						isValid={formik.isValid}
						isTouched={formik.touched[id] as boolean}
						invalidFeedback={formik.errors[id] as string}
						placeholder={placeholder}
						className='padding-right-40'
						autoComplete='new-password'
					/>
				</FormGroup>

				{additionalLabel && <small className='text-muted m-0 '>{additionalLabel}</small>}
			</div>
		);
	}

	if (type === 'phoneNumber') {
		return (
			<FormGroup
				className={`${className} ${isInDrawer ? 'col-12' : 'col-6'}`}
				label={label}
				isRequired>
				<Input
					id={id}
					onChange={formik.handleChange}
					onBlur={formik.handleBlur}
					value={formik.values[id]}
					isValid={formik.isValid}
					isTouched={formik.touched[id] as boolean}
					invalidFeedback={formik.errors[id] as string}
					placeholder={placeholder}
					component='NumberFormat'
					// @ts-ignore
					allowNegative={false}
					decimalScale={0}
					thousandSeparator={false}
					maxLength={16}
				/>
			</FormGroup>
		);
	}

	if (type === 'country') {
		return (
			<div className={`form-group ${className} ${isInDrawer ? 'col-12' : 'col-6'}`}>
				<Label htmlFor={id}>
					{label}
					{isRequired && <span className='text-danger'> *</span>}
				</Label>
				<CustomSelect
					options={countries.map((item) => ({
						value: item.country,
						label: item.country,
					}))}
					placeholder={placeholder}
					value={formik.values[id]}
					onChange={(value) => formik.setFieldValue(id, value)}
					onBlur={() => formik.setFieldTouched(id, true)}
					invalidFeedback={formik.touched[id] ? formik.errors[id] : ''}
				/>
			</div>
		);
	}

	return (
		<div className={`${className} ${isInDrawer ? 'col-12' : 'col-6'}`}>
			<FormGroup id={id} label={label} isRequired={isRequired} tooltipText={info?.tooltip}>
				<Input
					onChange={formik.handleChange}
					onBlur={formik.handleBlur}
					value={formik.values[id]}
					isValid={formik.isValid}
					isTouched={formik.touched[id] as boolean}
					invalidFeedback={formik.errors[id] as string}
					placeholder={placeholder}
					autoComplete='new-password'
				/>
			</FormGroup>
			{additionalLabel && <small className='text-muted m-0 '>{additionalLabel}</small>}
		</div>
	);
};

export default RenderFormField;
