import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { Sponsorship } from '../Sponsorship';

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => {
	const Card = ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='card'>{children}</div>
	);
	return {
		__esModule: true,
		default: Card,
		CardBody: ({ children }: { children?: React.ReactNode }) => (
			<div data-testid='card-body'>{children}</div>
		),
	};
});

// ─── Store mock ───────────────────────────────────────────────────────────────
vi.mock('@providers/store', () => ({
	__esModule: true,
	useOptionsStore: {
		getState: vi.fn(() => ({
			brand: { brand_id: 'brand-123' },
		})),
	},
}));

// ─── Sub-component mocks ──────────────────────────────────────────────────────
let capturedSetSponsorships: ((s: any[]) => void) | null = null;
let capturedSetIsLoading: ((v: boolean) => void) | null = null;
let capturedSetSelectedSponsorshipId: ((id: string) => void) | null = null;

vi.mock('../Sidebar', () => ({
	__esModule: true,
	SponsorshipSidebar: ({
		sponsorships,
		setSponsorships,
		isLoading,
		setIsLoading,
		selectedSponsorshipId,
		setSelectedSponsorshipId,
	}: {
		sponsorships: any[];
		setSponsorships: (s: any[]) => void;
		isLoading: boolean;
		setIsLoading: (v: boolean) => void;
		selectedSponsorshipId: string;
		setSelectedSponsorshipId: (id: string) => void;
	}) => {
		capturedSetSponsorships = setSponsorships;
		capturedSetIsLoading = setIsLoading;
		capturedSetSelectedSponsorshipId = setSelectedSponsorshipId;
		return (
			<div data-testid='sponsorship-sidebar'>
				<span data-testid='sidebar-sponsorships-count'>{sponsorships.length}</span>
				<span data-testid='sidebar-is-loading'>{String(isLoading)}</span>
				<span data-testid='sidebar-selected-id'>{selectedSponsorshipId}</span>
			</div>
		);
	},
}));

vi.mock('../SponsorshipDetails', () => ({
	__esModule: true,
	SponsorshipDetailsInitial: () => <div data-testid='sponsorship-details-initial' />,
}));

vi.mock('@common/partial/CommonAnalyticsDashboard', () => ({
	__esModule: true,
	default: ({
		dashboardID,
		urlParams,
	}: {
		dashboardID: string;
		urlParams: Record<string, any>;
		supersetID?: string;
		iframeWrapperStyles?: React.CSSProperties;
	}) => (
		<div data-testid='analytics-dashboard'>
			<span data-testid='dashboard-id'>{dashboardID}</span>
			<span data-testid='url-params'>{JSON.stringify(urlParams)}</span>
		</div>
	),
}));

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('Sponsorship', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedSetSponsorships = null;
		capturedSetIsLoading = null;
		capturedSetSelectedSponsorshipId = null;
	});

	// ─── Initial render ────────────────────────────────────────────────────────
	describe('Initial render', () => {
		it('renders SponsorshipSidebar', () => {
			render(<Sponsorship />);
			expect(screen.getByTestId('sponsorship-sidebar')).toBeInTheDocument();
		});

		it('shows SponsorshipDetailsInitial when not loading and no sponsorships', () => {
			render(<Sponsorship />);
			expect(screen.getByTestId('sponsorship-details-initial')).toBeInTheDocument();
		});

		it('does not render AnalyticsDashboard on initial render', () => {
			render(<Sponsorship />);
			expect(screen.queryByTestId('analytics-dashboard')).not.toBeInTheDocument();
		});

		it('passes empty sponsorships array to sidebar on initial render', () => {
			render(<Sponsorship />);
			expect(screen.getByTestId('sidebar-sponsorships-count').textContent).toBe('0');
		});

		it('passes isLoading=false to sidebar on initial render', () => {
			render(<Sponsorship />);
			expect(screen.getByTestId('sidebar-is-loading').textContent).toBe('false');
		});

		it('passes selectedSponsorshipId="0" to sidebar on initial render', () => {
			render(<Sponsorship />);
			expect(screen.getByTestId('sidebar-selected-id').textContent).toBe('0');
		});
	});

	// ─── Loading state ─────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('hides SponsorshipDetailsInitial while isLoading is true', async () => {
			render(<Sponsorship />);

			await act(async () => {
				capturedSetIsLoading!(true);
			});

			expect(screen.queryByTestId('sponsorship-details-initial')).not.toBeInTheDocument();
		});

		it('shows AnalyticsDashboard while isLoading is true', async () => {
			render(<Sponsorship />);

			await act(async () => {
				capturedSetIsLoading!(true);
			});

			expect(screen.getByTestId('analytics-dashboard')).toBeInTheDocument();
		});

		it('shows SponsorshipDetailsInitial again after loading finishes with no sponsorships', async () => {
			render(<Sponsorship />);

			await act(async () => {
				capturedSetIsLoading!(true);
			});

			await act(async () => {
				capturedSetIsLoading!(false);
			});

			expect(screen.getByTestId('sponsorship-details-initial')).toBeInTheDocument();
			expect(screen.queryByTestId('analytics-dashboard')).not.toBeInTheDocument();
		});

		it('reflects updated isLoading value in sidebar', async () => {
			render(<Sponsorship />);

			await act(async () => {
				capturedSetIsLoading!(true);
			});

			expect(screen.getByTestId('sidebar-is-loading').textContent).toBe('true');
		});
	});

	// ─── With sponsorships ─────────────────────────────────────────────────────
	describe('With sponsorships', () => {
		const mockSponsorships = [
			{ _id: 'sp-1', name: 'Sponsorship 1' },
			{ _id: 'sp-2', name: 'Sponsorship 2' },
		];

		it('renders AnalyticsDashboard when sponsorships are loaded', async () => {
			render(<Sponsorship />);

			await act(async () => {
				capturedSetSponsorships!(mockSponsorships as any);
			});

			expect(screen.getByTestId('analytics-dashboard')).toBeInTheDocument();
		});

		it('hides SponsorshipDetailsInitial when sponsorships are present', async () => {
			render(<Sponsorship />);

			await act(async () => {
				capturedSetSponsorships!(mockSponsorships as any);
			});

			expect(screen.queryByTestId('sponsorship-details-initial')).not.toBeInTheDocument();
		});

		it('passes dashboardID="grow-sponsorship" to AnalyticsDashboard', async () => {
			render(<Sponsorship />);

			await act(async () => {
				capturedSetSponsorships!(mockSponsorships as any);
			});

			expect(screen.getByTestId('dashboard-id').textContent).toBe('grow-sponsorship');
		});

		it('updates sidebar sponsorships count after setSponsorships is called', async () => {
			render(<Sponsorship />);

			await act(async () => {
				capturedSetSponsorships!(mockSponsorships as any);
			});

			expect(screen.getByTestId('sidebar-sponsorships-count').textContent).toBe('2');
		});
	});

	// ─── urlParams based on selectedSponsorshipId ──────────────────────────────
	describe('urlParams passed to AnalyticsDashboard', () => {
		const mockSponsorships = [{ _id: 'sp-1', name: 'Sponsorship 1' }];

		it('passes brand_id in urlParams when selectedSponsorshipId is "0"', async () => {
			render(<Sponsorship />);

			await act(async () => {
				capturedSetSponsorships!(mockSponsorships as any);
			});

			const urlParams = JSON.parse(screen.getByTestId('url-params').textContent!);
			expect(urlParams).toEqual({ brand_id: 'brand-123' });
		});

		it('passes sponsorship_id in urlParams when a specific sponsorship is selected', async () => {
			render(<Sponsorship />);

			await act(async () => {
				capturedSetSponsorships!(mockSponsorships as any);
				capturedSetSelectedSponsorshipId!('sp-1');
			});

			const urlParams = JSON.parse(screen.getByTestId('url-params').textContent!);
			expect(urlParams).toEqual({ sponsorship_id: 'sp-1' });
		});

		it('switches back to brand_id urlParams when selectedSponsorshipId is reset to "0"', async () => {
			render(<Sponsorship />);

			await act(async () => {
				capturedSetSponsorships!(mockSponsorships as any);
				capturedSetSelectedSponsorshipId!('sp-1');
			});

			await act(async () => {
				capturedSetSelectedSponsorshipId!('0');
			});

			const urlParams = JSON.parse(screen.getByTestId('url-params').textContent!);
			expect(urlParams).toEqual({ brand_id: 'brand-123' });
		});

		it('reflects updated selectedSponsorshipId in sidebar', async () => {
			render(<Sponsorship />);

			await act(async () => {
				capturedSetSelectedSponsorshipId!('sp-42');
			});

			expect(screen.getByTestId('sidebar-selected-id').textContent).toBe('sp-42');
		});
	});
});
