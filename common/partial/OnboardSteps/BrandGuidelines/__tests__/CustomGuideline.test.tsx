import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import CustomGuideline from '../CustomGuideline';

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon }: any) => <span data-testid={`icon-${icon}`} />,
}));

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

vi.mock('@components/bootstrap/forms/FormGroup', () => ({
	default: ({ children, label, id }: any) => (
		<div>
			{label && <label htmlFor={id}>{label}</label>}
			{children}
		</div>
	),
}));

vi.mock('@components/bootstrap/forms/Input', () => ({
	default: ({ value, onChange, onBlur, invalidFeedback, name }: any) => (
		<>
			<input
				data-testid='input-title'
				name={name || 'title'}
				value={value ?? ''}
				onChange={onChange}
				onBlur={onBlur}
			/>
			{invalidFeedback && <span data-testid='error-title'>{invalidFeedback}</span>}
		</>
	),
}));

vi.mock('@components/bootstrap/forms/Textarea', () => ({
	default: ({ value, onChange, onBlur, invalidFeedback, name }: any) => (
		<>
			<textarea
				data-testid='input-description'
				name={name || 'description'}
				value={value ?? ''}
				onChange={onChange}
				onBlur={onBlur}
			/>
			{invalidFeedback && <span data-testid='error-description'>{invalidFeedback}</span>}
		</>
	),
}));

const baseProps = () => ({
	addCustomModal: true,
	modalStatus: 'New' as 'Add' | 'New' | 'Edit',
	onSetAddCustomModal: vi.fn(),
	onSelectedItems: vi.fn(),
	handleModalType: vi.fn(),
	oldGuidelines: [] as any[],
});

describe('CustomGuideline', () => {
	beforeEach(() => vi.clearAllMocks());

	it('renders form when addCustomModal=true', () => {
		render(<CustomGuideline {...(baseProps() as any)} />);
		expect(screen.getByTestId('input-title')).toBeInTheDocument();
		expect(screen.getByTestId('input-description')).toBeInTheDocument();
	});

	it('hides form when addCustomModal=false', () => {
		render(<CustomGuideline {...(baseProps() as any)} addCustomModal={false} />);
		expect(screen.queryByTestId('input-title')).not.toBeInTheDocument();
	});

	it('Save disabled when form invalid (empty)', async () => {
		render(<CustomGuideline {...(baseProps() as any)} />);
		await waitFor(() => expect(screen.getByText('Save').closest('button')).toBeDisabled());
	});

	it('shows required errors when fields blurred empty', async () => {
		render(<CustomGuideline {...(baseProps() as any)} />);
		await userEvent.click(screen.getByTestId('input-title'));
		await userEvent.tab();
		await waitFor(() => {
			expect(screen.getByTestId('error-title')).toHaveTextContent('Required');
		});
	});

	it('shows duplicate-title error when matches oldGuidelines', async () => {
		const props = baseProps();
		props.oldGuidelines = [{ id: 1, title: 'Existing', description: 'd' }];
		render(<CustomGuideline {...(props as any)} />);
		await userEvent.type(screen.getByTestId('input-title'), 'Existing');
		await waitFor(() =>
			expect(screen.getByTestId('error-title')).toHaveTextContent(
				'This title already exists.',
			),
		);
	});

	it('shows max-length error when title > 50 chars', async () => {
		render(<CustomGuideline {...(baseProps() as any)} />);
		await userEvent.type(screen.getByTestId('input-title'), 'x'.repeat(51));
		await waitFor(() =>
			expect(screen.getByTestId('error-title')).toHaveTextContent(
				'Title must be maximum 50 characters.',
			),
		);
	});

	it('submitting valid form adds entry, closes form, fires onSelectedItems', async () => {
		const onSelectedItems = vi.fn();
		const onSetAddCustomModal = vi.fn();
		const handleModalType = vi.fn();
		render(
			<CustomGuideline
				{...(baseProps() as any)}
				onSelectedItems={onSelectedItems}
				onSetAddCustomModal={onSetAddCustomModal}
				handleModalType={handleModalType}
			/>,
		);
		await userEvent.type(screen.getByTestId('input-title'), 'New rule');
		await userEvent.type(screen.getByTestId('input-description'), 'desc');
		await waitFor(() => expect(screen.getByText('Save').closest('button')).not.toBeDisabled());
		await userEvent.click(screen.getByText('Save'));
		await waitFor(() => {
			expect(onSelectedItems).toHaveBeenLastCalledWith([
				expect.objectContaining({ title: 'New rule', description: 'desc', position: 1 }),
			]);
			expect(handleModalType).toHaveBeenCalledWith('Add');
			expect(onSetAddCustomModal).toHaveBeenCalledWith(false);
		});
	});

	it('Cancel closes form and resets type to Add', async () => {
		const onSetAddCustomModal = vi.fn();
		const handleModalType = vi.fn();
		render(
			<CustomGuideline
				{...(baseProps() as any)}
				onSetAddCustomModal={onSetAddCustomModal}
				handleModalType={handleModalType}
			/>,
		);
		await userEvent.click(screen.getByText('Cancel'));
		expect(onSetAddCustomModal).toHaveBeenCalledWith(false);
		expect(handleModalType).toHaveBeenCalledWith('Add');
	});

	it('fires onSelectedItems with [] on initial mount', async () => {
		const onSelectedItems = vi.fn();
		render(<CustomGuideline {...(baseProps() as any)} onSelectedItems={onSelectedItems} />);
		await waitFor(() => expect(onSelectedItems).toHaveBeenCalledWith([]));
	});
});
