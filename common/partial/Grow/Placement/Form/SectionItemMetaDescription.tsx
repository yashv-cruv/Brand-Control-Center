import React, { useState } from 'react';
import { useFormikContext } from 'formik';
import FormGroup from '@components/bootstrap/forms/FormGroup';
import Textarea from '@components/bootstrap/forms/Textarea';
import Button from '@components/bootstrap/Button';
import Tooltips from '@components/bootstrap/Tooltips';
import { hasPermission } from '@common/function/permissionUtils';
import Icon from '@components/icon/Icon';
import { StyleFormValues } from './types';

interface SectionItemMetaDescriptionProps {
	parentIndex: number;
	index: number;
	disabled?: boolean;
}

export const SectionItemMetaDescription: React.FC<SectionItemMetaDescriptionProps> = ({
	parentIndex,
	index,
	disabled,
}) => {
	const { values, isValid, touched, errors, handleChange } = useFormikContext<StyleFormValues>();

	const [showMetaDescription, setShowMetaDescription] = useState(
		values.styles[parentIndex]?.sections?.[index]?.metaDescription || false,
	);

	if (!showMetaDescription) {
		return (
			<Button
				icon='Add'
				color='primary'
				isLink
				className='width-fit-content'
				isDisable={!hasPermission('onsite', ['edit', 'create'], true)}
				onClick={() => setShowMetaDescription(true)}>
				Add Meta Description
				<Tooltips
					title='Meta description is recommended to improve the accuracy of video curation'
					className='my-2'>
					<Icon icon='InfoOutline' className='mb-1 ms-1 text-gray-600' size='lg' />
				</Tooltips>
			</Button>
		);
	}

	return (
		<FormGroup
			label='Meta Description'
			tooltipText='Meta description is not visible to user but to improve the accuracy of video curation.'
			className='ms-4'>
			<Textarea
				rows={3}
				placeholder='Enter Meta Description'
				id={`styles[${parentIndex}]sections[${index}].metaDescription`}
				isValid={isValid}
				value={values.styles[parentIndex].sections?.[index]?.metaDescription}
				isTouched={touched?.styles?.[parentIndex].sections?.[index]?.metaDescription}
				disabled={disabled}
				// @ts-ignore
				invalidFeedback={errors?.styles?.[parentIndex]?.sections?.[index]?.metaDescription}
				// @ts-ignore
				maxLength={5000}
				onChange={handleChange}
			/>
		</FormGroup>
	);
};
