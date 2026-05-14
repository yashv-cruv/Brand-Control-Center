import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { SponsorshipReview } from '../Review';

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
		CardFooter: ({ children }: { children?: React.ReactNode }) => (
			<div data-testid='card-footer'>{children}</div>
		),
		CardFooterRight: ({ children }: { children?: React.ReactNode }) => (
			<div data-testid='card-footer-right'>{children}</div>
		),
	};
});

vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		isDisable,
		color,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
		color?: string;
	}) => (
		<button onClick={onClick} disabled={isDisable} data-color={color}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: ({ inButton }: { inButton?: boolean; isSmall?: boolean }) => (
		<span data-testid={inButton ? 'button-spinner' : 'page-spinner'} />
	),
}));

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/v2/sponsorship', () => ({
	__esModule: true,
	getSponsorshipDetailsAPI: vi.fn(),
	updateSponsorshipStatusAPI: vi.fn(),
}));

// ─── Utility / router mocks ───────────────────────────────────────────────────
vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

vi.mock('@common/function/permissionUtils', () => ({
	__esModule: true,
	hasPermission: vi.fn(() => true),
}));

vi.mock('@hooks/useBrandRouter', () => ({
	__esModule: true,
	useBrandRouter: vi.fn(() => ({
		replace: vi.fn(() => Promise.resolve()),
		push: vi.fn(() => Promise.resolve()),
	})),
}));

vi.mock('../../../../../menu', () => ({
	__esModule: true,
	dashboardPagesMenu: {
		monetize: {
			subMenu: {
				sponsorship: { path: '/monetize/sponsorship' },
			},
		},
	},
}));

// ─── Sub-component mocks ──────────────────────────────────────────────────────
vi.mock('../ReviewSection', () => ({
	__esModule: true,
	ReviewSection: ({ title, children }: { title: string; children?: React.ReactNode }) => (
		<div data-testid='review-section' data-title={title}>
			{children}
		</div>
	),
}));

vi.mock('../ReviewRow', () => ({
	__esModule: true,
	ReviewRow: ({ label, children }: { label: string; children?: React.ReactNode }) => (
		<div data-testid='review-row' data-label={label}>
			{children}
		</div>
	),
}));

vi.mock('../../BrandHandle', () => ({
	__esModule: true,
	BrandHandle: ({ name }: { name: string; avatar?: string; size?: string }) => (
		<span data-testid='brand-handle' data-name={name}>
			{name}
		</span>
	),
}));

vi.mock('@common/partial/PostTile', () => ({
	__esModule: true,
	PostTileWrapper: ({
		children,
		thumbnail,
		showOverlay,
		remainingCount,
	}: {
		children?: React.ReactNode;
		thumbnail?: string;
		variant?: string;
		showOverlay?: boolean;
		remainingCount?: number;
	}) => (
		<div
			data-testid='post-tile'
			data-thumbnail={thumbnail}
			data-show-overlay={String(showOverlay)}
			data-remaining={remainingCount}>
			{children}
		</div>
	),
	SponsoredPostOverlay: (_props: { postDetails?: any }) => <div data-testid='post-overlay' />,
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { getSponsorshipDetailsAPI, updateSponsorshipStatusAPI } from '@lib/api/v2/sponsorship';
import { useBrandRouter } from '@hooks/useBrandRouter';
import showNotification from '@components/extras/showNotification';
import { hasPermission } from '@common/function/permissionUtils';

const mockGetSponsorshipDetailsAPI = getSponsorshipDetailsAPI as ReturnType<typeof vi.fn>;
const mockUpdateSponsorshipStatusAPI = updateSponsorshipStatusAPI as ReturnType<typeof vi.fn>;
const mockUseBrandRouter = useBrandRouter as ReturnType<typeof vi.fn>;
const mockShowNotification = showNotification as ReturnType<typeof vi.fn>;
const mockHasPermission = hasPermission as ReturnType<typeof vi.fn>;

const mockRouter = {
	replace: vi.fn(() => Promise.resolve()),
	push: vi.fn(() => Promise.resolve()),
};

const makeDetails = (overrides: Record<string, any> = {}) => ({
	_id: 'sp-1',
	title: 'Test Sponsorship',
	type: 'in_feed',
	status: 'draft',
	start_date: '2024-01-15',
	end_date: '2024-12-31',
	budget: 5000,
	brand_seq_id: 1,
	brand_ids: [1],
	brands: [] as { brand_seq_id: number; name: string; logo: string }[],
	video_cpm: 10,
	pacing: 'evenly',
	environments: ['web', 'ios'] as string[],
	placements: [{ _id: 'p1', name: 'Placement 1' }] as { _id: string; name: string }[],
	embeds: [{ _id: 'e1', name: 'Embed 1' }] as { _id: string; name: string }[],
	gtm_track_id: 'GTM-XXXX',
	pixel_url: 'https://pixel.example.com',
	payment_type: 'publisher_direct_payout',
	allow_content_after_takeover: false,
	pin_sponsored_posts_first: false,
	total_videos: 0,
	videos: [] as { uuid: string; description: string; thumb_url: string }[],
	created_at: '2024-01-01',
	updated_at: '2024-01-01',
	...overrides,
});

const mockSuccess = (overrides: Record<string, any> = {}) => ({
	code: 200,
	data: makeDetails(overrides),
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('SponsorshipReview', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockUseBrandRouter.mockReturnValue(mockRouter);
		mockRouter.replace.mockReset();
		mockHasPermission.mockReturnValue(true);
	});

	// ─── Loading state ─────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('shows spinner while API is loading', async () => {
			let resolve!: (v: any) => void;
			const pending = new Promise((res) => (resolve = res));
			mockGetSponsorshipDetailsAPI.mockReturnValue(pending);

			act(() => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			expect(screen.getByTestId('page-spinner')).toBeInTheDocument();

			await act(async () => {
				resolve({ code: 200, data: makeDetails() });
			});
		});

		it('does not show error message while loading', async () => {
			let resolve!: (v: any) => void;
			const pending = new Promise((res) => (resolve = res));
			mockGetSponsorshipDetailsAPI.mockReturnValue(pending);

			act(() => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			expect(
				screen.queryByText('Failed to load sponsorship details.'),
			).not.toBeInTheDocument();

			await act(async () => {
				resolve({ code: 200, data: makeDetails() });
			});
		});

		it('does not show review content while loading', async () => {
			let resolve!: (v: any) => void;
			const pending = new Promise((res) => (resolve = res));
			mockGetSponsorshipDetailsAPI.mockReturnValue(pending);

			act(() => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			expect(screen.queryByText('Review and Confirm Sponsorship')).not.toBeInTheDocument();

			await act(async () => {
				resolve({ code: 200, data: makeDetails() });
			});
		});

		it('hides spinner after API resolves', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess());

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.queryByTestId('page-spinner')).not.toBeInTheDocument();
			});
		});

		it('calls getSponsorshipDetailsAPI with the provided sponsorshipId', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess());

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-42' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(mockGetSponsorshipDetailsAPI).toHaveBeenCalledWith('sp-42');
			});
		});
	});

	// ─── Error state ───────────────────────────────────────────────────────────
	describe('Error state', () => {
		it('shows error message when API returns non-200', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue({ code: 500, data: null });

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByText('Failed to load sponsorship details.')).toBeInTheDocument();
			});
		});

		it('shows error message when API rejects', async () => {
			mockGetSponsorshipDetailsAPI.mockRejectedValue(new Error('Network error'));

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByText('Failed to load sponsorship details.')).toBeInTheDocument();
			});
		});

		it('does not show review content on API failure', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue({ code: 500, data: null });

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(
					screen.queryByText('Review and Confirm Sponsorship'),
				).not.toBeInTheDocument();
			});
		});

		it('does not call getStatus when API returns non-200', async () => {
			const mockGetStatus = vi.fn();
			mockGetSponsorshipDetailsAPI.mockResolvedValue({ code: 404, data: null });

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={mockGetStatus} />);
			});

			await waitFor(() => {
				expect(screen.queryByTestId('page-spinner')).not.toBeInTheDocument();
			});

			expect(mockGetStatus).not.toHaveBeenCalled();
		});

		it('does not call getStatus when API rejects', async () => {
			const mockGetStatus = vi.fn();
			mockGetSponsorshipDetailsAPI.mockRejectedValue(new Error('Network error'));

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={mockGetStatus} />);
			});

			await waitFor(() => {
				expect(screen.queryByTestId('page-spinner')).not.toBeInTheDocument();
			});

			expect(mockGetStatus).not.toHaveBeenCalled();
		});

		it('hides spinner after API failure', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue({ code: 500, data: null });

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.queryByTestId('page-spinner')).not.toBeInTheDocument();
			});
		});
	});

	// ─── Successful data fetch ─────────────────────────────────────────────────
	describe('Successful data fetch', () => {
		it('shows review heading after data loads', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess());

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByText('Review and Confirm Sponsorship')).toBeInTheDocument();
			});
		});

		it('calls getStatus with sponsorship status from response', async () => {
			const mockGetStatus = vi.fn();
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ status: 'live' }));

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={mockGetStatus} />);
			});

			await waitFor(() => {
				expect(mockGetStatus).toHaveBeenCalledWith('live');
			});
		});

		it('displays sponsorship title in review row', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ title: 'My Campaign' }));

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByText('My Campaign')).toBeInTheDocument();
			});
		});

		it('displays "—" for missing title', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ title: '' }));

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				const titleRow = screen
					.getAllByTestId('review-row')
					.find((el) => el.getAttribute('data-label') === 'Sponsorship Title:');
				expect(titleRow).toBeDefined();
				expect(titleRow!.textContent).toContain('—');
			});
		});

		it('displays sponsorship type label', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ type: 'sponsored_post' }));

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByText('Sponsored Post')).toBeInTheDocument();
			});
		});

		it('displays GTM track ID', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(
				mockSuccess({ gtm_track_id: 'GTM-ABC123' }),
			);

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByText('GTM-ABC123')).toBeInTheDocument();
			});
		});

		it('displays "—" for missing GTM track ID', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ gtm_track_id: '' }));

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				const gtmRow = screen
					.getAllByTestId('review-row')
					.find((el) => el.getAttribute('data-label') === 'Google Tag Manager ID:');
				expect(gtmRow!.textContent).toContain('—');
			});
		});

		it('displays pixel URL', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(
				mockSuccess({ pixel_url: 'https://px.example.com' }),
			);

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByText('https://px.example.com')).toBeInTheDocument();
			});
		});

		it('displays video CPM with dollar sign', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ video_cpm: 25 }));

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByText('$25')).toBeInTheDocument();
			});
		});

		it('displays "—" for missing video CPM', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ video_cpm: 0 }));

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				const cpmRow = screen
					.getAllByTestId('review-row')
					.find((el) => el.getAttribute('data-label') === 'Video View CPM:');
				expect(cpmRow!.textContent).toContain('—');
			});
		});

		it('displays total budget with dollar sign and locale formatting', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ budget: 10000 }));

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByText('$10,000')).toBeInTheDocument();
			});
		});

		it('displays pacing as "ASAP" when pacing is asap', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ pacing: 'asap' }));

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByText('ASAP')).toBeInTheDocument();
			});
		});

		it('displays pacing as "Evenly" when pacing is not asap', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ pacing: 'evenly' }));

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByText('Evenly')).toBeInTheDocument();
			});
		});

		it('displays payment type label', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(
				mockSuccess({ payment_type: 'publisher_direct_payout' }),
			);

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByText('Publisher Direct Payout')).toBeInTheDocument();
			});
		});

		it('displays formatted date range for sponsorship period', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(
				mockSuccess({ start_date: '2024-01-15', end_date: '2024-12-31' }),
			);

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByText('1/15/2024 – 12/31/2024')).toBeInTheDocument();
			});
		});

		it('displays "—" for missing dates', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(
				mockSuccess({ start_date: '', end_date: '' }),
			);

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				const periodRow = screen
					.getAllByTestId('review-row')
					.find((el) => el.getAttribute('data-label') === 'Sponsorship Period:');
				expect(periodRow!.textContent).toContain('—');
			});
		});

		it('renders four review sections (Details, Impression Tracking, Earnings, Payments)', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess());

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				const sections = screen.getAllByTestId('review-section');
				const titles = sections.map((s) => s.getAttribute('data-title'));
				expect(titles).toContain('SPONSORSHIP DETAILS');
				expect(titles).toContain('IMPRESSION TRACKING');
				expect(titles).toContain('EARNINGS');
				expect(titles).toContain('PAYMENTS');
			});
		});
	});

	// ─── Environment label ─────────────────────────────────────────────────────
	describe('Environment label', () => {
		it('shows "Global / All Environments" when all 4 environments are set', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(
				mockSuccess({ environments: ['mobileweb', 'web', 'ios', 'android'] }),
			);

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByText('Global / All Environments')).toBeInTheDocument();
			});
		});

		it('shows joined environment labels for partial environments', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(
				mockSuccess({ environments: ['ios', 'android'] }),
			);

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByText('iOS, Android')).toBeInTheDocument();
			});
		});
	});

	// ─── Button text based on status ──────────────────────────────────────────
	describe('Button text based on status', () => {
		const renderWithStatus = async (status: string) => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ status }));
			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});
			await waitFor(() => {
				expect(screen.queryByTestId('page-spinner')).not.toBeInTheDocument();
			});
		};

		it('shows "Resume Sponsorship" for paused status', async () => {
			await renderWithStatus('paused');
			expect(screen.getByRole('button')).toHaveTextContent('Resume Sponsorship');
		});

		it('shows "Resume Sponsorship" for expired status', async () => {
			await renderWithStatus('expired');
			expect(screen.getByRole('button')).toHaveTextContent('Resume Sponsorship');
		});

		it('shows "Update Sponsorship" for live status', async () => {
			await renderWithStatus('live');
			expect(screen.getByRole('button')).toHaveTextContent('Update Sponsorship');
		});

		it('shows "Schedule Sponsored Post" for draft status', async () => {
			await renderWithStatus('draft');
			expect(screen.getByRole('button')).toHaveTextContent('Schedule Sponsored Post');
		});

		it('shows "Schedule Sponsored Post" for unknown status', async () => {
			await renderWithStatus('pending');
			expect(screen.getByRole('button')).toHaveTextContent('Schedule Sponsored Post');
		});
	});

	// ─── Go live button interactions ──────────────────────────────────────────
	describe('Go live button', () => {
		it('is disabled when canEdit is false', async () => {
			mockHasPermission.mockReturnValue(false);
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess());

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByRole('button')).toBeDisabled();
			});
		});

		it('is enabled when canEdit is true', async () => {
			mockHasPermission.mockReturnValue(true);
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess());

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByRole('button')).not.toBeDisabled();
			});
		});

		it('calls updateSponsorshipStatusAPI with "active" on click', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ status: 'draft' }));
			mockUpdateSponsorshipStatusAPI.mockResolvedValue({ code: 200 });

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-42' getStatus={vi.fn()} />);
			});

			await waitFor(() => screen.getByRole('button'));

			await act(async () => {
				fireEvent.click(screen.getByRole('button'));
			});

			expect(mockUpdateSponsorshipStatusAPI).toHaveBeenCalledWith('sp-42', 'active');
		});

		it('shows success notification "Sponsorship scheduled" after activation for non-resumable status', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ status: 'draft' }));
			mockUpdateSponsorshipStatusAPI.mockResolvedValue({ code: 200 });

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => screen.getByRole('button'));

			await act(async () => {
				fireEvent.click(screen.getByRole('button'));
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Success!',
					'Sponsorship scheduled',
				);
			});
		});

		it('shows success notification "Sponsorship resumed" after activation for paused status', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ status: 'paused' }));
			mockUpdateSponsorshipStatusAPI.mockResolvedValue({ code: 200 });

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => screen.getByRole('button'));

			await act(async () => {
				fireEvent.click(screen.getByRole('button'));
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Success!',
					'Sponsorship resumed',
				);
			});
		});

		it('calls router.replace after successful activation', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ status: 'draft' }));
			mockUpdateSponsorshipStatusAPI.mockResolvedValue({ code: 200 });

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => screen.getByRole('button'));

			await act(async () => {
				fireEvent.click(screen.getByRole('button'));
			});

			await waitFor(() => {
				expect(mockRouter.replace).toHaveBeenCalledWith('/monetize/sponsorship');
			});
		});

		it('shows error notification "Failed to schedule sponsorship" when status API returns non-200', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ status: 'draft' }));
			mockUpdateSponsorshipStatusAPI.mockResolvedValue({ code: 500 });

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => screen.getByRole('button'));

			await act(async () => {
				fireEvent.click(screen.getByRole('button'));
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Error!',
					'Failed to schedule sponsorship. Try again',
				);
			});
		});

		it('shows error notification "Failed to resume sponsorship" for paused status on non-200', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ status: 'paused' }));
			mockUpdateSponsorshipStatusAPI.mockResolvedValue({ code: 500 });

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => screen.getByRole('button'));

			await act(async () => {
				fireEvent.click(screen.getByRole('button'));
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Error!',
					'Failed to resume sponsorship. Try again',
				);
			});
		});

		it('shows error notification when status API rejects', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ status: 'draft' }));
			mockUpdateSponsorshipStatusAPI.mockRejectedValue(new Error('Network error'));

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => screen.getByRole('button'));

			await act(async () => {
				fireEvent.click(screen.getByRole('button'));
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalledWith(
					'Error!',
					'Failed to schedule sponsorship. Try again',
				);
			});
		});

		it('does not call router.replace when status API returns non-200', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ status: 'draft' }));
			mockUpdateSponsorshipStatusAPI.mockResolvedValue({ code: 500 });

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => screen.getByRole('button'));

			await act(async () => {
				fireEvent.click(screen.getByRole('button'));
			});

			await waitFor(() => {
				expect(mockShowNotification).toHaveBeenCalled();
			});

			expect(mockRouter.replace).not.toHaveBeenCalled();
		});

		it('does not call updateSponsorshipStatusAPI when canEdit is false', async () => {
			mockHasPermission.mockReturnValue(false);
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ status: 'draft' }));

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => screen.getByRole('button'));

			fireEvent.click(screen.getByRole('button'));

			expect(mockUpdateSponsorshipStatusAPI).not.toHaveBeenCalled();
		});

		it('shows button spinner while activating', async () => {
			let resolve!: (v: any) => void;
			const pending = new Promise((res) => (resolve = res));
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ status: 'draft' }));
			mockUpdateSponsorshipStatusAPI.mockReturnValue(pending);

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => screen.getByRole('button'));

			act(() => {
				fireEvent.click(screen.getByRole('button'));
			});

			expect(screen.getByTestId('button-spinner')).toBeInTheDocument();

			await act(async () => {
				resolve({ code: 200 });
			});
		});

		it('button is disabled while activating', async () => {
			let resolve!: (v: any) => void;
			const pending = new Promise((res) => (resolve = res));
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ status: 'draft' }));
			mockUpdateSponsorshipStatusAPI.mockReturnValue(pending);

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => screen.getByRole('button'));

			act(() => {
				fireEvent.click(screen.getByRole('button'));
			});

			expect(screen.getByRole('button')).toBeDisabled();

			await act(async () => {
				resolve({ code: 200 });
			});
		});

		it('button spinner disappears after activation completes', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ status: 'draft' }));
			mockUpdateSponsorshipStatusAPI.mockResolvedValue({ code: 200 });

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => screen.getByRole('button'));

			await act(async () => {
				fireEvent.click(screen.getByRole('button'));
			});

			await waitFor(() => {
				expect(screen.queryByTestId('button-spinner')).not.toBeInTheDocument();
			});
		});
	});

	// ─── PlacementEmbedValue ───────────────────────────────────────────────────
	describe('PlacementEmbedValue', () => {
		it('shows "All Placements" when placements is null', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ placements: null }));

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByText('All Placements')).toBeInTheDocument();
			});
		});

		it('shows "—" when placements is empty array', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ placements: [] }));

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				const placementRow = screen
					.getAllByTestId('review-row')
					.find((el) => el.getAttribute('data-label') === 'Your Placement:');
				expect(placementRow!.textContent).toContain('—');
			});
		});

		it('shows placement names joined by comma for 3 or fewer placements', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(
				mockSuccess({
					placements: [
						{ _id: 'p1', name: 'Home' },
						{ _id: 'p2', name: 'Feed' },
					],
				}),
			);

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByText('Home, Feed')).toBeInTheDocument();
			});
		});

		it('shows "+N more" for placements exceeding 3', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(
				mockSuccess({
					placements: [
						{ _id: 'p1', name: 'Home' },
						{ _id: 'p2', name: 'Feed' },
						{ _id: 'p3', name: 'Search' },
						{ _id: 'p4', name: 'Profile' },
						{ _id: 'p5', name: 'Explore' },
					],
				}),
			);

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByText('+2 more')).toBeInTheDocument();
			});
		});

		it('shows "All Embeds" when embeds is null', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ embeds: null }));

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByText('All Embeds')).toBeInTheDocument();
			});
		});

		it('shows "—" when embeds is empty array', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ embeds: [] }));

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				const embedRow = screen
					.getAllByTestId('review-row')
					.find((el) => el.getAttribute('data-label') === 'Your Embed:');
				expect(embedRow!.textContent).toContain('—');
			});
		});
	});

	// ─── Brands ────────────────────────────────────────────────────────────────
	describe('Brands section', () => {
		it('renders brand handles when brands are present', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(
				mockSuccess({
					brands: [
						{ brand_seq_id: 1, name: 'Brand A', logo: 'https://example.com/a.png' },
						{ brand_seq_id: 2, name: 'Brand B', logo: 'https://example.com/b.png' },
					],
				}),
			);

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				const handles = screen.getAllByTestId('brand-handle');
				expect(handles).toHaveLength(2);
				expect(handles[0]).toHaveAttribute('data-name', 'Brand A');
				expect(handles[1]).toHaveAttribute('data-name', 'Brand B');
			});
		});

		it('does not render sponsors row when brands is empty', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ brands: [] }));

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				const sponsorsRow = screen
					.queryAllByTestId('review-row')
					.find((el) => el.getAttribute('data-label') === 'Sponsors:');
				expect(sponsorsRow).toBeUndefined();
			});
		});
	});

	// ─── Videos ────────────────────────────────────────────────────────────────
	describe('Videos section', () => {
		it('renders post tiles when videos are present', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(
				mockSuccess({
					videos: [
						{
							uuid: 'v1',
							description: 'Desc 1',
							thumb_url: 'https://example.com/1.jpg',
						},
						{
							uuid: 'v2',
							description: 'Desc 2',
							thumb_url: 'https://example.com/2.jpg',
						},
					],
					total_videos: 2,
				}),
			);

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getAllByTestId('post-tile')).toHaveLength(2);
			});
		});

		it('does not render videos row when videos is empty', async () => {
			mockGetSponsorshipDetailsAPI.mockResolvedValue(mockSuccess({ videos: [] }));

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.queryByTestId('post-tile')).not.toBeInTheDocument();
			});
		});

		it('renders at most 4 post tiles', async () => {
			const videos = Array.from({ length: 6 }, (_, i) => ({
				uuid: `v${i}`,
				description: `Desc ${i}`,
				thumb_url: `https://example.com/${i}.jpg`,
			}));

			mockGetSponsorshipDetailsAPI.mockResolvedValue(
				mockSuccess({ videos, total_videos: 6 }),
			);

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getAllByTestId('post-tile')).toHaveLength(4);
			});
		});

		it('shows remaining count overlay on the last tile when total exceeds displayed', async () => {
			const videos = Array.from({ length: 4 }, (_, i) => ({
				uuid: `v${i}`,
				description: `Desc ${i}`,
				thumb_url: `https://example.com/${i}.jpg`,
			}));

			mockGetSponsorshipDetailsAPI.mockResolvedValue(
				mockSuccess({ videos, total_videos: 7 }),
			);

			await act(async () => {
				render(<SponsorshipReview sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				const tiles = screen.getAllByTestId('post-tile');
				const lastTile = tiles[tiles.length - 1];
				expect(lastTile.getAttribute('data-show-overlay')).toBe('true');
				expect(lastTile.getAttribute('data-remaining')).toBe('4');
			});
		});
	});
});
