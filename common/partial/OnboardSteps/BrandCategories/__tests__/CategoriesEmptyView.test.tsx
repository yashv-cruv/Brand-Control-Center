import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CategoriesEmptyView from '../CategoriesEmptyView';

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

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon }: any) => <span data-testid={`icon-${icon}`} />,
}));

describe('CategoriesEmptyView', () => {
	it('renders empty state text', () => {
		render(<CategoriesEmptyView onSetAddCategory={vi.fn()} permissionStatus={false} />);
		expect(screen.getByText('No categories found.')).toBeInTheDocument();
		expect(screen.getByText('All categories will be displayed here.')).toBeInTheDocument();
	});

	it('renders Ballot icon', () => {
		render(<CategoriesEmptyView onSetAddCategory={vi.fn()} permissionStatus={false} />);
		expect(screen.getByTestId('icon-Ballot')).toBeInTheDocument();
	});

	it('Add Category button enabled when permissionStatus=false', () => {
		render(<CategoriesEmptyView onSetAddCategory={vi.fn()} permissionStatus={false} />);
		expect(screen.getByText('Add Category').closest('button')).not.toBeDisabled();
	});

	it('Add Category button disabled when permissionStatus=true', () => {
		render(<CategoriesEmptyView onSetAddCategory={vi.fn()} permissionStatus />);
		expect(screen.getByText('Add Category').closest('button')).toBeDisabled();
	});

	it('calls onSetAddCategory(true) on click', async () => {
		const onSetAddCategory = vi.fn();
		render(
			<CategoriesEmptyView onSetAddCategory={onSetAddCategory} permissionStatus={false} />,
		);
		await userEvent.click(screen.getByText('Add Category'));
		expect(onSetAddCategory).toHaveBeenCalledWith(true);
	});
});
