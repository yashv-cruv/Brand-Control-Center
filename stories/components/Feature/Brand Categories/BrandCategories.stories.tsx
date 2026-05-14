import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import BrandCategoriesComponent from '@common/partial/OnboardSteps/BrandCategories/Categories';
import { useCategoryStore } from '@common/partial/OnboardSteps/BrandCategories/store';
import { Frame } from '../../../_utils';

const meta: Meta<typeof BrandCategoriesComponent> = {
	title: 'Components/Feature/Brand Categories/BrandCategories',
	component: BrandCategoriesComponent,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj<typeof BrandCategoriesComponent>;

// ── Mock data factory ─────────────────────────────────────────────────────────

type MockKeyword = { keyword_id: string; keyword: string; keywordChecked?: boolean };
type MockTopic = {
	topic_id: string;
	topic: string;
	topicChecked: boolean;
	keywords: MockKeyword[];
};
type MockCategory = {
	category_id: string;
	category: string;
	categoryChecked: boolean;
	categoryIndeterminate?: boolean;
	topics: MockTopic[];
};

const makeKeyword = (id: string, label: string, checked = true): MockKeyword => ({
	keyword_id: id,
	keyword: label,
	keywordChecked: checked,
});

const makeTopic = (
	id: string,
	label: string,
	checked = true,
	keywords: MockKeyword[] = [],
): MockTopic => ({ topic_id: id, topic: label, topicChecked: checked, keywords });

const makeCategory = (
	id: string,
	label: string,
	checked = true,
	topics: MockTopic[] = [],
): MockCategory => ({
	category_id: id,
	category: label,
	categoryChecked: checked,
	categoryIndeterminate: false,
	topics,
});

// ── Shared datasets ───────────────────────────────────────────────────────────

const CATEGORIES: MockCategory[] = [
	makeCategory('cat-1', 'Technology', true, [
		makeTopic('t-1-1', 'Artificial Intelligence', true, [
			makeKeyword('k-1', 'Machine Learning'),
			makeKeyword('k-2', 'Neural Networks'),
			makeKeyword('k-3', 'ChatGPT'),
		]),
		makeTopic('t-1-2', 'Web Development', true, [
			makeKeyword('k-4', 'React'),
			makeKeyword('k-5', 'TypeScript'),
		]),
		makeTopic('t-1-3', 'DevOps', false, [makeKeyword('k-6', 'Docker', false)]),
	]),
	makeCategory('cat-2', 'Health & Wellness', true, [
		makeTopic('t-2-1', 'Fitness', true, [
			makeKeyword('k-7', 'Yoga'),
			makeKeyword('k-8', 'Running'),
		]),
		makeTopic('t-2-2', 'Nutrition', false, [makeKeyword('k-9', 'Meal Prep', false)]),
	]),
	makeCategory('cat-3', 'Entertainment', false, [
		makeTopic('t-3-1', 'Movies', false, [makeKeyword('k-10', 'Sci-Fi', false)]),
		makeTopic('t-3-2', 'Music', false, [makeKeyword('k-11', 'Pop', false)]),
	]),
];

const SINGLE_CATEGORY: MockCategory[] = [
	makeCategory('cat-1', 'Technology', true, [
		makeTopic('t-1-1', 'Artificial Intelligence', true, [
			makeKeyword('k-1', 'Machine Learning'),
			makeKeyword('k-2', 'Deep Learning'),
		]),
	]),
];

const allPermitted = {
	categoryCreate: false,
	categoryDelete: false,
	topicDelete: false,
	topicEdit: false,
};

const readOnly = {
	categoryCreate: true,
	categoryDelete: true,
	topicDelete: true,
	topicEdit: true,
};

// ── Demo wrappers ─────────────────────────────────────────────────────────────

const OnboardDemo = ({
	categories = CATEGORIES,
	dataType,
}: {
	categories?: MockCategory[];
	dataType?: 'suggested' | 'save';
}) => {
	useCategoryStore.setState({ categoryList: categories as any });
	return (
		<Frame width={600}>
			<BrandCategoriesComponent
				kind='onboard'
				dataType={dataType}
				permissionStatuses={allPermitted}
				onDeleteCategory={() => {}}
				onDeleteTopic={() => {}}
				onAddNewTopic={() => {}}
				onAddNewKeywords={() => {}}
				onRemoveKeywords={() => {}}
			/>
		</Frame>
	);
};

const ManageDemo = ({
	categories = CATEGORIES,
	permitted = true,
}: {
	categories?: MockCategory[];
	permitted?: boolean;
}) => {
	const [data, setData] = useState(categories);

	const handleDeleteCategory = (_name: string, id: string) => {
		setData((prev) => prev.filter((c) => c.category_id !== id));
	};

	const handleDeleteTopic = (catId: string, topicId: string) => {
		setData((prev) =>
			prev.map((c) =>
				c.category_id === catId
					? { ...c, topics: c.topics.filter((t) => t.topic_id !== topicId) }
					: c,
			),
		);
	};

	return (
		<Frame width={600}>
			<BrandCategoriesComponent
				kind='manage'
				filteredData={data as any}
				permissionStatuses={permitted ? allPermitted : readOnly}
				onDeleteCategory={handleDeleteCategory}
				onDeleteTopic={handleDeleteTopic}
				onAddNewTopic={() => {}}
				onAddNewKeywords={() => {}}
				onRemoveKeywords={() => {}}
			/>
		</Frame>
	);
};

const PlacementDemo = ({ categories = CATEGORIES }: { categories?: MockCategory[] }) => (
	<Frame width={600}>
		<BrandCategoriesComponent
			kind='placement'
			filteredData={categories as any}
			permissionStatuses={allPermitted}
			onDeleteCategory={() => {}}
			onDeleteTopic={() => {}}
			onAddNewTopic={() => {}}
			onAddNewKeywords={() => {}}
			onRemoveKeywords={() => {}}
		/>
	</Frame>
);

// ── Stories ───────────────────────────────────────────────────────────────────

export const OnboardMode: Story = {
	render: () => <OnboardDemo />,
};

export const OnboardSuggestedBadge: Story = {
	render: () => <OnboardDemo dataType='suggested' />,
};

export const OnboardEmpty: Story = {
	render: () => <OnboardDemo categories={[]} />,
};

export const ManageMode: Story = {
	render: () => <ManageDemo />,
};

export const ManageReadOnly: Story = {
	render: () => <ManageDemo permitted={false} />,
};

export const ManageSingleCategory: Story = {
	render: () => <ManageDemo categories={SINGLE_CATEGORY} />,
};

export const PlacementMode: Story = {
	render: () => <PlacementDemo />,
};

export const PlacementAllSelected: Story = {
	render: () => (
		<PlacementDemo
			categories={CATEGORIES.map((c) => ({
				...c,
				categoryChecked: true,
				topics: c.topics.map((t) => ({
					...t,
					topicChecked: true,
					keywords: t.keywords.map((k) => ({ ...k, keywordChecked: true })),
				})),
			}))}
		/>
	),
};

export const PlacementNoneSelected: Story = {
	render: () => (
		<PlacementDemo
			categories={CATEGORIES.map((c) => ({
				...c,
				categoryChecked: false,
				categoryIndeterminate: false,
				topics: c.topics.map((t) => ({
					...t,
					topicChecked: false,
					keywords: t.keywords.map((k) => ({ ...k, keywordChecked: false })),
				})),
			}))}
		/>
	),
};
