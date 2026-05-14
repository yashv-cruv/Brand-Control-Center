import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import GuidelinesEmptyView from '../GuidelinessEmptyView';

vi.mock('@components/bootstrap/Button', () => ({
	default: ({ children, onClick, icon }: any) => (
		<button type='button' onClick={onClick} data-testid={`btn-${icon ?? children}`}>
			{children}
		</button>
	),
}));

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon }: any) => <span data-testid={`icon-${icon}`} />,
}));

describe('GuidelinesEmptyView', () => {
	it('renders empty-state heading and helper text', () => {
		render(<GuidelinesEmptyView onSetAddGuideline={() => {}} />);
		expect(screen.getByText('There are no guidelines!')).toBeInTheDocument();
		expect(screen.getByText('All guidelines will appear here.')).toBeInTheDocument();
	});

	it('renders Ballot icon and Add Guideline button', () => {
		render(<GuidelinesEmptyView onSetAddGuideline={() => {}} />);
		expect(screen.getByTestId('icon-Ballot')).toBeInTheDocument();
		expect(screen.getByText('Add Guideline')).toBeInTheDocument();
	});

	it('calls onSetAddGuideline(true) when Add Guideline clicked', async () => {
		const onSetAddGuideline = vi.fn();
		render(<GuidelinesEmptyView onSetAddGuideline={onSetAddGuideline} />);
		await userEvent.click(screen.getByText('Add Guideline'));
		expect(onSetAddGuideline).toHaveBeenCalledWith(true);
	});
});
