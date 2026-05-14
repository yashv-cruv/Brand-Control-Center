'use client';

import React, { FC, HTMLAttributes, useEffect } from 'react';
import { useFormikContext } from 'formik';
import Card, { CardBody, CardHeader, CardLabel, CardTitle } from '@components/bootstrap/Card';
import { useCategoryStore } from '@common/partial/OnboardSteps/BrandCategories/store';
import { Dropdown, Option } from './DropDown';
import ContentRestriction from './SegmentOptions/ContentRestriction';
import ContentMapping from './SegmentOptions/ContentMapping';
import { TConsumerData } from './types';
import Categories from './SegmentOptions/Categories';
import { StyleFormValues } from './Form/types';

interface IStyleOptions {
	index: number;
	consumerData: TConsumerData[];
	// defaultConsumerIds: string[];
	selectedConsumer: (option: Option | Option[]) => void;
	categories: any;
	onResponse: () => void;
	consumerError: boolean;
	categoriesError: boolean;
	fetchCategories: boolean;
	onDirtyCat: (status: boolean) => void;
}

const Divider = ({ className, ...restProps }: HTMLAttributes<HTMLDivElement>) => {
	return (
		<div className={`col-12 pe-0 ${className}`} {...restProps}>
			<hr className='text-gray-300 opacity-100' />
		</div>
	);
};

const StyleOptions: FC<IStyleOptions> = ({
	index,
	consumerData,
	selectedConsumer,
	// defaultConsumerIds,
	categories,
	onResponse,
	consumerError,
	categoriesError,
	fetchCategories,
	onDirtyCat,
}) => {
	const { values, setFieldValue, setFieldTouched } = useFormikContext<StyleFormValues>();
	const CONSUMER_OPTIONS = consumerData?.map(({ _id, title }) => ({
		id: _id,
		label: title,
	}));

	const { selectedCategoryWithIds } = useCategoryStore();

	useEffect(() => {
		const normalizeCategories = (category: any[]) => {
			if (!category) return [];
			return category.map((cat) => ({
				id: cat.category_id ?? cat.entity_id,
				category: cat.category,
				selected: cat.categoryChecked ?? cat.selected ?? false,
				topics:
					cat.topics?.map((t: any) => ({
						id: t.topic_id,
						topic: t.topic,
						selected: t.topicChecked ?? t.selected ?? false,
						keywords:
							t.keywords?.map((k: any) => ({
								id: k.keyword_id,
								keyword: k.keyword,
								selected: k.keywordChecked ?? k.selected ?? false,
							})) ?? [],
					})) ?? [],
			}));
		};

		const areArraysDifferent = (arr1: any[], arr2: any[]) => {
			const normalized1 = normalizeCategories(arr1);
			const normalized2 = normalizeCategories(arr2);
			return JSON.stringify(normalized1) !== JSON.stringify(normalized2);
		};

		// @ts-ignore
		onDirtyCat(areArraysDifferent(values.styles[index]?.categories, selectedCategoryWithIds));

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [selectedCategoryWithIds, index, values.styles]);

	return (
		<Card stretch className='rounded-0 m-0 h-100 shadow-none'>
			<CardHeader className='bg-transparent'>
				<CardLabel>
					<CardTitle tag='h5' className='fw-semibold text-gray-800 mb-0'>
						Style Personalization
					</CardTitle>
				</CardLabel>
			</CardHeader>
			<CardBody isScrollable className='py-0'>
				<div className='row'>
					<div className='col-12 pe-0'>
						<p className='mb-2 text-gray-800'>
							Map to Consumer Journey
							<span className='text-danger ms-1'>*</span>
						</p>
					</div>
					<div className='col-12 pe-0'>
						<Dropdown
							options={CONSUMER_OPTIONS}
							placeholderLabel='Select a Consumer Journey'
							withCheckbox
							onSelect={(selected) => {
								selectedConsumer(selected);
								const ids = Array.isArray(selected)
									? selected.map((s) => s.id)
									: [selected.id];
								setFieldValue(`styles[${index}].consumerJourney`, ids);
								setFieldTouched(`styles[${index}].consumerJourney`, true);
							}}
							defaultValue={values.styles[index].consumerJourney}
							error={consumerError}
						/>
					</div>
					<Divider />
					<div className='col-12 pe-0 mb-3'>
						<Categories
							categories={categories}
							onResponse={onResponse}
							fetchCategories={fetchCategories}
							error={categoriesError}
						/>
					</div>
					<Divider />
					<div className='col-12 pe-0'>
						<ContentRestriction index={index} />
					</div>
					<Divider />
					<div className='col-12 pe-0'>
						<ContentMapping index={index} />
					</div>
				</div>
			</CardBody>
		</Card>
	);
};

export default StyleOptions;
