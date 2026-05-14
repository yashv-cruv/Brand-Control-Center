import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { brandGuidelinesListAPI } from '@lib/api/onbordingstep';
import { hasPermission } from '@common/function/permissionUtils';
import showNotification from '@components/extras/showNotification';
import GuidelinesList from '../GuidelinesList';

vi.mock('@components/icon/Icon', () => ({
	default: ({ icon }: any) => <span data-testid={`icon-${icon}`} />,
}));

vi.mock('@components/extras/showNotification', () => ({
	default: vi.fn(),
}));

vi.mock('@common/function/permissionUtils', () => ({
	hasPermission: vi.fn(() => true),
}));

vi.mock('@lib/api/onbordingstep', () => ({
	brandGuidelinesListAPI: vi.fn(),
}));

vi.mock('../EditGuidelineModal', () => ({
	default: ({ isOpen, guidelineItem, onFormSubmit, setOpen }: any) => (
		<div data-testid='edit-guideline-modal'>
			<span data-testid='modal-open'>{String(isOpen)}</span>
			<span data-testid='modal-item-title'>{guidelineItem?.title ?? ''}</span>
			<button
				type='button'
				data-testid='modal-submit'
				onClick={() => onFormSubmit?.({ id: 1, title: 'updated' })}>
				submit
			</button>
			<button type='button' data-testid='modal-close' onClick={() => setOpen(false)}>
				close
			</button>
		</div>
	),
}));

const guidelinesFixture = [
	{ id: 1, title: 'Be respectful', description: 'No harassment', position: 1 },
	{ id: 2, title: 'No spam', description: 'Avoid promotional content', position: 2 },
];

describe('GuidelinesList', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		(hasPermission as any).mockReturnValue(true);
	});

	it('renders all guidelines from BRANDGUIDELINE prop', () => {
		render(<GuidelinesList BRANDGUIDELINE={guidelinesFixture} />);
		expect(screen.getByText('Be respectful')).toBeInTheDocument();
		expect(screen.getByText('No spam')).toBeInTheDocument();
		expect(screen.getByText('No harassment')).toBeInTheDocument();
		expect(screen.getByText('Avoid promotional content')).toBeInTheDocument();
	});

	it('renders index numbers starting at 1', () => {
		render(<GuidelinesList BRANDGUIDELINE={guidelinesFixture} />);
		expect(screen.getByText('1')).toBeInTheDocument();
		expect(screen.getByText('2')).toBeInTheDocument();
	});

	it('renders ArrowForwardIos icon when isEditable=true (default)', () => {
		render(<GuidelinesList BRANDGUIDELINE={guidelinesFixture} />);
		expect(screen.getAllByTestId('icon-ArrowForwardIos')).toHaveLength(
			guidelinesFixture.length,
		);
	});

	it('hides ArrowForwardIos icon when isEditable=false', () => {
		render(<GuidelinesList BRANDGUIDELINE={guidelinesFixture} isEditable={false} />);
		expect(screen.queryByTestId('icon-ArrowForwardIos')).not.toBeInTheDocument();
	});

	it('renders empty list when BRANDGUIDELINE is empty', () => {
		render(<GuidelinesList BRANDGUIDELINE={[]} />);
		expect(screen.queryByTestId('icon-ArrowForwardIos')).not.toBeInTheDocument();
	});

	it('opens edit modal with clicked item when user has edit permission', async () => {
		render(<GuidelinesList BRANDGUIDELINE={guidelinesFixture} />);
		expect(screen.getByTestId('modal-open')).toHaveTextContent('false');
		await userEvent.click(screen.getByText('Be respectful'));
		await waitFor(() => {
			expect(screen.getByTestId('modal-open')).toHaveTextContent('true');
			expect(screen.getByTestId('modal-item-title')).toHaveTextContent('Be respectful');
		});
	});

	it('does not open edit modal when user lacks edit permission', async () => {
		(hasPermission as any).mockReturnValue(false);
		render(<GuidelinesList BRANDGUIDELINE={guidelinesFixture} />);
		await userEvent.click(screen.getByText('Be respectful'));
		expect(screen.getByTestId('modal-open')).toHaveTextContent('false');
	});

	it('opens edit modal on Enter key press', async () => {
		render(<GuidelinesList BRANDGUIDELINE={guidelinesFixture} />);
		const row = screen.getByText('Be respectful').closest('[role="button"]') as HTMLElement;
		row.focus();
		await userEvent.keyboard('{Enter}');
		await waitFor(() => {
			expect(screen.getByTestId('modal-open')).toHaveTextContent('true');
		});
	});

	it('opens edit modal on Space key press', async () => {
		render(<GuidelinesList BRANDGUIDELINE={guidelinesFixture} />);
		const row = screen.getByText('No spam').closest('[role="button"]') as HTMLElement;
		row.focus();
		await userEvent.keyboard(' ');
		await waitFor(() => {
			expect(screen.getByTestId('modal-item-title')).toHaveTextContent('No spam');
		});
	});

	it('does not open edit modal on keyboard interaction without edit permission', async () => {
		(hasPermission as any).mockReturnValue(false);
		render(<GuidelinesList BRANDGUIDELINE={guidelinesFixture} />);
		const row = screen.getByText('Be respectful').closest('[role="button"]') as HTMLElement;
		row.focus();
		await userEvent.keyboard('{Enter}');
		expect(screen.getByTestId('modal-open')).toHaveTextContent('false');
	});

	it('refetches guidelines and forwards to onFormSubmit when modal submits successfully', async () => {
		const refreshed = [{ id: 5, title: 'New Rule', description: 'desc', position: 1 }];
		(brandGuidelinesListAPI as any).mockResolvedValue({ code: 200, data: refreshed });
		const onFormSubmit = vi.fn().mockResolvedValue(undefined);
		render(<GuidelinesList BRANDGUIDELINE={guidelinesFixture} onFormSubmit={onFormSubmit} />);
		await userEvent.click(screen.getByTestId('modal-submit'));
		await waitFor(() => {
			expect(brandGuidelinesListAPI).toHaveBeenCalledWith({ is_default: false });
			expect(onFormSubmit).toHaveBeenCalledWith({ id: 1, title: 'updated' });
		});
	});

	it('shows error notification when refetch returns non-200', async () => {
		(brandGuidelinesListAPI as any).mockResolvedValue({ code: 500, data: [] });
		render(<GuidelinesList BRANDGUIDELINE={guidelinesFixture} />);
		await userEvent.click(screen.getByTestId('modal-submit'));
		await waitFor(() => {
			expect(showNotification).toHaveBeenCalledWith(
				'Error',
				'Failed to update the community guidelines list. Please try again.',
			);
		});
	});

	it('logs error when refetch API rejects', async () => {
		const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
		(brandGuidelinesListAPI as any).mockRejectedValue(new Error('boom'));
		render(<GuidelinesList BRANDGUIDELINE={guidelinesFixture} />);
		await userEvent.click(screen.getByTestId('modal-submit'));
		await waitFor(() => {
			expect(errSpy).toHaveBeenCalled();
		});
		errSpy.mockRestore();
	});

	it('updates rendered list when BRANDGUIDELINE prop changes', () => {
		const { rerender } = render(<GuidelinesList BRANDGUIDELINE={guidelinesFixture} />);
		expect(screen.getByText('Be respectful')).toBeInTheDocument();
		rerender(
			<GuidelinesList
				BRANDGUIDELINE={[{ id: 9, title: 'Brand new', description: 'd', position: 1 }]}
			/>,
		);
		expect(screen.queryByText('Be respectful')).not.toBeInTheDocument();
		expect(screen.getByText('Brand new')).toBeInTheDocument();
	});
});
