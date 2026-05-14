import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import CommunityGuidelines from '../GeneralCommunityGuidelines';

// ─── API mock ─────────────────────────────────────────────────────────────────
vi.mock('@lib/api/onbordingstep', () => ({
	__esModule: true,
	brandGuidelinesListAPI: vi.fn(),
}));

// ─── Permission mock ──────────────────────────────────────────────────────────
vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
		icon,
		color,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
		icon?: string;
		color?: string;
		isLink?: boolean;
		className?: string;
	}) => (
		<button
			data-testid={`button-${typeof children === 'string' ? children.trim() : (icon ?? 'default')}`}
			disabled={isDisable}
			onClick={onClick}>
			{children}
		</button>
	),
}));

// ─── Sub-component mocks ──────────────────────────────────────────────────────
let capturedAddOnSubmit: ((data: any) => Promise<void>) | null = null;
let capturedEditOnSubmit: ((data: any) => Promise<void>) | null = null;
let capturedAddIsOpen = false;
let capturedEditIsOpen = false;

vi.mock('@common/partial/OnboardSteps/BrandGuidelines/AddGuidelineModal', () => ({
	__esModule: true,
	default: ({
		isOpenAddGuideline,
		setIsOpenAddGuideline,
		onSubmit,
	}: {
		isOpenAddGuideline: boolean;
		setIsOpenAddGuideline: (v: boolean) => void;
		onSubmit: (data: any) => Promise<void>;
		defaultGuidelines?: any[];
		oldGuidelines?: any[];
		kind?: string;
	}) => {
		capturedAddIsOpen = isOpenAddGuideline;
		capturedAddOnSubmit = onSubmit;
		return isOpenAddGuideline ? (
			<div data-testid='add-guideline-modal'>
				<button
					data-testid='add-guideline-submit'
					onClick={() => onSubmit({ title: 'New', description: 'New guideline' })}>
					Submit
				</button>
				<button
					data-testid='add-guideline-close'
					onClick={() => setIsOpenAddGuideline(false)}>
					Close
				</button>
			</div>
		) : null;
	},
}));

vi.mock('@common/partial/OnboardSteps/BrandGuidelines/EditGuidelinesModal', () => ({
	__esModule: true,
	default: ({
		isOpenEditGuideline,
		setIsOpenEditGuideline,
		onSubmit,
	}: {
		isOpenEditGuideline: boolean;
		setIsOpenEditGuideline: (v: boolean) => void;
		guidelines?: any[];
		onGuidelines?: (items: any[]) => void;
		onSubmit: (data: any) => Promise<void>;
		kind?: string;
	}) => {
		capturedEditIsOpen = isOpenEditGuideline;
		capturedEditOnSubmit = onSubmit;
		return isOpenEditGuideline ? (
			<div data-testid='edit-guideline-modal'>
				<button
					data-testid='edit-guideline-close'
					onClick={() => setIsOpenEditGuideline(false)}>
					Close
				</button>
			</div>
		) : null;
	},
}));

vi.mock('@common/partial/OnboardSteps/BrandGuidelines/GuidelinesList', () => ({
	__esModule: true,
	default: ({
		BRANDGUIDELINE,
	}: {
		BRANDGUIDELINE: any[];
		onFormSubmit?: (data: any) => Promise<void>;
		kind?: string;
	}) => (
		<div data-testid='guidelines-list'>
			<span data-testid='guidelines-count'>{BRANDGUIDELINE.length}</span>
		</div>
	),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { brandGuidelinesListAPI } from '@lib/api/onbordingstep';
import { hasPermission } from '@common/function/permissionUtils';

const mockBrandGuidelinesListAPI = brandGuidelinesListAPI as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

const mockGuidelines = [
	{ id: 1, title: 'Guideline 1', description: 'Description 1' },
	{ id: 2, title: 'Guideline 2', description: 'Description 2' },
];

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('CommunityGuidelines', () => {
	const mockOnSave = vi.fn().mockResolvedValue(undefined);

	beforeEach(() => {
		vi.clearAllMocks();
		capturedAddIsOpen = false;
		capturedEditIsOpen = false;
		capturedAddOnSubmit = null;
		capturedEditOnSubmit = null;
		mockHasPermission.mockReturnValue(true);
		mockBrandGuidelinesListAPI.mockResolvedValue({ data: [] });
	});

	// ─── Rendering ────────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('shows "Community Guidelines" label', async () => {
			await act(async () => {
				render(<CommunityGuidelines guidelinesList={[]} onSave={mockOnSave} />);
			});
			expect(screen.getByText('Community Guidelines')).toBeInTheDocument();
		});

		it('shows description text about guidelines', async () => {
			await act(async () => {
				render(<CommunityGuidelines guidelinesList={[]} onSave={mockOnSave} />);
			});
			expect(screen.getByText(/Guidelines help set expectations/)).toBeInTheDocument();
		});

		it('renders GuidelinesList component', async () => {
			await act(async () => {
				render(<CommunityGuidelines guidelinesList={[]} onSave={mockOnSave} />);
			});
			expect(screen.getByTestId('guidelines-list')).toBeInTheDocument();
		});

		it('passes guidelinesList to GuidelinesList', async () => {
			await act(async () => {
				render(<CommunityGuidelines guidelinesList={mockGuidelines} onSave={mockOnSave} />);
			});
			expect(screen.getByTestId('guidelines-count').textContent).toBe('2');
		});
	});

	// ─── API call ─────────────────────────────────────────────────────────────
	describe('API call', () => {
		it('calls brandGuidelinesListAPI on mount', async () => {
			await act(async () => {
				render(<CommunityGuidelines guidelinesList={[]} onSave={mockOnSave} />);
			});
			expect(mockBrandGuidelinesListAPI).toHaveBeenCalledWith({ is_default: true });
		});
	});

	// ─── Add Guideline button ─────────────────────────────────────────────────
	describe('Add Guideline button', () => {
		it('shows "Create Guidelines" text when no guidelines exist', async () => {
			await act(async () => {
				render(<CommunityGuidelines guidelinesList={[]} onSave={mockOnSave} />);
			});
			expect(screen.getByTestId('button-Create Guidelines')).toBeInTheDocument();
		});

		it('shows "Add Guideline" text when guidelines exist', async () => {
			await act(async () => {
				render(<CommunityGuidelines guidelinesList={mockGuidelines} onSave={mockOnSave} />);
			});
			expect(screen.getByTestId('button-Add Guideline')).toBeInTheDocument();
		});

		it('Add Guideline button disabled without edit permission', async () => {
			mockHasPermission.mockReturnValue(false);
			await act(async () => {
				render(<CommunityGuidelines guidelinesList={[]} onSave={mockOnSave} />);
			});
			expect(screen.getByTestId('button-Create Guidelines')).toBeDisabled();
		});

		it('Add Guideline button enabled with edit permission', async () => {
			await act(async () => {
				render(<CommunityGuidelines guidelinesList={[]} onSave={mockOnSave} />);
			});
			expect(screen.getByTestId('button-Create Guidelines')).not.toBeDisabled();
		});

		it('opens AddGuideline modal when Add Guideline button is clicked', async () => {
			await act(async () => {
				render(<CommunityGuidelines guidelinesList={[]} onSave={mockOnSave} />);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Create Guidelines'));
			});

			expect(screen.getByTestId('add-guideline-modal')).toBeInTheDocument();
		});
	});

	// ─── Edit button ──────────────────────────────────────────────────────────
	describe('Edit button', () => {
		it('does not show Edit button when no guidelines', async () => {
			await act(async () => {
				render(<CommunityGuidelines guidelinesList={[]} onSave={mockOnSave} />);
			});
			expect(screen.queryByTestId('button-Edit')).not.toBeInTheDocument();
		});

		it('shows Edit button when guidelines exist', async () => {
			await act(async () => {
				render(<CommunityGuidelines guidelinesList={mockGuidelines} onSave={mockOnSave} />);
			});
			expect(screen.getByTestId('button-Edit')).toBeInTheDocument();
		});

		it('Edit button is disabled without edit permission', async () => {
			mockHasPermission.mockReturnValue(false);
			await act(async () => {
				render(<CommunityGuidelines guidelinesList={mockGuidelines} onSave={mockOnSave} />);
			});
			expect(screen.getByTestId('button-Edit')).toBeDisabled();
		});

		it('opens EditGuidelines modal when Edit button is clicked', async () => {
			await act(async () => {
				render(<CommunityGuidelines guidelinesList={mockGuidelines} onSave={mockOnSave} />);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Edit'));
			});

			expect(screen.getByTestId('edit-guideline-modal')).toBeInTheDocument();
		});

		it('closes EditGuidelines modal when it is toggled again', async () => {
			await act(async () => {
				render(<CommunityGuidelines guidelinesList={mockGuidelines} onSave={mockOnSave} />);
			});

			// Open
			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Edit'));
			});
			expect(screen.getByTestId('edit-guideline-modal')).toBeInTheDocument();

			// Close
			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Edit'));
			});
			expect(screen.queryByTestId('edit-guideline-modal')).not.toBeInTheDocument();
		});
	});

	// ─── onSave propagation ───────────────────────────────────────────────────
	describe('onSave propagation', () => {
		it('calls onSave when AddGuideline modal submits', async () => {
			await act(async () => {
				render(<CommunityGuidelines guidelinesList={[]} onSave={mockOnSave} />);
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('button-Create Guidelines'));
			});

			await act(async () => {
				fireEvent.click(screen.getByTestId('add-guideline-submit'));
			});

			expect(mockOnSave).toHaveBeenCalled();
		});
	});
});
