'use client';

import React, { HTMLAttributes } from 'react';
import { useFormikContext } from 'formik';
import Checks, { ChecksGroup } from '@components/bootstrap/forms/Checks';
import { StyleFormValues } from './types';

interface SubtitleToggleProps extends HTMLAttributes<HTMLDivElement> {
	disabled?: boolean;
	index: number;
}

export const SubtitleToggle: React.FC<SubtitleToggleProps> = ({
	index,
	disabled,
	className,
	...restProps
}) => {
	const { values, touched, handleChange } = useFormikContext<StyleFormValues>();

	return (
		<ChecksGroup className={`d-flex align-items-center gap-2 ${className}`} {...restProps}>
			<Checks
				id={`styles[${index}].subTitleToggle`}
				type='switch'
				onChange={handleChange}
				checked={values?.styles?.[index]?.subTitleToggle}
				isTouched={touched?.styles?.[index]?.subTitleToggle}
				disabled={disabled}
				className='w-40px h-24px cursor-pointer'
			/>
			<span className='text-gray-900 fw-medium'>Add Subtitle</span>
		</ChecksGroup>
	);
};
