'use client';

import { HTMLAttributes } from 'react';
import { useFormikContext } from 'formik';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Input from '@components/bootstrap/forms/Input';
import { StyleFormValues } from './types';

interface TitleInputProps extends HTMLAttributes<HTMLElement> {
	index: number;
	inputProps?: HTMLAttributes<HTMLInputElement>;
}

export const TitleInput = ({ index, inputProps, ...restProps }: TitleInputProps) => {
	const { values, isValid, touched, errors, handleChange } = useFormikContext<StyleFormValues>();

	return (
		<FormGroup
			label='Style Title'
			currentCharLength={values.styles?.[index]?.title?.length}
			charLength={50}
			isRequired
			{...restProps}>
			<Input
				type='text'
				id={`styles[${index}].title`}
				onChange={handleChange}
				value={values.styles?.[index]?.title}
				isValid={isValid}
				isTouched={touched.styles?.[index]?.title}
				// @ts-ignore
				invalidFeedback={errors.styles?.[index]?.title}
				isValidMessage
				placeholder='Enter Title'
				{...inputProps}
			/>
		</FormGroup>
	);
};
