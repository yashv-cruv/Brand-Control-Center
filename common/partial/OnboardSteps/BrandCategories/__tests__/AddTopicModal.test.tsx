import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AddTopic from '../AddTopicModal';
import { useCategoryStore } from '../store';

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, isDisable, type }: any) => (
		<button
			onClick={onClick}
			type={type === 'submit' ? 'submit' : 'button'}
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

vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	default: ({ children, label }: any) => (
		<div>
			<label>{label}</label>
			{children}
		</div>
	),
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	default: ({ onChange, value, placeholder, disabled }: any) => {
		// Derive field name from placeholder so formik.handleChange works
		// AddTopicModal passes onChange={formik.handleChange} directly
		// We need name on the DOM input for Formik to map the value
		const nameMap: Record<string, string> = {
			'Enter Topic': 'title',
		};
		const name = nameMap[placeholder] ?? placeholder ?? 'field';
		return (
			<input
				name={name}
				onChange={onChange}
				value={value}
				placeholder={placeholder}
				disabled={!!disabled}
				data-testid={`input-${placeholder ?? 'field'}`}
			/>
		);
	},
}));

vi.mock('@components/bootstrap/Alert', () => ({
	default: ({ children }: any) => <div data-testid='alert'>{children}</div>,
}));

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon }: any) => <span data-testid={`icon-${icon}`} />,
}));

vi.mock('react-tagsinput', () => ({
	default: React.forwardRef(({ value, onChange }: any, _ref: any) => (
		<div data-testid='tags-input'>
			<input
				data-testid='tags-text-input'
				onChange={(e) => onChange([...value, e.target.value])}
			/>
			{value.map((v: string) => (
				<span key={v}>{v}</span>
			))}
		</div>
	)),
}));

vi.mock('@components/bootstrap/utils', () => ({
	sanitizeInput: (v: string) => v,
}));

const resetStore = () => {
	useCategoryStore.setState({
		categoryList: [
			{
				category_id: 'cat1',
				category: 'Tech',
				categoryChecked: true,
				topics: [{ topic_id: 'cat1_0', topic: 'AI', topicChecked: true, keywords: [] }],
			} as any,
		],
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

const selectedAccordion = {
	category_id: 'cat1',
	category: 'Tech',
	is_selected_cat: true,
	topics: [] as any[],
};

describe('AddTopic — add mode', () => {
	const setIsOpenAddTopic = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
		resetStore();
	});

	it('renders nothing when closed', () => {
		render(
			<AddTopic
				kind='add'
				selectedAccordion={selectedAccordion}
				isOpenAddTopic={false}
				setIsOpenAddTopic={setIsOpenAddTopic}
			/>,
		);
		expect(screen.queryByTestId('offcanvas')).not.toBeInTheDocument();
	});

	it('renders Add Topic title in add mode', () => {
		render(
			<AddTopic
				kind='add'
				selectedAccordion={selectedAccordion}
				isOpenAddTopic
				setIsOpenAddTopic={setIsOpenAddTopic}
			/>,
		);
		expect(screen.getByText('Add Topic')).toBeInTheDocument();
	});

	it('shows warning alert in add mode', () => {
		render(
			<AddTopic
				kind='add'
				selectedAccordion={selectedAccordion}
				isOpenAddTopic
				setIsOpenAddTopic={setIsOpenAddTopic}
			/>,
		);
		expect(screen.getByTestId('alert')).toBeInTheDocument();
	});

	it('Add button disabled when topic empty', () => {
		render(
			<AddTopic
				kind='add'
				selectedAccordion={selectedAccordion}
				isOpenAddTopic
				setIsOpenAddTopic={setIsOpenAddTopic}
			/>,
		);
		expect(screen.getByText('Add').closest('button')).toBeDisabled();
	});

	it('enables Add button after typing valid topic', async () => {
		render(
			<AddTopic
				kind='add'
				selectedAccordion={selectedAccordion}
				isOpenAddTopic
				setIsOpenAddTopic={setIsOpenAddTopic}
			/>,
		);
		await userEvent.type(screen.getByTestId('input-Enter Topic'), 'Machine Learning');
		await waitFor(() => {
			expect(screen.getByText('Add').closest('button')).not.toBeDisabled();
		});
	});

	it('calls setIsOpenAddTopic(false) and onAddNewTopic on submit', async () => {
		const onAddNewTopic = vi.fn();
		render(
			<AddTopic
				kind='add'
				selectedAccordion={selectedAccordion}
				isOpenAddTopic
				setIsOpenAddTopic={setIsOpenAddTopic}
				onAddNewTopic={onAddNewTopic}
			/>,
		);
		await userEvent.type(screen.getByTestId('input-Enter Topic'), 'Blockchain');
		await userEvent.click(screen.getByText('Add'));
		await waitFor(() => {
			expect(setIsOpenAddTopic).toHaveBeenCalledWith(false);
			expect(onAddNewTopic).toHaveBeenCalled();
		});
	});
});

describe('AddTopic — edit mode', () => {
	const setIsOpenAddTopic = vi.fn();
	const editTopic = {
		topic: {
			topic_id: 'cat1_0',
			topic: 'AI',
			is_selected_topic: true,
			keywords: [{ keyword_id: 'k1', keyword: 'kw1' }],
		},
	};

	beforeEach(() => {
		vi.clearAllMocks();
		resetStore();
	});

	it('renders Edit Topic title', () => {
		render(
			<AddTopic
				kind='edit'
				selectedAccordion={selectedAccordion}
				isOpenAddTopic
				setIsOpenAddTopic={setIsOpenAddTopic}
				editTopic={editTopic}
			/>,
		);
		expect(screen.getByText('Edit Topic')).toBeInTheDocument();
	});

	it('topic input disabled in edit mode', () => {
		render(
			<AddTopic
				kind='edit'
				selectedAccordion={selectedAccordion}
				isOpenAddTopic
				setIsOpenAddTopic={setIsOpenAddTopic}
				editTopic={editTopic}
			/>,
		);
		expect(screen.getByTestId('input-Enter Topic')).toBeDisabled();
	});

	it('shows Save and Cancel buttons in edit mode', () => {
		render(
			<AddTopic
				kind='edit'
				selectedAccordion={selectedAccordion}
				isOpenAddTopic
				setIsOpenAddTopic={setIsOpenAddTopic}
				editTopic={editTopic}
			/>,
		);
		expect(screen.getByText('Save')).toBeInTheDocument();
		expect(screen.getByText('Cancel')).toBeInTheDocument();
	});

	it('Cancel closes modal', async () => {
		render(
			<AddTopic
				kind='edit'
				selectedAccordion={selectedAccordion}
				isOpenAddTopic
				setIsOpenAddTopic={setIsOpenAddTopic}
				editTopic={editTopic}
			/>,
		);
		await userEvent.click(screen.getByText('Cancel'));
		expect(setIsOpenAddTopic).toHaveBeenCalledWith(false);
	});

	it('shows delete warning alert in edit mode', () => {
		render(
			<AddTopic
				kind='edit'
				selectedAccordion={selectedAccordion}
				isOpenAddTopic
				setIsOpenAddTopic={setIsOpenAddTopic}
				editTopic={editTopic}
			/>,
		);
		expect(screen.getByText(/Deleting keywords will stop/)).toBeInTheDocument();
	});
});
