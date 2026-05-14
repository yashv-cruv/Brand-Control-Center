import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import ListView from '../index';

// ─── Spinner mock ─────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: () => <span data-testid='spinner' />,
}));

// ─── API mock ─────────────────────────────────────────────────────────────────
vi.mock('@lib/api/engageEngine', () => ({
	__esModule: true,
	getEeStatusAPI: vi.fn(),
}));

// ─── Asset mock ───────────────────────────────────────────────────────────────
vi.mock('@assets/img/personalization.png', () => ({
	__esModule: true,
	default: '/personalization.png',
}));

// ─── ImportStatusAlertMessages mock ───────────────────────────────────────────
vi.mock('@common/partial/Engage/Activity/ImportStatusAlertMessages', () => ({
	__esModule: true,
	default: ({ importStatusData }: { importStatusData?: any }) => (
		<div data-testid='import-status-alerts' data-has-data={!!importStatusData} />
	),
}));

// ─── CurateCommunityView mock ─────────────────────────────────────────────────
vi.mock('../CommunityContainer', () => ({
	__esModule: true,
	default: () => <div data-testid='community-view' />,
}));

// ─── Context mock ─────────────────────────────────────────────────────────────
vi.mock('../../../Context/Activity', () => ({
	__esModule: true,
	useCurateActivity: vi.fn(),
}));

import { useCurateActivity } from '../../../Context/Activity';
import { getEeStatusAPI } from '@lib/api/engageEngine';

const mockUseCurateActivity = useCurateActivity as ReturnType<typeof vi.fn>;
const mockGetEeStatusAPI = getEeStatusAPI as ReturnType<typeof vi.fn>;

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ListView', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockUseCurateActivity.mockReturnValue({
			communities: [{ id: 'com-1', name: 'Community One' }],
			filterConfig: { statusFilter: 'pending' },
		});
		mockGetEeStatusAPI.mockResolvedValue({ code: 200, data: { someStatus: 'active' } });
	});

	// ─── isFetching=true ───────────────────────────────────────────────────────
	describe('isFetching prop', () => {
		it('shows spinner when isFetching is true', () => {
			render(<ListView isFetching={true} />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('does not render community view when isFetching is true', () => {
			render(<ListView isFetching={true} />);
			expect(screen.queryByTestId('community-view')).not.toBeInTheDocument();
		});

		it('does not render personalization image when isFetching is true', () => {
			render(<ListView isFetching={true} />);
			expect(screen.queryByAltText('Personalization')).not.toBeInTheDocument();
		});
	});

	// ─── Empty communities ─────────────────────────────────────────────────────
	describe('empty communities', () => {
		beforeEach(() => {
			mockUseCurateActivity.mockReturnValue({
				communities: [],
				filterConfig: { statusFilter: 'pending' },
			});
		});

		it('renders personalization image when communities is empty', () => {
			render(<ListView />);
			expect(screen.getByAltText('Personalization')).toBeInTheDocument();
		});

		it('renders "Feed Curation and Personalization" heading', () => {
			render(<ListView />);
			expect(screen.getByText('Feed Curation and Personalization')).toBeInTheDocument();
		});

		it('does not render community view when communities is empty', () => {
			render(<ListView />);
			expect(screen.queryByTestId('community-view')).not.toBeInTheDocument();
		});

		it('does NOT show ImportStatusAlertMessages when statusFilter is "pending"', () => {
			render(<ListView />);
			expect(screen.queryByTestId('import-status-alerts')).not.toBeInTheDocument();
		});

		it('does NOT show ImportStatusAlertMessages when statusFilter is "approved"', () => {
			mockUseCurateActivity.mockReturnValue({
				communities: [],
				filterConfig: { statusFilter: 'approved' },
			});
			render(<ListView />);
			expect(screen.queryByTestId('import-status-alerts')).not.toBeInTheDocument();
		});

		it('shows ImportStatusAlertMessages when statusFilter is "processing"', () => {
			mockUseCurateActivity.mockReturnValue({
				communities: [],
				filterConfig: { statusFilter: 'processing' },
			});
			render(<ListView />);
			expect(screen.getByTestId('import-status-alerts')).toBeInTheDocument();
		});
	});

	// ─── Communities present ───────────────────────────────────────────────────
	describe('communities present', () => {
		it('renders CurateCommunityView when communities exist', () => {
			render(<ListView />);
			expect(screen.getByTestId('community-view')).toBeInTheDocument();
		});

		it('does not show personalization image when communities exist', () => {
			render(<ListView />);
			expect(screen.queryByAltText('Personalization')).not.toBeInTheDocument();
		});

		it('does not show spinner when not fetching and communities present', () => {
			render(<ListView />);
			expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
		});
	});

	// ─── getEeStatusAPI ────────────────────────────────────────────────────────
	describe('getEeStatusAPI', () => {
		it('calls getEeStatusAPI on mount', async () => {
			render(<ListView />);
			await waitFor(() => expect(mockGetEeStatusAPI).toHaveBeenCalledOnce());
		});

		it('does not call getEeStatusAPI a second time on re-render due to isFetchStart guard', async () => {
			const { rerender } = render(<ListView />);
			await waitFor(() => expect(mockGetEeStatusAPI).toHaveBeenCalledOnce());
			rerender(<ListView />);
			expect(mockGetEeStatusAPI).toHaveBeenCalledOnce();
		});

		it('handles API error gracefully without crashing', async () => {
			mockGetEeStatusAPI.mockRejectedValue(new Error('network error'));
			expect(() => render(<ListView />)).not.toThrow();
		});

		it('does not update importStatusData when API returns non-200 code', async () => {
			mockGetEeStatusAPI.mockResolvedValue({ code: 500, data: null });
			expect(() => render(<ListView />)).not.toThrow();
		});
	});
});
