import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import SuggestedBrand from '../SuggestedGuideline';

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon }: any) => <span data-testid={`icon-${icon}`} />,
}));

const fixture = [
	{ id: 1, title: 'Be kind', description: 'be kind desc' },
	{ id: 2, title: 'No spam', description: 'no spam desc' },
];

describe('SuggestedBrand', () => {
	beforeEach(() => vi.clearAllMocks());

	it('renders all default guidelines with title + description', () => {
		render(<SuggestedBrand defaultGuidelines={fixture as any} />);
		expect(screen.getByText('Be kind')).toBeInTheDocument();
		expect(screen.getByText('No spam')).toBeInTheDocument();
		expect(screen.getByText('Suggestions')).toBeInTheDocument();
	});

	it('hides Suggestions header when list empty', () => {
		render(<SuggestedBrand defaultGuidelines={[]} />);
		expect(screen.queryByText('Suggestions')).not.toBeInTheDocument();
	});

	it('renders AddCircleOutline icons initially (none selected)', () => {
		render(<SuggestedBrand defaultGuidelines={fixture as any} />);
		expect(screen.getAllByTestId('icon-AddCircleOutline')).toHaveLength(2);
		expect(screen.queryByTestId('icon-CheckCircleOutline')).not.toBeInTheDocument();
	});

	it('toggles selection icon to CheckCircleOutline on click', async () => {
		render(<SuggestedBrand defaultGuidelines={fixture as any} />);
		await userEvent.click(screen.getByText('Be kind'));
		await waitFor(() => {
			expect(screen.getAllByTestId('icon-CheckCircleOutline')).toHaveLength(1);
			expect(screen.getAllByTestId('icon-AddCircleOutline')).toHaveLength(1);
		});
	});

	it('deselects on second click', async () => {
		render(<SuggestedBrand defaultGuidelines={fixture as any} />);
		await userEvent.click(screen.getByText('Be kind'));
		await userEvent.click(screen.getByText('Be kind'));
		await waitFor(() => {
			expect(screen.queryByTestId('icon-CheckCircleOutline')).not.toBeInTheDocument();
		});
	});

	it('fires onSelectedItems with current selection on every change', async () => {
		const onSelectedItems = vi.fn();
		render(
			<SuggestedBrand defaultGuidelines={fixture as any} onSelectedItems={onSelectedItems} />,
		);
		await waitFor(() => expect(onSelectedItems).toHaveBeenCalledWith([]));
		await userEvent.click(screen.getByText('Be kind'));
		await waitFor(() => {
			expect(onSelectedItems).toHaveBeenLastCalledWith([fixture[0]]);
		});
		await userEvent.click(screen.getByText('No spam'));
		await waitFor(() => {
			expect(onSelectedItems).toHaveBeenLastCalledWith([fixture[0], fixture[1]]);
		});
	});

	it('selects via Enter keyboard', async () => {
		const onSelectedItems = vi.fn();
		render(
			<SuggestedBrand defaultGuidelines={fixture as any} onSelectedItems={onSelectedItems} />,
		);
		const row = screen.getByText('Be kind').closest('[role="button"]') as HTMLElement;
		row.focus();
		await userEvent.keyboard('{Enter}');
		await waitFor(() => {
			expect(onSelectedItems).toHaveBeenLastCalledWith([fixture[0]]);
		});
	});

	it('selects via Space keyboard', async () => {
		const onSelectedItems = vi.fn();
		render(
			<SuggestedBrand defaultGuidelines={fixture as any} onSelectedItems={onSelectedItems} />,
		);
		const row = screen.getByText('No spam').closest('[role="button"]') as HTMLElement;
		row.focus();
		await userEvent.keyboard(' ');
		await waitFor(() => {
			expect(onSelectedItems).toHaveBeenLastCalledWith([fixture[1]]);
		});
	});
});
