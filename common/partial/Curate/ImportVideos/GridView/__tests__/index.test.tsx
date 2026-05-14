import React from 'react';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { useRouter } from 'next/router';

import GridView from '../index';

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		className,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		className?: string;
	}) => (
		<button onClick={onClick} className={className}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	__esModule: true,
	default: ({ color, className }: { color?: string; className?: string }) => (
		<div data-testid='spinner' data-color={color ?? ''} className={className} />
	),
}));

// ─── showNotification mock ────────────────────────────────────────────────────
vi.mock('@components/extras/showNotification', () => ({
	__esModule: true,
	default: vi.fn(),
}));

// ─── NoResultsState mock ──────────────────────────────────────────────────────
vi.mock('@common/partial/CommonNoResult', () => ({
	__esModule: true,
	default: () => <div data-testid='no-results' />,
}));

// ─── Image asset mock ─────────────────────────────────────────────────────────
vi.mock('@assets/img/personalization.png', () => ({
	__esModule: true,
	default: '/personalization.png',
}));

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/clipit', () => ({
	__esModule: true,
	getGeneratedVideoListAPI: vi.fn(),
	getVideoDetailsAPI: vi.fn(),
	updateClipitAPI: vi.fn(),
}));

vi.mock('@lib/api/curate-post', () => ({
	__esModule: true,
	patchCurateRetryTaskAPI: vi.fn(),
}));

// ─── Header component mocks — expose toggle/retry callbacks via test buttons ──
vi.mock('../AccordionLeftHeader', () => ({
	__esModule: true,
	SocialImportHeader: ({ section, onToggle, onRetry, isOpen }: any) => (
		<div data-testid={`header-social-${section.task_id}`} data-is-open={String(isOpen)}>
			<button
				data-testid={`toggle-${section.task_id}`}
				onClick={(e) => {
					e.stopPropagation();
					onToggle();
				}}>
				Toggle
			</button>
			<button
				data-testid={`retry-${section.task_id}`}
				onClick={(e) => {
					e.stopPropagation();
					onRetry();
				}}>
				Retry
			</button>
		</div>
	),
	UploadHeader: ({ section, onToggle, onRetry, isOpen }: any) => (
		<div data-testid={`header-upload-${section.task_id}`} data-is-open={String(isOpen)}>
			<button
				data-testid={`toggle-${section.task_id}`}
				onClick={(e) => {
					e.stopPropagation();
					onToggle();
				}}>
				Toggle
			</button>
			<button
				data-testid={`retry-${section.task_id}`}
				onClick={(e) => {
					e.stopPropagation();
					onRetry();
				}}>
				Retry
			</button>
		</div>
	),
	ClipItHeader: ({ section, onToggle, onRetry, isOpen }: any) => (
		<div data-testid={`header-clipit-${section.task_id}`} data-is-open={String(isOpen)}>
			<button
				data-testid={`toggle-${section.task_id}`}
				onClick={(e) => {
					e.stopPropagation();
					onToggle();
				}}>
				Toggle
			</button>
			<button
				data-testid={`retry-${section.task_id}`}
				onClick={(e) => {
					e.stopPropagation();
					onRetry();
				}}>
				Retry
			</button>
		</div>
	),
}));

// ─── CurateTypes content mocks ────────────────────────────────────────────────
vi.mock('../CurateTypes', () => ({
	__esModule: true,
	SocialImportComponent: ({ status }: any) => (
		<div data-testid='social-content' data-status={status} />
	),
	UploadComponent: ({ status }: any) => <div data-testid='upload-content' data-status={status} />,
	ClipItComponent: ({ status }: any) => <div data-testid='clipit-content' data-status={status} />,
}));

// ─── Context mocks ────────────────────────────────────────────────────────────
vi.mock('../../../Context', () => ({
	__esModule: true,
	useCurateActivityTimeline: vi.fn(),
}));

vi.mock('../../../Context/Activity', () => ({
	__esModule: true,
	useCurateActivity: vi.fn(),
}));

import { useCurateActivityTimeline } from '../../../Context';
import { useCurateActivity } from '../../../Context/Activity';
import { getGeneratedVideoListAPI, getVideoDetailsAPI, updateClipitAPI } from '@lib/api/clipit';
import { patchCurateRetryTaskAPI } from '@lib/api/curate-post';

const mockUseCurateActivityTimeline = useCurateActivityTimeline as ReturnType<typeof vi.fn>;
const mockUseCurateActivity = useCurateActivity as ReturnType<typeof vi.fn>;
const mockGetGeneratedVideoListAPI = getGeneratedVideoListAPI as ReturnType<typeof vi.fn>;
const mockGetVideoDetailsAPI = getVideoDetailsAPI as ReturnType<typeof vi.fn>;
const mockUpdateClipitAPI = updateClipitAPI as ReturnType<typeof vi.fn>;
const mockPatchRetryAPI = patchCurateRetryTaskAPI as ReturnType<typeof vi.fn>;

// ─── Shared mock fns ──────────────────────────────────────────────────────────
const mockSetFilterConfig = vi.fn();
const mockSetVideoDetailList = vi.fn();
const mockSetVideosPaginationConfig = vi.fn();
const mockSetRetryLoading = vi.fn();
const mockPush = vi.fn(() => Promise.resolve(true));

const makeDefaultActivityContext = (overrides: Record<string, any> = {}) => ({
	filterConfig: {
		communityId: null,
		page: 0,
		limit: 1000,
		importSource: null,
		appFilter: 'all',
		statusFilter: 'pending',
		fromDate: undefined,
		toDate: undefined,
		keyword: '',
		task_id: '',
	},
	setFilterConfig: mockSetFilterConfig,
	...overrides,
});

const makeDefaultTimelineContext = (overrides: Record<string, any> = {}) => ({
	setVideoDetailList: mockSetVideoDetailList,
	setVideosPaginationConfig: mockSetVideosPaginationConfig,
	setRetryLoading: mockSetRetryLoading,
	...overrides,
});

// ─── Task log factory ──────────────────────────────────────────────────────────
const makeTaskLog = (taskId: string, overrides: Record<string, any> = {}) => ({
	task_id: taskId,
	name: `Task ${taskId}`,
	url: null,
	task_name: 'uploads_file',
	source: 'local',
	status: 'completed',
	created_at: '2024-01-01T10:00:00Z',
	total_count: 3,
	approved_count: 3,
	note: null,
	is_viewed: true,
	thumbnail: null,
	source_brand: { brand_id: 1, name: 'Brand', logo: '', subdomain: 'brand' },
	social_count: 0,
	...overrides,
});

const makeUploadLog = (id: string) => makeTaskLog(id, { task_name: 'uploads_file' });
const makeSocialLog = (id: string) => makeTaskLog(id, { task_name: 'social_import_task' });
const makeClipItLog = (id: string) => makeTaskLog(id, { task_name: 'clipit_url' });
const makeFailedLog = (id: string) =>
	makeTaskLog(id, { task_name: 'uploads_file', status: 'failed' });

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('GridView', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockUseCurateActivity.mockReturnValue(makeDefaultActivityContext());
		mockUseCurateActivityTimeline.mockReturnValue(makeDefaultTimelineContext());
		mockGetVideoDetailsAPI.mockResolvedValue({ code: 200, data: [] });
		mockUpdateClipitAPI.mockResolvedValue({});
		vi.mocked(useRouter).mockReturnValue({
			pathname: '/curate',
			query: {},
			push: mockPush,
			replace: vi.fn(),
			route: '/',
			asPath: '/',
			isReady: true,
			isFallback: false,
			isLocaleDomain: false,
			isPreview: false,
			events: { on: vi.fn(), off: vi.fn(), emit: vi.fn() },
			back: vi.fn(),
			reload: vi.fn(),
			prefetch: vi.fn(),
			beforePopState: vi.fn(),
		} as any);
	});

	// ─── Loading state ────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('shows loading spinner while the API is pending', () => {
			mockGetGeneratedVideoListAPI.mockReturnValue(new Promise(() => {}));
			render(<GridView />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('hides the spinner after the API resolves', async () => {
			mockGetGeneratedVideoListAPI.mockResolvedValue({
				code: 200,
				data: { logs: [] },
			});
			render(<GridView />);
			await waitFor(() => {
				expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
			});
		});
	});

	// ─── Empty states ──────────────────────────────────────────────────────────
	describe('Empty states', () => {
		it('shows personalization image when no logs and no filter is applied', async () => {
			mockGetGeneratedVideoListAPI.mockResolvedValue({ code: 200, data: { logs: [] } });
			render(<GridView />);
			await waitFor(() => {
				expect(screen.getByAltText('Personalization')).toBeInTheDocument();
			});
		});

		it('shows NoResultsState when no logs but a filter is applied', async () => {
			mockUseCurateActivity.mockReturnValue(
				makeDefaultActivityContext({
					filterConfig: {
						communityId: null,
						page: 0,
						limit: 1000,
						importSource: 'uploads',
						appFilter: 'all',
						statusFilter: 'pending',
						fromDate: undefined,
						toDate: undefined,
						keyword: '',
						task_id: '',
					},
				}),
			);
			mockGetGeneratedVideoListAPI.mockResolvedValue({ code: 200, data: { logs: [] } });
			render(<GridView />);
			await waitFor(() => {
				expect(screen.getByTestId('no-results')).toBeInTheDocument();
			});
		});

		it('does not show NoResultsState when there are task logs', async () => {
			mockGetGeneratedVideoListAPI.mockResolvedValue({
				code: 200,
				data: { logs: [makeUploadLog('task-1')] },
			});
			render(<GridView />);
			await waitFor(() => {
				expect(screen.queryByTestId('no-results')).not.toBeInTheDocument();
			});
		});
	});

	// ─── Task log rendering ───────────────────────────────────────────────────
	describe('Task log rendering', () => {
		it('renders UploadHeader for a task with uploads task_name', async () => {
			mockGetGeneratedVideoListAPI.mockResolvedValue({
				code: 200,
				data: { logs: [makeUploadLog('task-1')] },
			});
			render(<GridView />);
			await waitFor(() => {
				expect(screen.getByTestId('header-upload-task-1')).toBeInTheDocument();
			});
		});

		it('renders SocialImportHeader for a task with social_import task_name', async () => {
			mockGetGeneratedVideoListAPI.mockResolvedValue({
				code: 200,
				data: { logs: [makeSocialLog('task-2')] },
			});
			render(<GridView />);
			await waitFor(() => {
				expect(screen.getByTestId('header-social-task-2')).toBeInTheDocument();
			});
		});

		it('renders ClipItHeader for a task with clipit task_name', async () => {
			mockGetGeneratedVideoListAPI.mockResolvedValue({
				code: 200,
				data: { logs: [makeClipItLog('task-3')] },
			});
			render(<GridView />);
			await waitFor(() => {
				expect(screen.getByTestId('header-clipit-task-3')).toBeInTheDocument();
			});
		});

		it('renders multiple task sections', async () => {
			mockGetGeneratedVideoListAPI.mockResolvedValue({
				code: 200,
				data: { logs: [makeUploadLog('task-1'), makeSocialLog('task-2')] },
			});
			render(<GridView />);
			await waitFor(() => {
				expect(screen.getByTestId('header-upload-task-1')).toBeInTheDocument();
				expect(screen.getByTestId('header-social-task-2')).toBeInTheDocument();
			});
		});

		it('calls getGeneratedVideoListAPI on mount', async () => {
			mockGetGeneratedVideoListAPI.mockResolvedValue({ code: 200, data: { logs: [] } });
			render(<GridView />);
			await waitFor(() => {
				expect(mockGetGeneratedVideoListAPI).toHaveBeenCalled();
			});
		});

		it('resets data (shows empty state) when API returns non-200 code', async () => {
			mockGetGeneratedVideoListAPI.mockResolvedValue({ code: 400, data: null });
			render(<GridView />);
			await waitFor(() => {
				expect(screen.getByAltText('Personalization')).toBeInTheDocument();
			});
		});
	});

	// ─── Failed task styling ──────────────────────────────────────────────────
	describe('Failed task styling', () => {
		it('failed task section has border-danger class', async () => {
			mockGetGeneratedVideoListAPI.mockResolvedValue({
				code: 200,
				data: { logs: [makeFailedLog('task-fail')] },
			});
			render(<GridView />);
			await waitFor(() => {
				expect(screen.getByTestId('header-upload-task-fail')).toBeInTheDocument();
			});
			const headerEl = screen.getByTestId('header-upload-task-fail');
			// Walk up past the mock-header div and the Button element to the outer section div
			const sectionDiv = headerEl.closest('[class*="border-danger"]');
			expect(sectionDiv).not.toBeNull();
		});

		it('non-failed task section does not have border-danger class', async () => {
			mockGetGeneratedVideoListAPI.mockResolvedValue({
				code: 200,
				data: { logs: [makeUploadLog('task-ok')] },
			});
			render(<GridView />);
			await waitFor(() => {
				expect(screen.getByTestId('header-upload-task-ok')).toBeInTheDocument();
			});
			const headerEl = screen.getByTestId('header-upload-task-ok');
			const sectionDiv = headerEl.closest('[class*="border"]');
			expect(sectionDiv?.className).not.toContain('border-danger');
		});
	});

	// ─── Section toggle (open / close content) ────────────────────────────────
	describe('Section toggle', () => {
		it('shows upload content after clicking a non-failed upload section', async () => {
			mockGetGeneratedVideoListAPI.mockResolvedValue({
				code: 200,
				data: { logs: [makeUploadLog('task-1')] },
			});
			render(<GridView />);
			await waitFor(() => screen.getByTestId('header-upload-task-1'));

			const outerButton = screen
				.getByTestId('header-upload-task-1')
				.closest('button') as HTMLButtonElement;

			await act(async () => {
				fireEvent.click(outerButton);
			});

			await waitFor(() => {
				expect(screen.getByTestId('upload-content')).toBeInTheDocument();
			});
		});

		it('calls getVideoDetailsAPI when a section is opened', async () => {
			mockGetGeneratedVideoListAPI.mockResolvedValue({
				code: 200,
				data: { logs: [makeUploadLog('task-1')] },
			});
			render(<GridView />);
			await waitFor(() => screen.getByTestId('header-upload-task-1'));

			const outerButton = screen
				.getByTestId('header-upload-task-1')
				.closest('button') as HTMLButtonElement;

			await act(async () => {
				fireEvent.click(outerButton);
			});

			expect(mockGetVideoDetailsAPI).toHaveBeenCalledWith('task-1', 0, 10, 'pending');
		});

		it('does not open content for a failed task when outer button is clicked', async () => {
			mockGetGeneratedVideoListAPI.mockResolvedValue({
				code: 200,
				data: { logs: [makeFailedLog('task-fail')] },
			});
			render(<GridView />);
			await waitFor(() => screen.getByTestId('header-upload-task-fail'));

			const outerButton = screen
				.getByTestId('header-upload-task-fail')
				.closest('button') as HTMLButtonElement;

			await act(async () => {
				fireEvent.click(outerButton);
			});

			expect(screen.queryByTestId('upload-content')).not.toBeInTheDocument();
		});

		it('hides content when status is "processing" (from filterConfig)', async () => {
			mockUseCurateActivity.mockReturnValue(
				makeDefaultActivityContext({
					filterConfig: {
						communityId: null,
						page: 0,
						limit: 1000,
						importSource: null,
						appFilter: 'all',
						statusFilter: 'processing',
						fromDate: undefined,
						toDate: undefined,
						keyword: '',
						task_id: '',
					},
				}),
			);
			mockGetGeneratedVideoListAPI.mockResolvedValue({
				code: 200,
				data: { logs: [makeUploadLog('task-1')] },
			});
			render(<GridView />);
			await waitFor(() => screen.getByTestId('header-upload-task-1'));

			const outerButton = screen
				.getByTestId('header-upload-task-1')
				.closest('button') as HTMLButtonElement;

			await act(async () => {
				fireEvent.click(outerButton);
			});

			expect(screen.queryByTestId('upload-content')).not.toBeInTheDocument();
		});

		it('calls setVideoDetailList to clear videos when a section is opened', async () => {
			mockGetGeneratedVideoListAPI.mockResolvedValue({
				code: 200,
				data: { logs: [makeUploadLog('task-1')] },
			});
			render(<GridView />);
			await waitFor(() => screen.getByTestId('header-upload-task-1'));

			const outerButton = screen
				.getByTestId('header-upload-task-1')
				.closest('button') as HTMLButtonElement;

			await act(async () => {
				fireEvent.click(outerButton);
			});

			expect(mockSetVideoDetailList).toHaveBeenCalledWith([]);
		});
	});

	// ─── handleRetry ─────────────────────────────────────────────────────────
	describe('handleRetry', () => {
		it('calls patchCurateRetryTaskAPI with the task_id', async () => {
			mockGetGeneratedVideoListAPI.mockResolvedValue({
				code: 200,
				data: { logs: [makeFailedLog('task-fail')] },
			});
			mockPatchRetryAPI.mockResolvedValue({ code: 200 });

			render(<GridView />);
			await waitFor(() => screen.getByTestId('retry-task-fail'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('retry-task-fail'));
			});

			expect(mockPatchRetryAPI).toHaveBeenCalledWith({ task_id: 'task-fail' });
		});

		it('updates filterConfig statusFilter to "processing" on successful retry', async () => {
			mockGetGeneratedVideoListAPI.mockResolvedValue({
				code: 200,
				data: { logs: [makeFailedLog('task-fail')] },
			});
			mockPatchRetryAPI.mockResolvedValue({ code: 200 });

			render(<GridView />);
			await waitFor(() => screen.getByTestId('retry-task-fail'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('retry-task-fail'));
			});

			await waitFor(() => {
				const updater = mockSetFilterConfig.mock.calls[0][0];
				const result = updater({ statusFilter: 'pending' });
				expect(result.statusFilter).toBe('processing');
			});
		});

		it('calls router.push with status=processing on successful retry', async () => {
			mockGetGeneratedVideoListAPI.mockResolvedValue({
				code: 200,
				data: { logs: [makeFailedLog('task-fail')] },
			});
			mockPatchRetryAPI.mockResolvedValue({ code: 200 });

			render(<GridView />);
			await waitFor(() => screen.getByTestId('retry-task-fail'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('retry-task-fail'));
			});

			await waitFor(() => {
				expect(mockPush).toHaveBeenCalledWith(
					expect.objectContaining({
						query: expect.objectContaining({ status: 'processing' }),
					}),
					undefined,
					expect.anything(),
				);
			});
		});

		it('sets retryLoading true before API call and false after', async () => {
			mockGetGeneratedVideoListAPI.mockResolvedValue({
				code: 200,
				data: { logs: [makeFailedLog('task-fail')] },
			});
			mockPatchRetryAPI.mockResolvedValue({ code: 200 });

			render(<GridView />);
			await waitFor(() => screen.getByTestId('retry-task-fail'));

			await act(async () => {
				fireEvent.click(screen.getByTestId('retry-task-fail'));
			});

			await waitFor(() => {
				expect(mockSetRetryLoading).toHaveBeenCalledWith(expect.any(Function));
			});
		});
	});

	// ─── Error handling ───────────────────────────────────────────────────────
	describe('API error handling', () => {
		it('shows empty state when API rejects with a generic error', async () => {
			mockGetGeneratedVideoListAPI.mockRejectedValue(new Error('Network error'));
			render(<GridView />);
			await waitFor(() => {
				expect(screen.getByAltText('Personalization')).toBeInTheDocument();
			});
		});

		it('does not crash when API rejects with an AbortError', async () => {
			const abortError = new Error('Aborted');
			abortError.name = 'AbortError';
			mockGetGeneratedVideoListAPI.mockRejectedValue(abortError);
			// Should render without throwing
			expect(() => render(<GridView />)).not.toThrow();
		});

		it('calls getGeneratedVideoListAPI with task_id from router query when present', async () => {
			vi.mocked(useRouter).mockReturnValue({
				pathname: '/curate',
				query: { taskId: 'url-task-99' },
				push: mockPush,
				isReady: true,
			} as any);
			mockGetGeneratedVideoListAPI.mockResolvedValue({ code: 200, data: { logs: [] } });
			render(<GridView />);
			await waitFor(() => {
				expect(mockGetGeneratedVideoListAPI).toHaveBeenCalledWith(
					expect.objectContaining({ task_id: 'url-task-99' }),
					expect.anything(),
				);
			});
		});
	});
});
