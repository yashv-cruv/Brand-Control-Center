import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BrandCategoriesComponent from '../Categories';
import { useCategoryStore } from '../store';

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable, className, type }: any) => (
		<button
			type={type === 'submit' ? 'submit' : 'button'}
			onClick={onClick}
			disabled={!!isDisable}
			className={className}>
			{children}
		</button>
	),
}));

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon, onClick }: any) => <span data-testid={`icon-${icon}`} onClick={onClick} />,
}));

vi.mock('../AddTopicModal', () => ({
	default: ({ isOpenAddTopic, kind, onAddNewTopic, type }: any) => (
		<div data-testid='add-topic-modal' data-kind={kind} data-open={String(isOpenAddTopic)}>
			<button
				data-testid='submit-topic'
				type={type === 'submit' ? 'submit' : 'button'}
				onClick={() =>
					onAddNewTopic &&
					onAddNewTopic({ category_id: 'cat1', topic_name: 'New Topic', keywords: [] })
				}>
				SubmitTopic
			</button>
		</div>
	),
}));

vi.mock('../TopicActionButton', () => ({
	default: ({ onEdit, onDelete, category, topic, type }: any) => (
		<div data-testid='topic-action'>
			<button
				data-testid='edit-topic'
				type={type === 'submit' ? 'submit' : 'button'}
				onClick={onEdit}>
				Edit
			</button>
			<button
				data-testid='delete-topic'
				type={type === 'submit' ? 'submit' : 'button'}
				onClick={() => onDelete(category.category_id, topic.topic_id, topic.topic)}>
				Delete
			</button>
		</div>
	),
}));

vi.mock('../TopicKeywords', () => ({
	default: ({ onRemoveKeyword, categoryId, topic, type }: any) => (
		<div data-testid='topic-keywords'>
			<button
				data-testid='remove-kw'
				type={type === 'submit' ? 'submit' : 'button'}
				onClick={() =>
					onRemoveKeyword && onRemoveKeyword(categoryId, topic.topic_id, 'k1')
				}>
				RemoveKw
			</button>
		</div>
	),
}));

const makeCategory = (id: string, name: string, checked = true) => ({
	category_id: id,
	category: name,
	categoryChecked: checked,
	categoryIndeterminate: false,
	topics: [
		{
			topic_id: `${id}_t1`,
			topic: 'Topic A',
			topicChecked: true,
			keywords: [{ keyword_id: 'k1', keyword: 'kw1', keywordChecked: true }],
		},
	],
});

const defaultPermissions = { categoryCreate: false };

const resetStore = () => {
	useCategoryStore.setState({
		categoryList: [makeCategory('cat1', 'Tech'), makeCategory('cat2', 'Finance')] as any[],
		selectedCategory: [],
		selectedCategoryWithIds: [],
		unSelectedCategory: [],
		addNewTopics: [],
		unSelectedTopics: [],
		removeKeywords: [],
		addNewCategory: [],
		deleteCategory: [],
	});
};

describe('BrandCategoriesComponent', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		resetStore();
	});

	it('renders all categories from store', () => {
		render(
			<BrandCategoriesComponent
				kind='onboard'
				dataType='save'
				permissionStatuses={defaultPermissions}
			/>,
		);
		expect(screen.getByText('Tech')).toBeInTheDocument();
		expect(screen.getByText('Finance')).toBeInTheDocument();
	});

	it('shows Suggested label when dataType=suggested', () => {
		render(
			<BrandCategoriesComponent
				kind='onboard'
				dataType='suggested'
				permissionStatuses={defaultPermissions}
			/>,
		);
		expect(screen.getAllByText('Suggested').length).toBeGreaterThan(0);
	});

	it('does not show Suggested label when dataType=save', () => {
		render(
			<BrandCategoriesComponent
				kind='onboard'
				dataType='save'
				permissionStatuses={defaultPermissions}
			/>,
		);
		expect(screen.queryByText('Suggested')).not.toBeInTheDocument();
	});

	it('opens accordion and shows Add Topic button on category click', async () => {
		render(
			<BrandCategoriesComponent
				kind='onboard'
				dataType='save'
				permissionStatuses={defaultPermissions}
			/>,
		);
		await userEvent.click(screen.getByText('Tech'));
		await waitFor(() => {
			expect(screen.getByText('Add Topic')).toBeInTheDocument();
		});
	});

	it('shows topic keywords when accordion opened', async () => {
		render(
			<BrandCategoriesComponent
				kind='onboard'
				dataType='save'
				permissionStatuses={defaultPermissions}
			/>,
		);
		await userEvent.click(screen.getByText('Tech'));
		await waitFor(() => {
			expect(screen.getByTestId('topic-keywords')).toBeInTheDocument();
		});
	});

	it('calls onDeleteCategory when delete icon clicked in manage mode', async () => {
		const onDeleteCategory = vi.fn();
		const manageCats = [makeCategory('cat1', 'Tech')] as any[];
		render(
			<BrandCategoriesComponent
				kind='manage'
				filteredData={manageCats}
				permissionStatuses={defaultPermissions}
				onDeleteCategory={onDeleteCategory}
			/>,
		);
		expect(screen.getByText('Tech')).toBeInTheDocument();
		await userEvent.click(screen.getByTestId('icon-delete'));
		expect(onDeleteCategory).toHaveBeenCalledWith('Tech', 'cat1');
	});

	it('shows Select all checkbox in placement mode', () => {
		const placementCats = [makeCategory('cat1', 'Tech')] as any[];
		render(
			<BrandCategoriesComponent
				kind='placement'
				filteredData={placementCats}
				permissionStatuses={defaultPermissions}
			/>,
		);
		expect(screen.getByText('Select all')).toBeInTheDocument();
	});

	it('does not show Select all in onboard mode', () => {
		render(<BrandCategoriesComponent kind='onboard' permissionStatuses={defaultPermissions} />);
		expect(screen.queryByText('Select all')).not.toBeInTheDocument();
	});

	it('category checkbox disabled when categoryCreate permission false', () => {
		render(
			<BrandCategoriesComponent
				kind='onboard'
				permissionStatuses={{ categoryCreate: true }}
			/>,
		);
		const checkboxes = screen.getAllByRole('checkbox');
		checkboxes.forEach((cb) => expect(cb).toBeDisabled());
	});

	it('updates store after removing keyword', async () => {
		render(<BrandCategoriesComponent kind='onboard' permissionStatuses={defaultPermissions} />);
		await userEvent.click(screen.getByText('Tech'));
		await waitFor(() => screen.getByTestId('remove-kw'));
		await userEvent.click(screen.getByTestId('remove-kw'));
		const { removeKeywords } = useCategoryStore.getState();
		expect(removeKeywords.length).toBeGreaterThan(0);
	});

	it('opens add topic modal on Add Topic click', async () => {
		render(<BrandCategoriesComponent kind='onboard' permissionStatuses={defaultPermissions} />);
		await userEvent.click(screen.getByText('Tech'));
		await waitFor(() => screen.getByText('Add Topic'));
		await userEvent.click(screen.getByText('Add Topic'));
		await waitFor(() => {
			expect(screen.getByTestId('add-topic-modal')).toHaveAttribute('data-open', 'true');
		});
	});

	it('calls onDeleteTopic when delete topic clicked in manage mode', async () => {
		const onDeleteTopic = vi.fn();
		const manageCats = [makeCategory('cat1', 'Tech')] as any[];
		render(
			<BrandCategoriesComponent
				kind='manage'
				filteredData={manageCats}
				permissionStatuses={defaultPermissions}
				onDeleteTopic={onDeleteTopic}
			/>,
		);
		await userEvent.click(screen.getByText('Tech'));
		await waitFor(() => screen.getByTestId('delete-topic'));
		await userEvent.click(screen.getByTestId('delete-topic'));
		expect(onDeleteTopic).toHaveBeenCalledWith('cat1', 'cat1_t1', 'Topic A');
	});
});
