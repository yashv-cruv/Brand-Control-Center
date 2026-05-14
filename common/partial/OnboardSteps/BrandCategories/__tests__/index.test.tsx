import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
	brandCategoriesAPI,
	brandCategoryListAPI,
	suggestCategoriesAPI,
} from '@lib/api/onbordingstep';
import { hasPermission } from '@common/function/permissionUtils';
import showNotification from '@components/extras/showNotification';
import BrandCategories from '../index';
import { useCategoryStore } from '../store';

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable, type, icon }: any) => (
		<button
			type={type === 'submit' ? 'submit' : 'button'}
			onClick={onClick}
			disabled={!!isDisable}
			data-testid={`btn-${icon ?? children}`}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Card', () => {
	const Card = ({ children }: any) => <div data-testid='card'>{children}</div>;
	const CardBody = ({ children }: any) => <div data-testid='card-body'>{children}</div>;
	const CardHeader = ({ children }: any) => <div data-testid='card-header'>{children}</div>;
	const CardFooter = ({ children }: any) => <div data-testid='card-footer'>{children}</div>;
	const CardFooterLeft = ({ children }: any) => <div>{children}</div>;
	const CardFooterRight = ({ children }: any) => <div>{children}</div>;
	return { default: Card, CardBody, CardHeader, CardFooter, CardFooterLeft, CardFooterRight };
});

vi.mock('@components/bootstrap/Spinner', () => ({
	default: () => <div data-testid='spinner' />,
}));

vi.mock('@components/bootstrap/Alert', () => ({
	default: ({ children, className }: any) => (
		<div data-testid='alert' className={className}>
			{children}
		</div>
	),
}));

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon }: any) => <span data-testid={`icon-${icon}`} />,
}));

vi.mock('@components/extras/showNotification', () => ({
	default: vi.fn(),
}));

vi.mock('@common/function/permissionUtils', () => ({
	hasPermission: vi.fn(() => true),
}));

vi.mock('@providers/useRudderAnalytics', () => ({
	useRudderEvents: () => ({ track: vi.fn() }),
}));

vi.mock('@lib/api/onbordingstep', () => ({
	brandCategoriesAPI: vi.fn(),
	brandCategoryListAPI: vi.fn(),
	suggestCategoriesAPI: vi.fn(),
}));

vi.mock('../Categories', () => ({
	default: ({ dataType }: any) => <div data-testid='categories-component'>{dataType}</div>,
}));

vi.mock('../AddCategoryModel', () => ({
	default: ({ isOpenAddCategory }: any) => (
		<div data-testid='add-category-modal'>{String(isOpenAddCategory)}</div>
	),
}));

vi.mock('../CategoriesEmptyView', () => ({
	default: ({ onSetAddCategory }: any) => (
		<button type='button' data-testid='empty-view-add' onClick={() => onSetAddCategory(true)}>
			empty
		</button>
	),
}));

const savedFixture = [
	{
		entity_id: 1,
		title: 'Cat A',
		topics: [
			{ topic_id: 't1', topic: 'Topic A', keywords: [{ keyword_id: 'k1', keyword: 'kw1' }] },
		],
	},
	{
		entity_id: 2,
		title: 'Cat B',
		topics: [{ topic_id: 't2', topic: 'Topic B', keywords: [] }],
	},
];

const suggestedFixture = [
	{ name: 'SugCat', topics: [{ name: 'SugTopic', keywords: ['kw1', 'kw2'] }] },
];

const defaultProps = {
	onStepCompleted: vi.fn(),
	onSuccessStep: vi.fn(),
	isStepCompleted: false,
	onboardingCompletedSteps: [] as { step: string; timestamp: number }[],
};

const resetStore = () => {
	useCategoryStore.setState({
		categoryList: [],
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

describe('BrandCategories', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		resetStore();
		(hasPermission as any).mockReturnValue(true);
		(suggestCategoriesAPI as any).mockResolvedValue({ data: { categories: suggestedFixture } });
		(brandCategoryListAPI as any).mockResolvedValue({ data: savedFixture });
		(brandCategoriesAPI as any).mockResolvedValue({ code: 200 });
	});

	it('calls suggestCategoriesAPI on mount when isStepCompleted=false', async () => {
		render(<BrandCategories {...defaultProps} />);
		await waitFor(() => expect(suggestCategoriesAPI).toHaveBeenCalled());
		expect(brandCategoryListAPI).not.toHaveBeenCalled();
	});

	it('calls brandCategoryListAPI on mount when isStepCompleted=true', async () => {
		render(<BrandCategories {...defaultProps} isStepCompleted />);
		await waitFor(() => expect(brandCategoryListAPI).toHaveBeenCalled());
		expect(suggestCategoriesAPI).not.toHaveBeenCalled();
	});

	it('shows spinner while fetching', () => {
		(suggestCategoriesAPI as any).mockReturnValue(new Promise(() => {}));
		render(<BrandCategories {...defaultProps} />);
		expect(screen.getByTestId('spinner')).toBeInTheDocument();
	});

	it('renders Categories component when list populated', async () => {
		render(<BrandCategories {...defaultProps} isStepCompleted />);
		await waitFor(() => {
			expect(screen.getByTestId('categories-component')).toBeInTheDocument();
		});
	});

	it('renders empty view when list is empty', async () => {
		(brandCategoryListAPI as any).mockResolvedValue({ data: [] });
		render(<BrandCategories {...defaultProps} isStepCompleted />);
		await waitFor(() => {
			expect(screen.getByTestId('empty-view-add')).toBeInTheDocument();
		});
		expect(screen.queryByTestId('categories-component')).not.toBeInTheDocument();
	});

	it('opens AddCategory modal when empty view triggers add', async () => {
		(brandCategoryListAPI as any).mockResolvedValue({ data: [] });
		render(<BrandCategories {...defaultProps} isStepCompleted />);
		await waitFor(() => screen.getByTestId('empty-view-add'));
		expect(screen.getByTestId('add-category-modal')).toHaveTextContent('false');
		await userEvent.click(screen.getByTestId('empty-view-add'));
		await waitFor(() => {
			expect(screen.getByTestId('add-category-modal')).toHaveTextContent('true');
		});
	});

	it('opens AddCategory modal when New Category button clicked', async () => {
		render(<BrandCategories {...defaultProps} isStepCompleted />);
		await waitFor(() => screen.getByTestId('btn-add'));
		await userEvent.click(screen.getByTestId('btn-add'));
		await waitFor(() => {
			expect(screen.getByTestId('add-category-modal')).toHaveTextContent('true');
		});
	});

	it('renders Step 2 of 4 header', async () => {
		render(<BrandCategories {...defaultProps} isStepCompleted />);
		await waitFor(() =>
			expect(screen.getByText('Select the categories of your brand')).toBeInTheDocument(),
		);
		expect(screen.getByText('Step 2 of 4')).toBeInTheDocument();
	});

	it('disables New Category button when create permission missing', async () => {
		(hasPermission as any).mockImplementation((_: any, action: any) => action !== 'create');
		render(<BrandCategories {...defaultProps} isStepCompleted />);
		await waitFor(() => screen.getByTestId('btn-add'));
		expect(screen.getByTestId('btn-add')).toBeDisabled();
	});

	it('disables Continue when selectedCategory < 3', async () => {
		render(<BrandCategories {...defaultProps} isStepCompleted />);
		await waitFor(() => screen.getByText('Continue'));
		useCategoryStore.setState({ selectedCategory: [{ id: 1 }, { id: 2 }] });
		await waitFor(() => {
			expect(screen.getByText('Continue').closest('button')).toBeDisabled();
		});
	});

	it('disables Continue when user lacks create+edit permissions', async () => {
		(hasPermission as any).mockImplementation((_: any, perms: any) => !Array.isArray(perms));
		render(<BrandCategories {...defaultProps} isStepCompleted />);
		await waitFor(() => screen.getByText('Continue'));
		useCategoryStore.setState({
			selectedCategory: [{ id: 1 }, { id: 2 }, { id: 3 }],
		});
		await waitFor(() => {
			expect(screen.getByText('Continue').closest('button')).toBeDisabled();
		});
	});

	it('shows danger alert when selectedCategory < 3 and list non-empty', async () => {
		render(<BrandCategories {...defaultProps} isStepCompleted />);
		await waitFor(() => screen.getByTestId('categories-component'));
		expect(screen.getByText('Choose 3 or more categories to continue.')).toBeInTheDocument();
	});

	it('shows warning alert when selectedCategory >= 3 and list non-empty', async () => {
		render(<BrandCategories {...defaultProps} isStepCompleted />);
		await waitFor(() => screen.getByTestId('categories-component'));
		useCategoryStore.setState({
			selectedCategory: [{ id: 1 }, { id: 2 }, { id: 3 }],
		});
		await waitFor(() =>
			expect(
				screen.getByText('The unselected categories will be removed.'),
			).toBeInTheDocument(),
		);
	});

	it('skips API call on submit when no diffs exist (save mode) — routes TAB_ASSETS without prior steps', async () => {
		const onStepCompleted = vi.fn();
		render(
			<BrandCategories {...defaultProps} isStepCompleted onStepCompleted={onStepCompleted} />,
		);
		await waitFor(() => screen.getByText('Continue'));
		useCategoryStore.setState({ selectedCategory: [{ id: 1 }, { id: 2 }, { id: 3 }] });
		await userEvent.click(screen.getByText('Continue'));
		await waitFor(() =>
			expect(onStepCompleted).toHaveBeenCalledWith('TAB_ASSETS', 'BRAND_ELEMENTS'),
		);
		expect(brandCategoriesAPI).not.toHaveBeenCalled();
	});

	it('routes TAB_GUIDELINES on no-diff submit when both required steps completed', async () => {
		const onStepCompleted = vi.fn();
		render(
			<BrandCategories
				{...defaultProps}
				isStepCompleted
				onStepCompleted={onStepCompleted}
				onboardingCompletedSteps={[
					{ step: 'brand_elements', timestamp: 1 },
					{ step: 'category_selection', timestamp: 2 },
				]}
			/>,
		);
		await waitFor(() => screen.getByText('Continue'));
		useCategoryStore.setState({ selectedCategory: [{ id: 1 }, { id: 2 }, { id: 3 }] });
		await userEvent.click(screen.getByText('Continue'));
		await waitFor(() =>
			expect(onStepCompleted).toHaveBeenCalledWith('TAB_GUIDELINES', 'BRAND_ELEMENTS'),
		);
		expect(brandCategoriesAPI).not.toHaveBeenCalled();
	});

	it('calls brandCategoriesAPI with suggested payload when dataType=suggested', async () => {
		const onSuccessStep = vi.fn();
		const onStepCompleted = vi.fn();
		render(
			<BrandCategories
				{...defaultProps}
				onSuccessStep={onSuccessStep}
				onStepCompleted={onStepCompleted}
			/>,
		);
		await waitFor(() => screen.getByTestId('categories-component'));
		const selected = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
		useCategoryStore.setState({ selectedCategory: selected });
		await userEvent.click(screen.getByText('Continue'));
		await waitFor(() => {
			expect(brandCategoriesAPI).toHaveBeenCalledWith({
				categories: { add: selected, remove: [] },
				topics: { add: [], remove: [] },
				keywords: { add: [], remove: [] },
			});
			expect(showNotification).toHaveBeenCalledWith('Success!', 'Categories are Added');
			expect(onSuccessStep).toHaveBeenCalled();
			expect(onStepCompleted).toHaveBeenCalledWith('TAB_GUIDELINES', 'BRAND_ELEMENTS');
		});
	});

	it('calls brandCategoriesAPI with save payload (addNewCategory) on dataType=save with diffs', async () => {
		render(<BrandCategories {...defaultProps} isStepCompleted />);
		await waitFor(() => screen.getByTestId('categories-component'));
		useCategoryStore.setState({
			selectedCategory: [{ id: 1 }, { id: 2 }, { id: 3 }],
			addNewCategory: [{ category_name: 'New' }],
			unSelectedCategory: ['c1'],
			addNewTopics: [{ topic: 't' }],
			unSelectedTopics: [{ topic_id: 't1' }],
			removeKeywords: [{ keyword_id: 'k1' }],
		});
		await userEvent.click(screen.getByText('Continue'));
		await waitFor(() =>
			expect(brandCategoriesAPI).toHaveBeenCalledWith({
				categories: { add: [{ category_name: 'New' }], remove: ['c1'] },
				topics: { add: [{ topic: 't' }], remove: [{ topic_id: 't1' }] },
				keywords: { add: [], remove: [{ keyword_id: 'k1' }] },
			}),
		);
		expect(showNotification).toHaveBeenCalledWith('Success!', 'Categories are Updated');
	});

	it('does not fire success callbacks when API resolves falsy', async () => {
		(brandCategoriesAPI as any).mockResolvedValue(null);
		const onSuccessStep = vi.fn();
		const onStepCompleted = vi.fn();
		render(
			<BrandCategories
				{...defaultProps}
				onSuccessStep={onSuccessStep}
				onStepCompleted={onStepCompleted}
			/>,
		);
		await waitFor(() => screen.getByTestId('categories-component'));
		useCategoryStore.setState({ selectedCategory: [{ id: 1 }, { id: 2 }, { id: 3 }] });
		await userEvent.click(screen.getByText('Continue'));
		await waitFor(() => expect(brandCategoriesAPI).toHaveBeenCalled());
		expect(showNotification).not.toHaveBeenCalled();
		expect(onSuccessStep).not.toHaveBeenCalled();
	});

	it('logs error when suggestCategoriesAPI rejects', async () => {
		const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
		(suggestCategoriesAPI as any).mockRejectedValue(new Error('net'));
		render(<BrandCategories {...defaultProps} />);
		await waitFor(() => expect(errSpy).toHaveBeenCalled());
		errSpy.mockRestore();
	});

	it('logs error when brandCategoryListAPI rejects', async () => {
		const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
		(brandCategoryListAPI as any).mockRejectedValue(new Error('net'));
		render(<BrandCategories {...defaultProps} isStepCompleted />);
		await waitFor(() => expect(errSpy).toHaveBeenCalled());
		errSpy.mockRestore();
	});

	it('logs error when brandCategoriesAPI rejects on submit', async () => {
		const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
		(brandCategoriesAPI as any).mockRejectedValue(new Error('boom'));
		render(<BrandCategories {...defaultProps} />);
		await waitFor(() => screen.getByTestId('categories-component'));
		useCategoryStore.setState({ selectedCategory: [{ id: 1 }, { id: 2 }, { id: 3 }] });
		await userEvent.click(screen.getByText('Continue'));
		await waitFor(() => expect(logSpy).toHaveBeenCalledWith('err', expect.any(Error)));
		logSpy.mockRestore();
	});
});
