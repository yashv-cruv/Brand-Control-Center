'use client';

import React, { HTMLAttributes, useMemo } from 'react';
import classNames from 'classnames';
import { FieldArray, useFormikContext } from 'formik';
import Button from '@components/bootstrap/Button';
import { hasPermission } from '@common/function/permissionUtils';
import { DraggableList } from '@components/DraggableList';
import { SectionItem } from './SectionItem';
import { StyleFormValues } from './types';

interface SectionListProps extends HTMLAttributes<HTMLDivElement> {
	index: number;
	onDeleteSection: (payload: { title: string; id: string; index: number }) => void;
}

export const SectionList: React.FC<SectionListProps> = ({
	index,
	onDeleteSection,
	...restProps
}) => {
	const { values, errors, setFieldValue } = useFormikContext<StyleFormValues>();

	const fieldName = `styles[${index}].sections`;
	const sectionsLength = values?.styles?.[index]?.sections?.length;
	const sectionLimitExceeds = useMemo(() => sectionsLength >= 10, [sectionsLength]);

	const isAddSectionBtnDisabled =
		// @ts-ignore
		sectionLimitExceeds || errors?.styles?.[index]?.sections?.length > 0;

	const hasSectionWithAtTitle = useMemo(
		() =>
			values?.styles?.[index]?.sections.some(
				(section) => section?.title?.trim().startsWith('@'),
			),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[values?.styles?.[index]?.sections],
	);

	const sections = values?.styles?.[index]?.sections ?? [];

	const hasSectionWithAtField = sections.some((section) => {
		const fieldsToCheck = [
			section?.title,
			section?.sub_title,
			section?.cover,
			section?.thumbnail,
		];
		return fieldsToCheck.some((field) => field?.trim().startsWith('@'));
	});

	return (
		<div {...restProps} className={classNames('placement-section')}>
			<FieldArray name={fieldName}>
				{({ push, remove }) => (
					<>
						<DraggableList
							items={values?.styles?.[index]?.sections}
							onChange={(newItems) => {
								const itemsWithPosition = newItems.map((item, idx) => ({
									...item,
									position: idx + 1,
								}));
								setFieldValue(fieldName, itemsWithPosition);
							}}
							renderItem={(_, childIndex, isDragging) => (
								<SectionItem
									className={`mb-3 ${
										isDragging ? 'border-primary' : 'border-gray-300'
									}`}
									parentIndex={index}
									index={childIndex}
									key={index}
									onDeleteSection={() => {
										const sectionId =
											values?.styles?.[index]?.sections?.[childIndex]?._id;
										const title =
											values?.styles?.[index]?.sections?.[childIndex]?.title;
										if (sectionId) {
											onDeleteSection({ title, id: sectionId, index });
										} else {
											remove(childIndex);
										}
									}}
								/>
							)}
						/>
						<Button
							icon='Add'
							color='primary'
							isLink
							isDisable={
								isAddSectionBtnDisabled ||
								hasSectionWithAtField ||
								!hasPermission('placement', ['edit', 'create'], true) ||
								hasSectionWithAtTitle
							}
							onClick={() =>
								push({
									title: '',
									metaDescription: '',
									position: sectionsLength + 1,
								})
							}>
							Add Section
						</Button>
					</>
				)}
			</FieldArray>
		</div>
	);
};
