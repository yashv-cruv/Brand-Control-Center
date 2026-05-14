import React from 'react';
import { Field } from 'formik';
import { sanitizeInput } from '@components/bootstrap/utils';

const SanitizedInputField = ({ name, ...props }: { name: string; [key: string]: any }) => (
	<Field name={name}>
		{({ field, form }: any) => (
			<input
				{...field}
				{...props}
				value={sanitizeInput(field.value)}
				onChange={(e) => {
					const sanitizedValue = sanitizeInput(e.target.value);
					form.setFieldValue(name, sanitizedValue);
				}}
			/>
		)}
	</Field>
);

export default SanitizedInputField;
