import React from 'react';
import { render, screen, act, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── dayjs mock ───────────────────────────────────────────────────────────────
vi.mock('dayjs', () => ({
	default: vi.fn(() => ({
		format: vi.fn(() => 'Jan 1 2024, 10:00 AM'),
	})),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/CustomModal', () => ({
	default: ({
		children,
		isOpen,
	}: {
		children?: React.ReactNode;
		isOpen: boolean;
		[key: string]: any;
	}) => (isOpen ? <div data-testid='custom-modal'>{children}</div> : null),
	CustomModalBody: ({
		children,
		className,
	}: {
		children?: React.ReactNode;
		className?: string;
	}) => (
		<div data-testid='custom-modal-body' className={className}>
			{children}
		</div>
	),
}));

vi.mock('@components/bootstrap/Button', () => ({
	default: ({
		children,
		onClick,
		isDisable,
		className,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
		className?: string;
	}) => (
		<button onClick={onClick} disabled={isDisable} className={className}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Card', () => ({
	default: ({ children, className }: { children?: React.ReactNode; className?: string }) => (
		<div data-testid='card' className={className}>
			{children}
		</div>
	),
	CardBody: ({ children, className }: { children?: React.ReactNode; className?: string }) => (
		<div data-testid='card-body' className={className}>
			{children}
		</div>
	),
	CardFooter: ({ children, className }: { children?: React.ReactNode; className?: string }) => (
		<div data-testid='card-footer' className={className}>
			{children}
		</div>
	),
	CardFooterRight: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='card-footer-right'>{children}</div>
	),
	CardHeader: ({ children, className }: { children?: React.ReactNode; className?: string }) => (
		<div data-testid='card-header' className={className}>
			{children}
		</div>
	),
}));

vi.mock('@components/bootstrap/Spinner', () => ({
	default: ({ isSmall, className }: { isSmall?: boolean; className?: string }) => (
		<span data-testid='spinner' className={className} />
	),
}));

// ─── Icon mocks ───────────────────────────────────────────────────────────────
vi.mock('@components/icon/material-icons', () => ({
	Close: ({ className }: { className?: string }) => (
		<span data-testid='close-icon' className={className} />
	),
}));

vi.mock('@components/icon/Icon', () => ({
	default: ({
		icon,
		color,
		size,
		className,
	}: {
		icon: string;
		color?: string;
		size?: string;
		className?: string;
	}) => (
		<span
			data-testid={`icon-${icon}`}
			data-color={color}
			data-size={size}
			className={className}
		/>
	),
}));

vi.mock('@components/icon/svg-icons', () => ({
	CustomThumbDown: () => <span data-testid='thumb-down' />,
	CustomThumbUp: () => <span data-testid='thumb-up' />,
}));

// ─── API & notification mocks ─────────────────────────────────────────────────
vi.mock('@lib/api/moderation', () => ({
	reportedContentsActionAPI: vi.fn().mockResolvedValue({}),
}));

vi.mock('@components/extras/showNotification', () => ({
	default: vi.fn(),
}));

// ─── Sub-component mocks ──────────────────────────────────────────────────────
vi.mock('../VideoPlayer', () => ({
	default: ({ videoUrl }: { videoUrl?: string; [key: string]: any }) => (
		<div data-testid='video-player' data-url={videoUrl ?? ''} />
	),
}));

let capturedPostDeleteModalOnSuccess: (() => void) | null = null;
let capturedPostDeleteModalOnSuccessComment: (() => void) | null = null;

vi.mock('../../PostDeleteModal', () => ({
	default: ({
		isOpen,
		onSuccess,
		onSuccessComment,
	}: {
		isOpen: boolean;
		setIsOpen: (val: boolean) => void;
		onSuccess: () => void;
		onSuccessComment: () => void;
		[key: string]: any;
	}) => {
		capturedPostDeleteModalOnSuccess = onSuccess;
		capturedPostDeleteModalOnSuccessComment = onSuccessComment;
		return isOpen ? (
			<div data-testid='post-delete-modal'>
				<button data-testid='post-delete-confirm' onClick={onSuccess}>
					Confirm Delete
				</button>
				<button data-testid='post-delete-comment' onClick={onSuccessComment}>
					Confirm Delete Comment
				</button>
			</div>
		) : null;
	},
}));

vi.mock('../AIFlagged', () => ({
	default: (_props: any) => <div data-testid='ai-flagged' />,
}));

vi.mock('../UserFlagged', () => ({
	default: ({ users }: { users: any[] }) => (
		<div data-testid='user-flagged' data-count={users?.length ?? 0} />
	),
}));

vi.mock('../VideoDetails', () => ({
	default: (_props: any) => <div data-testid='video-details' />,
}));

vi.mock('../CommentReports', () => ({
	default: ({
		activeTab,
	}: {
		activeTab: string;
		onTabClick: (id: string) => void;
		[key: string]: any;
	}) => <div data-testid='comment-reports' data-active-tab={activeTab} />,
}));

// ─── Lazy imports (after all vi.mock calls) ───────────────────────────────────
import VIdeoModal from '../Modal';
import { reportedContentsActionAPI } from '@lib/api/moderation';
import showNotification from '@components/extras/showNotification';

// ─── Fixtures ─────────────────────────────────────────────────────────────────
const mockAdSlots = [
	{
		start: 0,
		end: 10,
		thumbnail_path: 'https://example.com/thumb.jpg',
		violations: [{ text: 'nudity', label: 'Nudity', score: 0.9, reason: 'Explicit content' }],
	},
];

const mockVideoDetails = {
	video_metadata: {
		message: {
			media_url: 'https://example.com/video.mp4',
			thumbnail_url: 'https://example.com/poster.jpg',
			resolution: '720x1280',
		},
	},
	feedback: {
		ai: [
			{
				created_at: '2024-01-01T10:00:00Z',
				feedback: [
					{
						content: {
							result: [
								{
									source: [{ details: mockAdSlots, type: 'video' }],
									sentiment: -1,
									type: 'nsfw',
								},
							],
						},
					},
				],
			},
		],
		users: [
			{
				created_at: '2024-01-01T09:00:00Z',
				name: 'John Doe',
				nickname: 'johndoe',
				is_avatar: 'false',
				profile_image: 'https://example.com/profile.jpg',
				feedback: [{ text: 'Inappropriate content' }],
			},
		],
	},
};

const REPORTS_TABS = [
	{ title: 'Post Reports', id: 'post_reports', count: 1 },
	{ title: 'Comment Reports', id: 'comment_report', count: 2 },
	{ title: 'Video Details', id: 'video_details', count: 1 },
];

const COMMENT_TABS = [
	{ title: 'Text', id: 'text_comments', count: 2 },
	{ title: 'Audio', id: 'audio_comments', count: 0 },
];

const defaultPermissions = {
	videoPost: false,
	videoDelete: false,
	commentApprove: false,
	commentDelete: false,
};

const buildProps = (overrides: Record<string, any> = {}) => ({
	postId: ['550e8400-e29b-41d4-a716-446655440000'],
	videoDetails: mockVideoDetails,
	isOpen: true,
	setIsOpen: vi.fn(),
	isVIdeoModalLoader: false,
	paginationConfig: { pageNo: 1, limit: 10 },
	setPaginationConfig: vi.fn(),
	onResponse: vi.fn(),
	onResponseComment: vi.fn(),
	videoDetailsData: { some: 'data' },
	onReportsTabs: vi.fn(),
	onSetCommentTab: vi.fn(),
	setCommentPaginationConfig: vi.fn(),
	reportedComments: [],
	reportedCommentsLoading: false,
	hasMore: false,
	reportsTabs: 'post_reports',
	commentTabs: 'text_comments',
	REPORTS_TABS,
	COMMENT_TABS,
	permissionStatuses: defaultPermissions,
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('VIdeoModal', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedPostDeleteModalOnSuccess = null;
		capturedPostDeleteModalOnSuccessComment = null;

		Object.defineProperty(window, 'innerHeight', {
			value: 800,
			writable: true,
			configurable: true,
		});

		(reportedContentsActionAPI as ReturnType<typeof vi.fn>).mockResolvedValue({});
	});

	// ─── Visibility ───────────────────────────────────────────────────────────
	describe('Visibility', () => {
		it('renders modal content when isOpen is true', () => {
			render(<VIdeoModal {...buildProps()} />);
			expect(screen.getByTestId('custom-modal')).toBeInTheDocument();
		});

		it('does not render modal content when isOpen is false', () => {
			render(<VIdeoModal {...buildProps({ isOpen: false })} />);
			expect(screen.queryByTestId('custom-modal')).not.toBeInTheDocument();
		});
	});

	// ─── Loading state ────────────────────────────────────────────────────────
	describe('Loading state', () => {
		it('shows spinner when isVIdeoModalLoader is true', () => {
			render(<VIdeoModal {...buildProps({ isVIdeoModalLoader: true })} />);
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('hides video player when loading', () => {
			render(<VIdeoModal {...buildProps({ isVIdeoModalLoader: true })} />);
			expect(screen.queryByTestId('video-player')).not.toBeInTheDocument();
		});

		it('shows video player when not loading', () => {
			render(<VIdeoModal {...buildProps({ isVIdeoModalLoader: false })} />);
			expect(screen.getByTestId('video-player')).toBeInTheDocument();
		});
	});

	// ─── Close button ─────────────────────────────────────────────────────────
	describe('Close button', () => {
		it('calls setIsOpen(false) when close button is clicked in normal state', async () => {
			const setIsOpen = vi.fn();
			render(<VIdeoModal {...buildProps({ setIsOpen })} />);
			await userEvent.click(screen.getByTestId('close-icon').closest('button')!);
			expect(setIsOpen).toHaveBeenCalledWith(false);
		});

		it('calls setIsOpen(false) when close button is clicked in loading state', async () => {
			const setIsOpen = vi.fn();
			render(<VIdeoModal {...buildProps({ setIsOpen, isVIdeoModalLoader: true })} />);
			await userEvent.click(screen.getByTestId('close-icon').closest('button')!);
			expect(setIsOpen).toHaveBeenCalledWith(false);
		});
	});

	// ─── Tab navigation ───────────────────────────────────────────────────────
	describe('Tab navigation', () => {
		it('renders only tabs with count > 0', () => {
			const tabs = [
				{ title: 'Post Reports', id: 'post_reports', count: 1 },
				{ title: 'Empty Tab', id: 'empty', count: 0 },
				{ title: 'Comment Reports', id: 'comment_report', count: 3 },
			];
			render(<VIdeoModal {...buildProps({ REPORTS_TABS: tabs })} />);
			expect(screen.getByText('Post Reports')).toBeInTheDocument();
			expect(screen.getByText('Comment Reports')).toBeInTheDocument();
			expect(screen.queryByText('Empty Tab')).not.toBeInTheDocument();
		});

		it('calls onReportsTabs with the tab id when a tab is clicked', async () => {
			const onReportsTabs = vi.fn();
			render(<VIdeoModal {...buildProps({ onReportsTabs })} />);
			await userEvent.click(screen.getByText('Post Reports'));
			expect(onReportsTabs).toHaveBeenCalledWith('post_reports');
		});

		it('applies active class to the currently active tab', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			const activeTab = screen.getByText('Post Reports').closest('button');
			expect(activeTab).toHaveClass('active');
		});

		it('does not apply active class to inactive tabs', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			const inactiveTab = screen.getByText('Comment Reports').closest('button');
			expect(inactiveTab).not.toHaveClass('active');
		});
	});

	// ─── post_reports tab ─────────────────────────────────────────────────────
	describe('post_reports tab', () => {
		it('shows AI flagged accordion item when adSlots exist', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			expect(screen.getByText('AI flagged this video')).toBeInTheDocument();
		});

		it('shows User flagged accordion item with count when users exist', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			expect(screen.getByText('User flagged this video (1)')).toBeInTheDocument();
		});

		it('does not show AI accordion when adSlots array is empty', () => {
			const details = {
				...mockVideoDetails,
				feedback: {
					...mockVideoDetails.feedback,
					ai: [
						{
							...mockVideoDetails.feedback.ai[0],
							feedback: [
								{
									content: {
										result: [
											{
												source: [{ details: [], type: 'video' }],
												sentiment: -1,
												type: 'nsfw',
											},
										],
									},
								},
							],
						},
					],
				},
			};
			render(
				<VIdeoModal
					{...buildProps({ videoDetails: details, reportsTabs: 'post_reports' })}
				/>,
			);
			expect(screen.queryByText('AI flagged this video')).not.toBeInTheDocument();
		});

		it('does not show User accordion when users array is empty', () => {
			const details = {
				...mockVideoDetails,
				feedback: { ...mockVideoDetails.feedback, users: [] },
			};
			render(
				<VIdeoModal
					{...buildProps({ videoDetails: details, reportsTabs: 'post_reports' })}
				/>,
			);
			expect(screen.queryByText(/User flagged this video/)).not.toBeInTheDocument();
		});

		it('shows thumbs down icon when video sentiment is negative', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			expect(screen.getByTestId('thumb-down')).toBeInTheDocument();
		});

		it('shows thumbs up icon when video sentiment is positive', () => {
			const details = {
				...mockVideoDetails,
				feedback: {
					...mockVideoDetails.feedback,
					ai: [
						{
							...mockVideoDetails.feedback.ai[0],
							feedback: [
								{
									content: {
										result: [
											{
												source: [{ details: mockAdSlots, type: 'video' }],
												sentiment: 1,
												type: 'nsfw',
											},
										],
									},
								},
							],
						},
					],
				},
			};
			render(
				<VIdeoModal
					{...buildProps({ videoDetails: details, reportsTabs: 'post_reports' })}
				/>,
			);
			expect(screen.getByTestId('thumb-up')).toBeInTheDocument();
		});

		it('hides sentiment section when sentiment is undefined', () => {
			const details = {
				...mockVideoDetails,
				feedback: {
					...mockVideoDetails.feedback,
					ai: [
						{
							...mockVideoDetails.feedback.ai[0],
							feedback: [
								{
									content: {
										result: [
											{
												source: [{ details: mockAdSlots, type: 'video' }],
												sentiment: undefined,
												type: 'nsfw',
											},
										],
									},
								},
							],
						},
					],
				},
			};
			render(
				<VIdeoModal
					{...buildProps({ videoDetails: details, reportsTabs: 'post_reports' })}
				/>,
			);
			expect(screen.queryByText('Video Sentiment')).not.toBeInTheDocument();
		});

		it('hides sentiment section when sentiment is zero (null equivalent)', () => {
			const details = {
				...mockVideoDetails,
				feedback: {
					...mockVideoDetails.feedback,
					ai: [
						{
							...mockVideoDetails.feedback.ai[0],
							feedback: [
								{
									content: {
										result: [
											{
												source: [{ details: mockAdSlots, type: 'video' }],
												sentiment: 0,
												type: 'nsfw',
											},
										],
									},
								},
							],
						},
					],
				},
			};
			render(
				<VIdeoModal
					{...buildProps({ videoDetails: details, reportsTabs: 'post_reports' })}
				/>,
			);
			expect(screen.queryByText('Video Sentiment')).not.toBeInTheDocument();
		});

		it('renders AIFlagged component inside open AI accordion by default', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			expect(screen.getByTestId('ai-flagged')).toBeInTheDocument();
		});

		it('renders UserFlagged component inside open User accordion by default', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			expect(screen.getByTestId('user-flagged')).toBeInTheDocument();
		});

		it('collapses AI accordion when header is clicked', async () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			expect(screen.getByTestId('ai-flagged')).toBeInTheDocument();
			await userEvent.click(
				screen.getByText('AI flagged this video').closest('[role="button"]')!,
			);
			expect(screen.queryByTestId('ai-flagged')).not.toBeInTheDocument();
		});

		it('re-expands AI accordion on second header click', async () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			const header = screen.getByText('AI flagged this video').closest('[role="button"]')!;
			await userEvent.click(header);
			await userEvent.click(header);
			expect(screen.getByTestId('ai-flagged')).toBeInTheDocument();
		});

		it('shows formatted date as subTitle in AI accordion item', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			expect(screen.getByText('Jan 1 2024, 10:00 AM')).toBeInTheDocument();
		});

		it('collapses User accordion when header is clicked', async () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			expect(screen.getByTestId('user-flagged')).toBeInTheDocument();
			await userEvent.click(
				screen.getByText('User flagged this video (1)').closest('[role="button"]')!,
			);
			expect(screen.queryByTestId('user-flagged')).not.toBeInTheDocument();
		});

		it('shows keyboard arrow up icon for expanded accordion items', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			expect(screen.getAllByTestId('icon-KeyboardArrowUp').length).toBeGreaterThan(0);
		});

		it('shows keyboard arrow down icon for collapsed accordion items', async () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			await userEvent.click(
				screen.getByText('AI flagged this video').closest('[role="button"]')!,
			);
			expect(screen.getByTestId('icon-KeyboardArrowDown')).toBeInTheDocument();
		});
	});

	// ─── comment_report tab ───────────────────────────────────────────────────
	describe('comment_report tab', () => {
		it('renders CommentReports when comment_report tab is active', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'comment_report' })} />);
			expect(screen.getByTestId('comment-reports')).toBeInTheDocument();
		});

		it('does not render CommentReports on post_reports tab', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			expect(screen.queryByTestId('comment-reports')).not.toBeInTheDocument();
		});

		it('does not render CommentReports on video_details tab', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'video_details' })} />);
			expect(screen.queryByTestId('comment-reports')).not.toBeInTheDocument();
		});

		it('passes commentTabs as activeTab to CommentReports', () => {
			render(
				<VIdeoModal
					{...buildProps({ reportsTabs: 'comment_report', commentTabs: 'text_comments' })}
				/>,
			);
			expect(screen.getByTestId('comment-reports')).toHaveAttribute(
				'data-active-tab',
				'text_comments',
			);
		});
	});

	// ─── video_details tab ────────────────────────────────────────────────────
	describe('video_details tab', () => {
		it('renders VideoDetails when video_details tab is active', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'video_details' })} />);
			expect(screen.getByTestId('video-details')).toBeInTheDocument();
		});

		it('does not render VideoDetails on post_reports tab', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			expect(screen.queryByTestId('video-details')).not.toBeInTheDocument();
		});

		it('does not render VideoDetails on comment_report tab', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'comment_report' })} />);
			expect(screen.queryByTestId('video-details')).not.toBeInTheDocument();
		});
	});

	// ─── Keep Post action ─────────────────────────────────────────────────────
	describe('Keep Post action', () => {
		it('renders Keep Post and Delete Post buttons on post_reports tab', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			expect(screen.getByText('Keep Post')).toBeInTheDocument();
			expect(screen.getByText('Delete Post')).toBeInTheDocument();
		});

		it('hides action buttons on comment_report tab', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'comment_report' })} />);
			expect(screen.queryByText('Keep Post')).not.toBeInTheDocument();
			expect(screen.queryByText('Delete Post')).not.toBeInTheDocument();
		});

		it('hides action buttons on video_details tab', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'video_details' })} />);
			expect(screen.queryByText('Keep Post')).not.toBeInTheDocument();
			expect(screen.queryByText('Delete Post')).not.toBeInTheDocument();
		});

		it('calls reportedContentsActionAPI with approve payload on Keep Post click', async () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			await userEvent.click(screen.getByText('Keep Post'));
			expect(reportedContentsActionAPI).toHaveBeenCalledWith({
				ids: ['550e8400-e29b-41d4-a716-446655440000'],
				action: 'approve',
			});
		});

		it('shows spinner in Keep Post button while API request is pending', async () => {
			(reportedContentsActionAPI as ReturnType<typeof vi.fn>).mockReturnValue(
				new Promise(() => {}),
			);
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			await userEvent.click(screen.getByText('Keep Post'));
			expect(screen.getByTestId('spinner')).toBeInTheDocument();
		});

		it('calls onResponse after successful Keep Post', async () => {
			const onResponse = vi.fn();
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports', onResponse })} />);
			await userEvent.click(screen.getByText('Keep Post'));
			await waitFor(() => expect(onResponse).toHaveBeenCalled());
		});

		it('calls setIsOpen(false) after successful Keep Post', async () => {
			const setIsOpen = vi.fn();
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports', setIsOpen })} />);
			await userEvent.click(screen.getByText('Keep Post'));
			await waitFor(() => expect(setIsOpen).toHaveBeenCalledWith(false));
		});

		it('shows notification after successful Keep Post', async () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			await userEvent.click(screen.getByText('Keep Post'));
			await waitFor(() => expect(showNotification).toHaveBeenCalled());
		});

		it('disables Keep Post button when videoPost permission is true', () => {
			render(
				<VIdeoModal
					{...buildProps({
						reportsTabs: 'post_reports',
						permissionStatuses: { ...defaultPermissions, videoPost: true },
					})}
				/>,
			);
			expect(screen.getByText('Keep Post').closest('button')).toBeDisabled();
		});

		it('enables Keep Post button when videoPost permission is false', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			expect(screen.getByText('Keep Post').closest('button')).not.toBeDisabled();
		});
	});

	// ─── Delete Post action ───────────────────────────────────────────────────
	describe('Delete Post action', () => {
		it('opens PostDeleteModal when Delete Post is clicked', async () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			await userEvent.click(screen.getByText('Delete Post'));
			expect(screen.getByTestId('post-delete-modal')).toBeInTheDocument();
		});

		it('PostDeleteModal is not visible before Delete Post is clicked', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			expect(screen.queryByTestId('post-delete-modal')).not.toBeInTheDocument();
		});

		it('disables Delete Post button when videoDelete permission is true', () => {
			render(
				<VIdeoModal
					{...buildProps({
						reportsTabs: 'post_reports',
						permissionStatuses: { ...defaultPermissions, videoDelete: true },
					})}
				/>,
			);
			expect(screen.getByText('Delete Post').closest('button')).toBeDisabled();
		});

		it('enables Delete Post button when videoDelete permission is false', () => {
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports' })} />);
			expect(screen.getByText('Delete Post').closest('button')).not.toBeDisabled();
		});

		it('calls onResponse after PostDeleteModal success callback', async () => {
			const onResponse = vi.fn();
			render(<VIdeoModal {...buildProps({ reportsTabs: 'post_reports', onResponse })} />);
			await userEvent.click(screen.getByText('Delete Post'));
			await act(async () => {
				capturedPostDeleteModalOnSuccess!();
			});
			expect(onResponse).toHaveBeenCalled();
		});

		it('calls onResponseComment after PostDeleteModal comment success callback', async () => {
			const onResponseComment = vi.fn();
			render(
				<VIdeoModal {...buildProps({ reportsTabs: 'post_reports', onResponseComment })} />,
			);
			await userEvent.click(screen.getByText('Delete Post'));
			await act(async () => {
				capturedPostDeleteModalOnSuccessComment!();
			});
			expect(onResponseComment).toHaveBeenCalled();
		});

		it('calls setPaginationConfig after PostDeleteModal success callback', async () => {
			const setPaginationConfig = vi.fn();
			render(
				<VIdeoModal
					{...buildProps({ reportsTabs: 'post_reports', setPaginationConfig })}
				/>,
			);
			await userEvent.click(screen.getByText('Delete Post'));
			await act(async () => {
				capturedPostDeleteModalOnSuccess!();
			});
			expect(setPaginationConfig).toHaveBeenCalled();
		});
	});

	// ─── Video Player ─────────────────────────────────────────────────────────
	describe('Video Player', () => {
		it('passes the video media URL to VIdeoPlayer', () => {
			render(<VIdeoModal {...buildProps()} />);
			expect(screen.getByTestId('video-player')).toHaveAttribute(
				'data-url',
				'https://example.com/video.mp4',
			);
		});

		it('does not render video player when modal is loading', () => {
			render(<VIdeoModal {...buildProps({ isVIdeoModalLoader: true })} />);
			expect(screen.queryByTestId('video-player')).not.toBeInTheDocument();
		});
	});
});
