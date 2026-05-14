import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import GroupHeader from '../GroupHeader';

// ─── CustomClips mock ─────────────────────────────────────────────────────────
vi.mock('@common/partial/OnboardSteps/BuildCommunities/CustomClips', () => ({
	__esModule: true,
	default: ({ type }: { type?: string }) => <div data-testid='custom-clips' data-type={type} />,
}));

// ─── Icon mock ────────────────────────────────────────────────────────────────
vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({
		icon,
		onClick,
		className,
	}: {
		icon?: string;
		onClick?: () => void;
		className?: string;
	}) => <span data-testid={`icon-${icon}`} className={className} onClick={onClick} />,
}));

// ─── ClipboardCopyIcon mock ───────────────────────────────────────────────────
vi.mock('@components/ClipboardCopyIcon', () => ({
	__esModule: true,
	default: ({ content, type }: { content?: string; type?: string }) => (
		<span data-testid='clipboard-copy-icon' data-content={content} data-type={type} />
	),
}));

// ─── Tooltips mock — renders children transparently ───────────────────────────
vi.mock('@components/bootstrap/Tooltips', () => ({
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

// ─── generateShareUrl mock ────────────────────────────────────────────────────
vi.mock('@common/function/generateShareUrl', () => ({
	__esModule: true,
	generateShareUrl: (type: string, slug: string) => `https://share.example.com/${type}/${slug}`,
}));

// ─── Shared props ─────────────────────────────────────────────────────────────
const defaultProps = {
	title: 'My Group',
	slug: 'my-group',
	subTitle: 'Group subtitle',
	isNew: false,
	count: 0,
	aiGenerated: false,
	status: 'pending',
	openEditGroup: vi.fn(),
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('GroupHeader', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ─── Basic rendering ────────────────────────────────────────────────────────
	describe('Basic rendering', () => {
		it('renders the title', () => {
			render(<GroupHeader {...defaultProps} />);
			expect(screen.getByText('My Group')).toBeInTheDocument();
		});

		it('renders the subTitle', () => {
			render(<GroupHeader {...defaultProps} />);
			expect(screen.getByText('Group subtitle')).toBeInTheDocument();
		});

		it('renders CustomClips with type "acm"', () => {
			render(<GroupHeader {...defaultProps} />);
			expect(screen.getByTestId('custom-clips')).toHaveAttribute('data-type', 'acm');
		});
	});

	// ─── AI Generated icon ──────────────────────────────────────────────────────
	describe('AI Generated icon (AutoFixHigh)', () => {
		it('shows AutoFixHigh icon when aiGenerated is true', () => {
			render(<GroupHeader {...defaultProps} aiGenerated={true} />);
			expect(screen.getByTestId('icon-AutoFixHigh')).toBeInTheDocument();
		});

		it('does NOT show AutoFixHigh icon when aiGenerated is false', () => {
			render(<GroupHeader {...defaultProps} aiGenerated={false} />);
			expect(screen.queryByTestId('icon-AutoFixHigh')).not.toBeInTheDocument();
		});
	});

	// ─── Edit icon ──────────────────────────────────────────────────────────────
	describe('Edit icon', () => {
		it('shows Edit icon when isNew=true and status is not "approved"', () => {
			render(<GroupHeader {...defaultProps} isNew={true} status='pending' />);
			expect(screen.getByTestId('icon-Edit')).toBeInTheDocument();
		});

		it('shows Edit icon when isNew=true and status is "rejected"', () => {
			render(<GroupHeader {...defaultProps} isNew={true} status='rejected' />);
			expect(screen.getByTestId('icon-Edit')).toBeInTheDocument();
		});

		it('does NOT show Edit icon when isNew is false', () => {
			render(<GroupHeader {...defaultProps} isNew={false} status='pending' />);
			expect(screen.queryByTestId('icon-Edit')).not.toBeInTheDocument();
		});

		it('does NOT show Edit icon when isNew=true but status is "approved"', () => {
			render(<GroupHeader {...defaultProps} isNew={true} status='approved' />);
			expect(screen.queryByTestId('icon-Edit')).not.toBeInTheDocument();
		});

		it('calls openEditGroup when Edit icon is clicked', () => {
			const openEditGroup = vi.fn();
			render(
				<GroupHeader
					{...defaultProps}
					isNew={true}
					status='pending'
					openEditGroup={openEditGroup}
				/>,
			);
			fireEvent.click(screen.getByTestId('icon-Edit'));
			expect(openEditGroup).toHaveBeenCalledOnce();
		});
	});

	// ─── ClipboardCopyIcon ──────────────────────────────────────────────────────
	describe('ClipboardCopyIcon', () => {
		it('shows ClipboardCopyIcon when status is "approved"', () => {
			render(<GroupHeader {...defaultProps} status='approved' />);
			expect(screen.getByTestId('clipboard-copy-icon')).toBeInTheDocument();
		});

		it('does NOT show ClipboardCopyIcon when status is "pending"', () => {
			render(<GroupHeader {...defaultProps} status='pending' />);
			expect(screen.queryByTestId('clipboard-copy-icon')).not.toBeInTheDocument();
		});

		it('does NOT show ClipboardCopyIcon when status is "rejected"', () => {
			render(<GroupHeader {...defaultProps} status='rejected' />);
			expect(screen.queryByTestId('clipboard-copy-icon')).not.toBeInTheDocument();
		});

		it('passes a generated share URL using the slug', () => {
			render(<GroupHeader {...defaultProps} status='approved' slug='my-group' />);
			expect(screen.getByTestId('clipboard-copy-icon')).toHaveAttribute(
				'data-content',
				'https://share.example.com/loop/my-group',
			);
		});
	});

	// ─── Count badge ────────────────────────────────────────────────────────────
	describe('Count badge', () => {
		it('shows count badge when count is greater than 0', () => {
			render(<GroupHeader {...defaultProps} count={5} />);
			expect(screen.getByText('5')).toBeInTheDocument();
		});

		it('shows count of 1 correctly', () => {
			render(<GroupHeader {...defaultProps} count={1} />);
			expect(screen.getByText('1')).toBeInTheDocument();
		});

		it('does NOT show count badge when count is 0', () => {
			render(<GroupHeader {...defaultProps} count={0} />);
			expect(screen.queryByText('0')).not.toBeInTheDocument();
		});
	});
});
