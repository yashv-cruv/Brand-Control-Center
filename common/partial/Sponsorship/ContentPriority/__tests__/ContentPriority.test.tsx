import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { ContentPriority } from '../ContentPriority';

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/v2/sponsorship', () => ({
	__esModule: true,
	getSponsoredDetailsAPI: vi.fn(),
	getSponsoredPostsAPI: vi.fn(),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <div data-testid='spinner' />,
}));

// ─── Sub-component mocks ──────────────────────────────────────────────────────
vi.mock('../ContentPriorityTable', () => ({
	__esModule: true,
	ContentPriorityTable: ({ sponsorshipId, data }: { sponsorshipId: string; data: any[] }) => (
		<div data-testid='content-priority-table'>
			<span data-testid='sponsorship-id'>{sponsorshipId}</span>
			<span data-testid='posts-count'>{data.length}</span>
			{data.map((post: any, idx: number) => (
				<div
					key={idx}
					data-testid={`post-${idx}`}
					data-active={String(post.activeStatus)}
					data-id={post.id}
				/>
			))}
		</div>
	),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { getSponsoredDetailsAPI, getSponsoredPostsAPI } from '@lib/api/v2/sponsorship';

const mockGetSponsoredDetailsAPI = getSponsoredDetailsAPI as ReturnType<typeof vi.fn>;
const mockGetSponsoredPostsAPI = getSponsoredPostsAPI as ReturnType<typeof vi.fn>;

const makeVideo = (idx: number, hasCTALink = false) => ({
	uuid: `uuid-${idx}`,
	nickname: `brand-${idx}`,
	thumb_url: `https://example.com/thumb-${idx}.jpg`,
	description: `Description ${idx}`,
	linkouts: hasCTALink ? [{ cta_link: 'https://example.com', cta_text: 'Click' }] : [],
	pixel_url: '',
	gtm_track_id: '',
});

const mockDetailsSuccess = (status = 'live') => ({
	code: 200,
	data: { _id: 'sponsorship-1', status },
});

const mockPostsSuccess = (videos: any[] = [makeVideo(0)]) => ({
	code: 200,
	data: { videos },
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ContentPriority', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ─── Loading state ─────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('shows spinner while APIs are loading', async () => {
			let resolve!: (v: any) => void;
			const pendingPromise = new Promise((res) => (resolve = res));
			mockGetSponsoredDetailsAPI.mockReturnValue(pendingPromise);
			mockGetSponsoredPostsAPI.mockReturnValue(pendingPromise);

			act(() => {
				render(<ContentPriority sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			expect(screen.getByTestId('spinner')).toBeInTheDocument();

			await act(async () => {
				resolve({ code: 200, data: { status: 'live', videos: [] } });
			});
		});

		it('does not render ContentPriorityTable while loading', async () => {
			let resolve!: (v: any) => void;
			const pendingPromise = new Promise((res) => (resolve = res));
			mockGetSponsoredDetailsAPI.mockReturnValue(pendingPromise);
			mockGetSponsoredPostsAPI.mockReturnValue(pendingPromise);

			act(() => {
				render(<ContentPriority sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			expect(screen.queryByTestId('content-priority-table')).not.toBeInTheDocument();

			await act(async () => {
				resolve({ code: 200, data: { status: 'live', videos: [] } });
			});
		});

		it('hides spinner after APIs resolve', async () => {
			mockGetSponsoredDetailsAPI.mockResolvedValue(mockDetailsSuccess());
			mockGetSponsoredPostsAPI.mockResolvedValue(mockPostsSuccess());

			await act(async () => {
				render(<ContentPriority sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
			});
		});
	});

	// ─── Successful data fetch ─────────────────────────────────────────────────
	describe('Successful data fetch', () => {
		it('renders ContentPriorityTable after loading completes', async () => {
			mockGetSponsoredDetailsAPI.mockResolvedValue(mockDetailsSuccess());
			mockGetSponsoredPostsAPI.mockResolvedValue(mockPostsSuccess());

			await act(async () => {
				render(<ContentPriority sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('content-priority-table')).toBeInTheDocument();
			});
		});

		it('passes correct sponsorshipId to ContentPriorityTable', async () => {
			mockGetSponsoredDetailsAPI.mockResolvedValue(mockDetailsSuccess());
			mockGetSponsoredPostsAPI.mockResolvedValue(mockPostsSuccess());

			await act(async () => {
				render(<ContentPriority sponsorshipId='sp-42' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('sponsorship-id').textContent).toBe('sp-42');
			});
		});

		it('passes mapped posts to ContentPriorityTable', async () => {
			const videos = [makeVideo(0), makeVideo(1), makeVideo(2)];
			mockGetSponsoredDetailsAPI.mockResolvedValue(mockDetailsSuccess());
			mockGetSponsoredPostsAPI.mockResolvedValue(mockPostsSuccess(videos));

			await act(async () => {
				render(<ContentPriority sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('posts-count').textContent).toBe('3');
			});
		});

		it('calls getStatus with sponsorship status from details response', async () => {
			const mockGetStatus = vi.fn();
			mockGetSponsoredDetailsAPI.mockResolvedValue(mockDetailsSuccess('draft'));
			mockGetSponsoredPostsAPI.mockResolvedValue(mockPostsSuccess());

			await act(async () => {
				render(<ContentPriority sponsorshipId='sp-1' getStatus={mockGetStatus} />);
			});

			await waitFor(() => {
				expect(mockGetStatus).toHaveBeenCalledWith('draft');
			});
		});

		it('calls both APIs with the provided sponsorshipId', async () => {
			mockGetSponsoredDetailsAPI.mockResolvedValue(mockDetailsSuccess());
			mockGetSponsoredPostsAPI.mockResolvedValue(mockPostsSuccess());

			await act(async () => {
				render(<ContentPriority sponsorshipId='sp-test' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(mockGetSponsoredDetailsAPI).toHaveBeenCalledWith('sp-test');
				expect(mockGetSponsoredPostsAPI).toHaveBeenCalledWith('sp-test');
			});
		});

		it('sets activeStatus=true for videos that have a cta_link', async () => {
			const videos = [makeVideo(0, true)];
			mockGetSponsoredDetailsAPI.mockResolvedValue(mockDetailsSuccess());
			mockGetSponsoredPostsAPI.mockResolvedValue(mockPostsSuccess(videos));

			await act(async () => {
				render(<ContentPriority sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('post-0')).toHaveAttribute('data-active', 'true');
			});
		});

		it('sets activeStatus=false for videos without a cta_link', async () => {
			const videos = [makeVideo(0, false)];
			mockGetSponsoredDetailsAPI.mockResolvedValue(mockDetailsSuccess());
			mockGetSponsoredPostsAPI.mockResolvedValue(mockPostsSuccess(videos));

			await act(async () => {
				render(<ContentPriority sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('post-0')).toHaveAttribute('data-active', 'false');
			});
		});

		it('assigns string index as id for each mapped post', async () => {
			const videos = [makeVideo(0), makeVideo(1)];
			mockGetSponsoredDetailsAPI.mockResolvedValue(mockDetailsSuccess());
			mockGetSponsoredPostsAPI.mockResolvedValue(mockPostsSuccess(videos));

			await act(async () => {
				render(<ContentPriority sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('post-0')).toHaveAttribute('data-id', '0');
				expect(screen.getByTestId('post-1')).toHaveAttribute('data-id', '1');
			});
		});

		it('renders empty posts list when videos array is empty', async () => {
			mockGetSponsoredDetailsAPI.mockResolvedValue(mockDetailsSuccess());
			mockGetSponsoredPostsAPI.mockResolvedValue(mockPostsSuccess([]));

			await act(async () => {
				render(<ContentPriority sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('posts-count').textContent).toBe('0');
			});
		});
	});

	// ─── API failure cases ─────────────────────────────────────────────────────
	describe('API failure cases', () => {
		it('renders ContentPriorityTable with empty posts when details API returns non-200', async () => {
			mockGetSponsoredDetailsAPI.mockResolvedValue({ code: 500, data: null });
			mockGetSponsoredPostsAPI.mockResolvedValue(mockPostsSuccess());

			await act(async () => {
				render(<ContentPriority sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('content-priority-table')).toBeInTheDocument();
				expect(screen.getByTestId('posts-count').textContent).toBe('0');
			});
		});

		it('does not call getStatus when details API returns non-200', async () => {
			const mockGetStatus = vi.fn();
			mockGetSponsoredDetailsAPI.mockResolvedValue({ code: 500, data: null });
			mockGetSponsoredPostsAPI.mockResolvedValue(mockPostsSuccess());

			await act(async () => {
				render(<ContentPriority sponsorshipId='sp-1' getStatus={mockGetStatus} />);
			});

			await waitFor(() => {
				expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
			});

			expect(mockGetStatus).not.toHaveBeenCalled();
		});

		it('renders ContentPriorityTable with empty posts when posts API returns non-200', async () => {
			mockGetSponsoredDetailsAPI.mockResolvedValue(mockDetailsSuccess());
			mockGetSponsoredPostsAPI.mockResolvedValue({ code: 404, data: null });

			await act(async () => {
				render(<ContentPriority sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('posts-count').textContent).toBe('0');
			});
		});

		it('does not call getStatus when posts API returns non-200', async () => {
			const mockGetStatus = vi.fn();
			mockGetSponsoredDetailsAPI.mockResolvedValue(mockDetailsSuccess());
			mockGetSponsoredPostsAPI.mockResolvedValue({ code: 404, data: null });

			await act(async () => {
				render(<ContentPriority sponsorshipId='sp-1' getStatus={mockGetStatus} />);
			});

			await waitFor(() => {
				expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
			});

			expect(mockGetStatus).not.toHaveBeenCalled();
		});

		it('renders ContentPriorityTable with empty posts when Promise rejects', async () => {
			mockGetSponsoredDetailsAPI.mockRejectedValue(new Error('Network error'));
			mockGetSponsoredPostsAPI.mockRejectedValue(new Error('Network error'));

			await act(async () => {
				render(<ContentPriority sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.getByTestId('posts-count').textContent).toBe('0');
			});
		});

		it('hides spinner after API failure', async () => {
			mockGetSponsoredDetailsAPI.mockResolvedValue({ code: 500, data: null });
			mockGetSponsoredPostsAPI.mockResolvedValue({ code: 500, data: null });

			await act(async () => {
				render(<ContentPriority sponsorshipId='sp-1' getStatus={vi.fn()} />);
			});

			await waitFor(() => {
				expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
			});
		});

		it('does not call getStatus when Promise rejects', async () => {
			const mockGetStatus = vi.fn();
			mockGetSponsoredDetailsAPI.mockRejectedValue(new Error('Network error'));
			mockGetSponsoredPostsAPI.mockRejectedValue(new Error('Network error'));

			await act(async () => {
				render(<ContentPriority sponsorshipId='sp-1' getStatus={mockGetStatus} />);
			});

			await waitFor(() => {
				expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
			});

			expect(mockGetStatus).not.toHaveBeenCalled();
		});
	});
});
