import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AddCategory from '../AddCategoryModel';
import { useCategoryStore } from '../store';

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable, type }: any) => (
		<button
			type={type === 'submit' ? 'submit' : 'button'}
			onClick={onClick}
			disabled={!!isDisable}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/OffCanvas', () => {
	const OffCanvas = ({ children, isOpen }: any) =>
		isOpen ? <div data-testid='offcanvas'>{children}</div> : null;
	const OffCanvasBody = ({ children }: any) => <div>{children}</div>;
	const OffCanvasHeader = ({ children }: any) => <div>{children}</div>;
	const OffCanvasTitle = ({ children }: any) => <h5>{children}</h5>;
	return { default: OffCanvas, OffCanvasBody, OffCanvasHeader, OffCanvasTitle };
});

vi.mock('@common/partial/SanitizedInput', () => ({
	default: ({ name, ...props }: any) => {
		// eslint-disable-next-line @typescript-eslint/no-var-requires
		const { useField } = require('formik');
		const [field] = useField(name);
		return <input data-testid={`input-${name}`} {...field} {...props} />;
	},
}));

// Mock TopicField to also render a hidden topic_name input so Formik sees a filled value
vi.mock('../TopicField', () => ({
	default: ({ values, index, setFieldValue }: any) => (
		<div data-testid='topic-field'>
			<input
				type='hidden'
				data-testid='topic-name-input'
				value={values?.msa?.[index]?.topics?.[0]?.topic_name ?? ''}
				onChange={() => {}}
			/>
			<button
				type='button'
				data-testid='set-topic'
				onClick={() => setFieldValue(`msa.${index}.topics.0.topic_name`, 'Auto Topic')}>
				SetTopic
			</button>
		</div>
	),
}));

vi.mock('../funcations', () => ({
	generateNewCategory: vi.fn((cat: any, list: any[]) => ({
		category_id: `${list.length}`,
		category: cat.category_name,
		categoryChecked: true,
		topics: [],
	})),
}));

const resetStore = () => {
	useCategoryStore.setState({
		categoryList: [],
		addNewCategory: [],
		selectedCategory: [],
		selectedCategoryWithIds: [],
		unSelectedCategory: [],
		addNewTopics: [],
		unSelectedTopics: [],
		removeKeywords: [],
		deleteCategory: [],
	});
};

describe('AddCategory', () => {
	const setIsOpenAddCategory = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
		resetStore();
	});

	it('renders nothing when closed', () => {
		render(
			<AddCategory isOpenAddCategory={false} setIsOpenAddCategory={setIsOpenAddCategory} />,
		);
		expect(screen.queryByTestId('offcanvas')).not.toBeInTheDocument();
	});

	it('renders offcanvas when open', () => {
		render(<AddCategory isOpenAddCategory setIsOpenAddCategory={setIsOpenAddCategory} />);
		expect(screen.getByTestId('offcanvas')).toBeInTheDocument();
		expect(screen.getByText('New Category')).toBeInTheDocument();
	});

	it('renders topic field inside form', () => {
		render(<AddCategory isOpenAddCategory setIsOpenAddCategory={setIsOpenAddCategory} />);
		expect(screen.getByTestId('topic-field')).toBeInTheDocument();
	});

	it('Add button disabled when category name empty', () => {
		render(<AddCategory isOpenAddCategory setIsOpenAddCategory={setIsOpenAddCategory} />);
		expect(screen.getByText('Add').closest('button')).toBeDisabled();
	});

	it('closes offcanvas and updates store on valid submit', async () => {
		const { generateNewCategory } = await import('../funcations');
		render(<AddCategory isOpenAddCategory setIsOpenAddCategory={setIsOpenAddCategory} />);
		// Fill topic name via mock helper, then category name
		await userEvent.click(screen.getByTestId('set-topic'));
		const input = screen.getByTestId('input-msa.0.category_name');
		await userEvent.type(input, 'Tech');
		await waitFor(() => {
			expect(screen.getByText('Add').closest('button')).not.toBeDisabled();
		});
		await userEvent.click(screen.getByText('Add'));
		await waitFor(() => {
			expect(generateNewCategory).toHaveBeenCalled();
			expect(setIsOpenAddCategory).toHaveBeenCalledWith(false);
		});
	});

	it('calls onAddNewCategoryManage when kind=manage', async () => {
		const onAddNewCategoryManage = vi.fn();
		render(
			<AddCategory
				isOpenAddCategory
				setIsOpenAddCategory={setIsOpenAddCategory}
				kind='manage'
				onAddNewCategoryManage={onAddNewCategoryManage}
			/>,
		);
		await userEvent.click(screen.getByTestId('set-topic'));
		const input = screen.getByTestId('input-msa.0.category_name');
		await userEvent.type(input, 'Finance');
		await waitFor(() => {
			expect(screen.getByText('Add').closest('button')).not.toBeDisabled();
		});
		await userEvent.click(screen.getByText('Add'));
		await waitFor(() => {
			expect(onAddNewCategoryManage).toHaveBeenCalled();
		});
	});

	it('does not call onAddNewCategoryManage when kind=onboard', async () => {
		const onAddNewCategoryManage = vi.fn();
		render(
			<AddCategory
				isOpenAddCategory
				setIsOpenAddCategory={setIsOpenAddCategory}
				kind='onboard'
				onAddNewCategoryManage={onAddNewCategoryManage}
			/>,
		);
		await userEvent.click(screen.getByTestId('set-topic'));
		const input = screen.getByTestId('input-msa.0.category_name');
		await userEvent.type(input, 'Sports');
		await waitFor(() => {
			expect(screen.getByText('Add').closest('button')).not.toBeDisabled();
		});
		await userEvent.click(screen.getByText('Add'));
		await waitFor(() => expect(setIsOpenAddCategory).toHaveBeenCalledWith(false));
		expect(onAddNewCategoryManage).not.toHaveBeenCalled();
	});
});
