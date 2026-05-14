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

// ─── Permission mock ──────────────────────────────────────────────────────────
vi.mock('@common/function/permissionUtils', () => ({
	hasPermission: vi.fn(() => true),
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	default: ({
		children,
		onClick,
		isDisable,
	}: {
		children?: React.ReactNode;
		onClick?: () => void;
		isDisable?: boolean;
	}) => (
		<button onClick={onClick} disabled={isDisable}>
			{children}
		</button>
	),
}));

vi.mock('@components/bootstrap/Tooltips', () => ({
	default: ({
		children,
		title,
		className,
	}: {
		children: React.ReactNode;
		title: string;
		className?: string;
		placement?: string;
	}) => (
		<span data-testid='tooltip' data-title={title} className={className}>
			{children}
		</span>
	),
}));

// ─── Avatar mock ──────────────────────────────────────────────────────────────
vi.mock('@components/Avatar', () => ({
	default: ({ src, size }: { src: string; size?: number }) => (
		<img data-testid='avatar' src={src} alt='avatar' />
	),
}));

// ─── Icon mock ────────────────────────────────────────────────────────────────
vi.mock('@components/icon/Icon', () => ({
	default: ({ icon, size }: { icon: string; size?: string }) => (
		<span data-testid={`icon-${icon}`} data-size={size} />
	),
}));

// ─── SvgCustomSort mock ───────────────────────────────────────────────────────
vi.mock('@components/icon/svg-icons/CustomSort', () => ({
	default: ({ sortDir }: { sortDir?: string }) => (
		<span data-testid='sort-icon' data-dir={sortDir ?? ''} />
	),
}));

// ─── onImageError mock ────────────────────────────────────────────────────────
vi.mock('@common/function/onImageError', () => ({
	defaultImg: vi.fn((type: string) => `https://default.img/${type}`),
	onImageError: vi.fn(),
}));

// ─── AudioPlayer asset mock ───────────────────────────────────────────────────
vi.mock('@assets/images/audio-player.png', () => ({
	default: 'audio-player-mock.png',
}));

// ─── getWebpUrlForImage mock ──────────────────────────────────────────────────
vi.mock('@common/function/getWebpUrlForImage', () => ({
	getWebpUrlForImage: vi.fn((url?: string | null) => url ?? ''),
}));

// ─── API mocks ────────────────────────────────────────────────────────────────
vi.mock('@lib/api/moderation', () => ({
	moderationReportedCommentsAPI: vi.fn().mockResolvedValue({
		data: { comments: [], no_of_comments: 0 },
	}),
	moderationVideoDetailsAPI: vi.fn().mockResolvedValue({ data: {} }),
	reportedContentsDataAPI: vi.fn().mockResolvedValue({ data: {} }),
	reportedCountsAPI: vi.fn().mockResolvedValue({
		data: {
			audio_comments_reports: 0,
			text_comment_reports: 0,
			total_comment_reports: 0,
			video_reports: 0,
		},
	}),
}));

// ─── PostDeleteModal mock (required: Modal.tsx imports '../PostDeleteModal' which doesn't exist as a real file)
vi.mock('../../PostDeleteModal', () => ({
	default: () => null,
}));

// ─── VIdeoModal mock (capture callbacks) ─────────────────────────────────────
let capturedVideoModalOnResponse: (() => void) | null = null;

vi.mock('@common/partial/Moderators/ReportModal/Modal', () => ({
	default: ({
		isOpen,
		onResponse,
	}: {
		isOpen: boolean;
		onResponse: () => void;
		[key: string]: any;
	}) => {
		capturedVideoModalOnResponse = onResponse;
		return isOpen ? (
			<div data-testid='video-modal'>
				<button data-testid='modal-on-response' onClick={onResponse}>
					Respond
				</button>
			</div>
		) : null;
	},
}));

// ─── functions mock ───────────────────────────────────────────────────────────
vi.mock('../../functions', () => ({
	getContentTypeDetails: vi.fn(() => ({ iconName: 'Vibration', label: 'Post' })),
	getStyleByGuideline: vi.fn(() => ({
		backgroundColor: '#EDF0FF',
		color: '#4D69FA',
		border: '1px solid #DBE1FE',
	})),
	renderFlaggedBy: vi.fn(() => 'flagged@example.com'),
}));

// ─── Lazy imports (after mocks) ───────────────────────────────────────────────
import QueuedDataTable from '../QueuedDataTable';
import {
	reportedContentsDataAPI,
	moderationVideoDetailsAPI,
	reportedCountsAPI,
} from '@lib/api/moderation';
import { hasPermission } from '@common/function/permissionUtils';
import { getContentTypeDetails, getStyleByGuideline, renderFlaggedBy } from '../../functions';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { defaultImg } from '@common/function/onImageError';
import dayjs from 'dayjs';

// ─── Fixtures ─────────────────────────────────────────────────────────────────
const checkboxColumn = { key: 'select', label: '', isSort: false, style: {}, checkbox: true };
const dateColumn = { key: 'created_at', label: 'Date', isSort: false, style: {} };
const reportsColumn = { key: 'flag_count', label: 'Reports', isSort: true, style: {} };
const defaultColumns = [checkboxColumn, dateColumn];

const mockItem = {
	ids: 'item-1',
	created_at: '2024-01-01T10:00:00Z',
	flagged_by: ['user@example.com'],
	content_type: 2,
	flag_count: 42,
	content_id: 123,
	content_parent_id: 456,
	comment_type: 3,
	owner: 'john_doe',
	guideline: ['brand'],
	guideline_titles: 'Brand Guideline',
	all_violation_list: 'spam, hate speech',
	content: {
		thumbail_url: 'https://example.com/thumb.jpg',
		created_at: '2024-01-01T09:00:00Z',
		description_text: 'Post description',
		group_name: 'My Group',
		community_name: 'My Community',
	},
};

const makeUserItem = () => ({
	...mockItem,
	ids: 'item-user',
	content_type: 4,
	guideline: [],
	all_violation_list: null,
	owner: null,
	content: { dp: 'https://example.com/user.jpg', name: 'Jane Doe', handle: 'janedoe' },
});

const makeCommentVideoItem = () => ({
	...mockItem,
	ids: 'item-comment-video',
	content_type: 3,
	guideline: [],
	content: { type: 1, thumbail_url: 'https://example.com/video-thumb.jpg' },
});

const makeCommentAudioItem = () => ({
	...mockItem,
	ids: 'item-comment-audio',
	content_type: 3,
	guideline: [],
	content: { type: 2 },
});

const makeCommentTextItem = () => ({
	...mockItem,
	ids: 'item-comment-text',
	content_type: 3,
	guideline: [],
	content: { type: 3, text: 'Comment text here' },
});

const makeGroupItem = () => ({
	...mockItem,
	ids: 'item-group',
	content_type: 5,
	guideline: [],
	content: { name: 'Cool Group', community_name: 'Cool Community' },
});

const makeCommunityItem = () => ({
	...mockItem,
	ids: 'item-community',
	content_type: 6,
	guideline: [],
	content: {
		dp: 'https://example.com/community.jpg',
		name: 'Cool Community',
		handle: 'coolcomm',
	},
});

const buildProps = (overrides: Record<string, any> = {}) => ({
	data: { result: [mockItem], count: 1 },
	columns: defaultColumns,
	paginationConfig: { pageNo: 1, limit: 10, sort_by: null, sort_dir: null },
	setPaginationConfig: vi.fn(),
	onSelectedRows: vi.fn(),
	onSetIsDeleteModalOpen: vi.fn(),
	onSetItemIntoAction: vi.fn(),
	onResponse: vi.fn(),
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ContentModeration QueuedDataTable', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedVideoModalOnResponse = null;
		(getContentTypeDetails as ReturnType<typeof vi.fn>).mockReturnValue({
			iconName: 'Vibration',
			label: 'Post',
		});
		(getStyleByGuideline as ReturnType<typeof vi.fn>).mockReturnValue({
			backgroundColor: '#EDF0FF',
			color: '#4D69FA',
			border: '1px solid #DBE1FE',
		});
		(renderFlaggedBy as ReturnType<typeof vi.fn>).mockReturnValue('flagged@example.com');
		(getWebpUrlForImage as ReturnType<typeof vi.fn>).mockImplementation(
			(url?: string | null) => url ?? '',
		);
		(defaultImg as ReturnType<typeof vi.fn>).mockImplementation(
			(type: string) => `https://default.img/${type}`,
		);
		(reportedContentsDataAPI as ReturnType<typeof vi.fn>).mockResolvedValue({ data: {} });
		(moderationVideoDetailsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({ data: {} });
		(reportedCountsAPI as ReturnType<typeof vi.fn>).mockResolvedValue({
			data: {
				audio_comments_reports: 0,
				text_comment_reports: 0,
				total_comment_reports: 0,
				video_reports: 0,
			},
		});
	});

	// ─── Table structure ──────────────────────────────────────────────────────
	describe('Table structure', () => {
		it('renders a table element', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(screen.getByRole('table')).toBeInTheDocument();
		});

		it('renders a column header for each column in the columns prop', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(screen.getAllByRole('columnheader')).toHaveLength(defaultColumns.length);
		});

		it('renders a checkbox in the header for checkbox columns', () => {
			render(<QueuedDataTable {...buildProps()} />);
			const headerCheckboxes = screen
				.getAllByRole('checkbox')
				.filter((el) => el.closest('th'));
			expect(headerCheckboxes.length).toBeGreaterThan(0);
		});

		it('renders the label text for non-checkbox columns', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(screen.getByText('Date')).toBeInTheDocument();
		});

		it('applies cursor-pointer class to sortable columns', () => {
			render(<QueuedDataTable {...buildProps({ columns: [reportsColumn] })} />);
			const headers = screen.getAllByRole('columnheader');
			expect(headers[0]).toHaveClass('cursor-pointer');
		});

		it('does not apply cursor-pointer to non-sortable columns', () => {
			render(<QueuedDataTable {...buildProps()} />);
			const headers = screen.getAllByRole('columnheader');
			const dateHeader = headers.find((h) => h.textContent?.includes('Date'));
			expect(dateHeader).not.toHaveClass('cursor-pointer');
		});

		it('renders SvgCustomSort icon for the Reports column', () => {
			render(<QueuedDataTable {...buildProps({ columns: [reportsColumn] })} />);
			expect(screen.getByTestId('sort-icon')).toBeInTheDocument();
		});

		it('VideoModal is not visible on initial render', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(screen.queryByTestId('video-modal')).not.toBeInTheDocument();
		});
	});

	// ─── Empty state ──────────────────────────────────────────────────────────
	describe('Empty state', () => {
		it('does not render row checkboxes when result is empty', () => {
			render(<QueuedDataTable {...buildProps({ data: { result: [], count: 0 } })} />);
			const rowCheckboxes = screen.getAllByRole('checkbox').filter((el) => el.closest('td'));
			expect(rowCheckboxes).toHaveLength(0);
		});

		it('does not render any icons when result is empty', () => {
			render(<QueuedDataTable {...buildProps({ data: { result: [], count: 0 } })} />);
			expect(screen.queryByTestId('icon-Check')).not.toBeInTheDocument();
			expect(screen.queryByTestId('icon-Delete')).not.toBeInTheDocument();
		});

		it('does not call renderFlaggedBy when result is empty', () => {
			render(<QueuedDataTable {...buildProps({ data: { result: [], count: 0 } })} />);
			expect(renderFlaggedBy).not.toHaveBeenCalled();
		});
	});

	// ─── Row rendering ────────────────────────────────────────────────────────
	describe('Row rendering', () => {
		it('renders the formatted date via dayjs for each row', () => {
			render(
				<QueuedDataTable
					{...buildProps({ data: { result: [makeUserItem()], count: 1 } })}
				/>,
			);
			expect(screen.getByText('Jan 1 2024, 10:00 AM')).toBeInTheDocument();
		});

		it('calls dayjs with the created_at value', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(dayjs).toHaveBeenCalledWith('2024-01-01T10:00:00Z');
		});

		it('renders the renderFlaggedBy result in the flagged_by cell', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(screen.getByText('flagged@example.com')).toBeInTheDocument();
		});

		it('calls renderFlaggedBy with the flagged_by array', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(renderFlaggedBy).toHaveBeenCalledWith(['user@example.com']);
		});

		it('renders the flag_count value', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(screen.getByText('42')).toBeInTheDocument();
		});

		it('renders all_violation_list text when present', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(screen.getByText('spam, hate speech')).toBeInTheDocument();
		});

		it('renders "-" for all_violation_list when null', () => {
			const data = { result: [{ ...mockItem, all_violation_list: null }], count: 1 };
			render(<QueuedDataTable {...buildProps({ data })} />);
			expect(screen.getAllByText('-').length).toBeGreaterThan(0);
		});

		it('renders one row per result item', () => {
			const data = { result: [mockItem, { ...mockItem, ids: 'item-2' }], count: 2 };
			render(<QueuedDataTable {...buildProps({ data })} />);
			expect(screen.getAllByTestId('icon-Check')).toHaveLength(2);
		});
	});

	// ─── content_type column ──────────────────────────────────────────────────
	describe('content_type column', () => {
		it('calls getContentTypeDetails with the content_type value', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(getContentTypeDetails).toHaveBeenCalledWith(2);
		});

		it('renders the Icon with the iconName from getContentTypeDetails', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(screen.getByTestId('icon-Vibration')).toBeInTheDocument();
		});

		it('renders the label from getContentTypeDetails', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(screen.getByText('Post')).toBeInTheDocument();
		});

		it('does not render content type Icon when iconName is absent', () => {
			(getContentTypeDetails as ReturnType<typeof vi.fn>).mockReturnValue({
				iconName: undefined,
				label: 'Unknown',
			});
			render(<QueuedDataTable {...buildProps()} />);
			expect(screen.queryByTestId('icon-Vibration')).not.toBeInTheDocument();
		});
	});

	// ─── Content preview: Post (content_type=2) ───────────────────────────────
	describe('Content preview — Post (content_type=2)', () => {
		it('calls getWebpUrlForImage with the thumbnail URL', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(getWebpUrlForImage).toHaveBeenCalledWith('https://example.com/thumb.jpg');
		});

		it('renders an img with src from getWebpUrlForImage', () => {
			(getWebpUrlForImage as ReturnType<typeof vi.fn>).mockReturnValue(
				'https://example.com/thumb.jpg',
			);
			render(<QueuedDataTable {...buildProps()} />);
			const img = screen.getByAltText('post');
			expect(img).toHaveAttribute('src', 'https://example.com/thumb.jpg');
		});

		it('falls back to defaultImg when getWebpUrlForImage returns empty string', () => {
			(getWebpUrlForImage as ReturnType<typeof vi.fn>).mockReturnValue('');
			(defaultImg as ReturnType<typeof vi.fn>).mockReturnValue(
				'https://default.img/communityBanner',
			);
			render(<QueuedDataTable {...buildProps()} />);
			const img = screen.getByAltText('post');
			expect(img).toHaveAttribute('src', 'https://default.img/communityBanner');
		});

		it('renders the post description_text', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(screen.getByText('Post description')).toBeInTheDocument();
		});

		it('renders group_name and community_name', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(screen.getByText(/My Group/)).toBeInTheDocument();
			expect(screen.getByText(/My Community/)).toBeInTheDocument();
		});
	});

	// ─── Content preview: Comment (content_type=3) ───────────────────────────
	describe('Content preview — Comment (content_type=3)', () => {
		it('renders video thumbnail img for comment type=1', () => {
			const data = { result: [makeCommentVideoItem()], count: 1 };
			render(<QueuedDataTable {...buildProps({ data })} />);
			const img = screen.getByAltText('post');
			expect(img).toHaveAttribute('src', 'https://example.com/video-thumb.jpg');
		});

		it('renders AudioPlayer img for comment type=2', () => {
			const data = { result: [makeCommentAudioItem()], count: 1 };
			render(<QueuedDataTable {...buildProps({ data })} />);
			const img = screen.getByAltText('audio');
			expect(img).toHaveAttribute('src', 'audio-player-mock.png');
		});

		it('renders comment text for comment type=3', () => {
			const data = { result: [makeCommentTextItem()], count: 1 };
			render(<QueuedDataTable {...buildProps({ data })} />);
			expect(screen.getByText('Comment text here')).toBeInTheDocument();
		});

		it('renders "-" when comment type=3 text is absent', () => {
			const item = { ...makeCommentTextItem(), content: { type: 3, text: null } };
			const data = { result: [item], count: 1 };
			render(<QueuedDataTable {...buildProps({ data })} />);
			expect(screen.getAllByText('-').length).toBeGreaterThan(0);
		});
	});

	// ─── Content preview: User (content_type=4) ──────────────────────────────
	describe('Content preview — User (content_type=4)', () => {
		it('renders Avatar with the user dp', () => {
			const data = { result: [makeUserItem()], count: 1 };
			render(<QueuedDataTable {...buildProps({ data })} />);
			const avatar = screen.getByTestId('avatar');
			expect(avatar).toHaveAttribute('src', 'https://example.com/user.jpg');
		});

		it('renders the user name', () => {
			const data = { result: [makeUserItem()], count: 1 };
			render(<QueuedDataTable {...buildProps({ data })} />);
			expect(screen.getByText('Jane Doe')).toBeInTheDocument();
		});

		it('renders @handle for the user', () => {
			const data = { result: [makeUserItem()], count: 1 };
			render(<QueuedDataTable {...buildProps({ data })} />);
			expect(screen.getByText('@janedoe')).toBeInTheDocument();
		});
	});

	// ─── Content preview: Group (content_type=5) ─────────────────────────────
	describe('Content preview — Group (content_type=5)', () => {
		it('renders the group name', () => {
			const data = { result: [makeGroupItem()], count: 1 };
			render(<QueuedDataTable {...buildProps({ data })} />);
			expect(screen.getByText('Cool Group')).toBeInTheDocument();
		});

		it('renders the group community_name', () => {
			const data = { result: [makeGroupItem()], count: 1 };
			render(<QueuedDataTable {...buildProps({ data })} />);
			expect(screen.getByText('Cool Community')).toBeInTheDocument();
		});
	});

	// ─── Content preview: Community (content_type=6) ─────────────────────────
	describe('Content preview — Community (content_type=6)', () => {
		it('renders Avatar with the community dp', () => {
			const data = { result: [makeCommunityItem()], count: 1 };
			render(<QueuedDataTable {...buildProps({ data })} />);
			const avatar = screen.getByTestId('avatar');
			expect(avatar).toHaveAttribute('src', 'https://example.com/community.jpg');
		});

		it('renders @handle for the community', () => {
			const data = { result: [makeCommunityItem()], count: 1 };
			render(<QueuedDataTable {...buildProps({ data })} />);
			expect(screen.getByText('@coolcomm')).toBeInTheDocument();
		});
	});

	// ─── Owner column ─────────────────────────────────────────────────────────
	describe('Owner column', () => {
		it('renders @owner when owner is present', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(screen.getByText('@john_doe')).toBeInTheDocument();
		});

		it('renders "-" when owner is absent', () => {
			const data = { result: [{ ...mockItem, owner: null }], count: 1 };
			render(<QueuedDataTable {...buildProps({ data })} />);
			expect(screen.getAllByText('-').length).toBeGreaterThan(0);
		});
	});

	// ─── Guideline column ─────────────────────────────────────────────────────
	describe('Guideline column', () => {
		it('renders guideline badge text when guidelines are present', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(screen.getByText('brand')).toBeInTheDocument();
		});

		it('calls getStyleByGuideline for each guideline item', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(getStyleByGuideline).toHaveBeenCalledWith('brand');
		});

		it('renders "-" when guideline array is empty', () => {
			const data = { result: [{ ...mockItem, guideline: [] }], count: 1 };
			render(<QueuedDataTable {...buildProps({ data })} />);
			expect(screen.getAllByText('-').length).toBeGreaterThan(0);
		});

		it('renders a Tooltip wrapping each guideline badge', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(screen.getByTestId('tooltip')).toBeInTheDocument();
		});

		it('renders multiple guideline badges when multiple guidelines exist', () => {
			const data = {
				result: [{ ...mockItem, guideline: ['brand', 'platform'] }],
				count: 1,
			};
			render(<QueuedDataTable {...buildProps({ data })} />);
			expect(screen.getByText('brand')).toBeInTheDocument();
			expect(screen.getByText('platform')).toBeInTheDocument();
		});
	});

	// ─── Row selection checkboxes ─────────────────────────────────────────────
	describe('Row selection checkboxes', () => {
		it('row checkbox is unchecked initially', () => {
			render(<QueuedDataTable {...buildProps()} />);
			const rowCheckboxes = screen.getAllByRole('checkbox').filter((el) => el.closest('td'));
			expect(rowCheckboxes[0]).not.toBeChecked();
		});

		it('clicking a row checkbox calls onSelectedRows', async () => {
			const onSelectedRows = vi.fn();
			render(<QueuedDataTable {...buildProps({ onSelectedRows })} />);
			const rowCheckbox = screen.getAllByRole('checkbox').find((el) => el.closest('td'))!;
			await userEvent.click(rowCheckbox);
			expect(onSelectedRows).toHaveBeenCalled();
		});

		it('clicking a row checkbox marks it as checked', async () => {
			render(<QueuedDataTable {...buildProps()} />);
			const rowCheckbox = screen.getAllByRole('checkbox').find((el) => el.closest('td'))!;
			await userEvent.click(rowCheckbox);
			expect(rowCheckbox).toBeChecked();
		});

		it('clicking a checked row checkbox unchecks it', async () => {
			render(<QueuedDataTable {...buildProps()} />);
			const rowCheckbox = screen.getAllByRole('checkbox').find((el) => el.closest('td'))!;
			await userEvent.click(rowCheckbox);
			await userEvent.click(rowCheckbox);
			expect(rowCheckbox).not.toBeChecked();
		});
	});

	// ─── Select-all checkbox ──────────────────────────────────────────────────
	describe('Select-all checkbox', () => {
		it('select-all checkbox is unchecked initially', () => {
			render(<QueuedDataTable {...buildProps()} />);
			const headerCheckbox = screen.getAllByRole('checkbox').find((el) => el.closest('th'))!;
			expect(headerCheckbox).not.toBeChecked();
		});

		it('select-all becomes checked after all rows are selected', async () => {
			render(<QueuedDataTable {...buildProps()} />);
			const rowCheckbox = screen.getAllByRole('checkbox').find((el) => el.closest('td'))!;
			await userEvent.click(rowCheckbox);
			const headerCheckbox = screen.getAllByRole('checkbox').find((el) => el.closest('th'))!;
			expect(headerCheckbox).toBeChecked();
		});

		it('clicking select-all when nothing is selected calls onSelectedRows with all ids', async () => {
			const onSelectedRows = vi.fn();
			render(<QueuedDataTable {...buildProps({ onSelectedRows })} />);
			const headerCheckbox = screen.getAllByRole('checkbox').find((el) => el.closest('th'))!;
			await userEvent.click(headerCheckbox);
			expect(onSelectedRows).toHaveBeenCalledWith(['item-1']);
		});

		it('clicking select-all when all are selected calls onSelectedRows with empty array', async () => {
			const onSelectedRows = vi.fn();
			render(<QueuedDataTable {...buildProps({ onSelectedRows })} />);
			// Select the row first via row checkbox
			const rowCheckbox = screen.getAllByRole('checkbox').find((el) => el.closest('td'))!;
			await userEvent.click(rowCheckbox);
			// Now click select-all (in "all selected" state)
			const headerCheckbox = screen.getAllByRole('checkbox').find((el) => el.closest('th'))!;
			await userEvent.click(headerCheckbox);
			expect(onSelectedRows).toHaveBeenLastCalledWith([]);
		});
	});

	// ─── Approve action ───────────────────────────────────────────────────────
	describe('Approve action', () => {
		it('renders an Approve (Check) button for each row', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(screen.getByTestId('icon-Check')).toBeInTheDocument();
		});

		it('clicking Approve calls onSetItemIntoAction with ids, type, and "approve"', async () => {
			const onSetItemIntoAction = vi.fn();
			render(<QueuedDataTable {...buildProps({ onSetItemIntoAction })} />);
			const approveBtn = screen.getByTestId('icon-Check').closest('button')!;
			await userEvent.click(approveBtn);
			expect(onSetItemIntoAction).toHaveBeenCalledWith('item-1', 2, 'approve');
		});

		it('clicking Approve does NOT call onSetIsDeleteModalOpen', async () => {
			const onSetIsDeleteModalOpen = vi.fn();
			render(<QueuedDataTable {...buildProps({ onSetIsDeleteModalOpen })} />);
			const approveBtn = screen.getByTestId('icon-Check').closest('button')!;
			await userEvent.click(approveBtn);
			expect(onSetIsDeleteModalOpen).not.toHaveBeenCalled();
		});
	});

	// ─── Delete/Remove action ─────────────────────────────────────────────────
	describe('Delete/Remove action', () => {
		it('renders a Delete button for each row', () => {
			render(<QueuedDataTable {...buildProps()} />);
			expect(screen.getByTestId('icon-Delete')).toBeInTheDocument();
		});

		it('clicking Delete calls onSetItemIntoAction with ids, type, and "delete"', async () => {
			const onSetItemIntoAction = vi.fn();
			render(<QueuedDataTable {...buildProps({ onSetItemIntoAction })} />);
			const deleteBtn = screen.getByTestId('icon-Delete').closest('button')!;
			await userEvent.click(deleteBtn);
			expect(onSetItemIntoAction).toHaveBeenCalledWith('item-1', 2, 'delete');
		});

		it('clicking Delete calls onSetIsDeleteModalOpen with true', async () => {
			const onSetIsDeleteModalOpen = vi.fn();
			render(<QueuedDataTable {...buildProps({ onSetIsDeleteModalOpen })} />);
			const deleteBtn = screen.getByTestId('icon-Delete').closest('button')!;
			await userEvent.click(deleteBtn);
			expect(onSetIsDeleteModalOpen).toHaveBeenCalledWith(true);
		});
	});

	// ─── Sort behavior ────────────────────────────────────────────────────────
	describe('Sort behavior (handleSortClick)', () => {
		it('clicking a sortable column header calls setPaginationConfig', async () => {
			const setPaginationConfig = vi.fn();
			render(
				<QueuedDataTable
					{...buildProps({ columns: [reportsColumn], setPaginationConfig })}
				/>,
			);
			await userEvent.click(screen.getByText('Reports'));
			expect(setPaginationConfig).toHaveBeenCalled();
		});

		it('clicking any column header calls setPaginationConfig (onClick fires on all th elements)', async () => {
			const setPaginationConfig = vi.fn();
			render(
				<QueuedDataTable {...buildProps({ columns: [dateColumn], setPaginationConfig })} />,
			);
			await userEvent.click(screen.getByText('Date'));
			expect(setPaginationConfig).toHaveBeenCalled();
		});

		it('first click on Reports column transitions sort_dir from null to asc', async () => {
			const setPaginationConfig = vi.fn();
			render(
				<QueuedDataTable
					{...buildProps({
						columns: [reportsColumn],
						paginationConfig: { sort_by: null, sort_dir: null },
						setPaginationConfig,
					})}
				/>,
			);
			await userEvent.click(screen.getByText('Reports'));
			const updateFn = setPaginationConfig.mock.calls[0][0];
			const result = updateFn({ sort_by: null, sort_dir: null });
			expect(result.sort_dir).toBe('asc');
			expect(result.sort_by).toBe('reports');
		});

		it('second click on Reports column transitions sort_dir from asc to desc', async () => {
			const setPaginationConfig = vi.fn();
			render(
				<QueuedDataTable
					{...buildProps({
						columns: [reportsColumn],
						paginationConfig: { sort_by: 'reports', sort_dir: 'asc' },
						setPaginationConfig,
					})}
				/>,
			);
			await userEvent.click(screen.getByText('Reports'));
			const updateFn = setPaginationConfig.mock.calls[0][0];
			const result = updateFn({ sort_by: 'reports', sort_dir: 'asc' });
			expect(result.sort_dir).toBe('desc');
		});

		it('third click on Reports column resets sort to null', async () => {
			const setPaginationConfig = vi.fn();
			render(
				<QueuedDataTable
					{...buildProps({
						columns: [reportsColumn],
						paginationConfig: { sort_by: 'reports', sort_dir: 'desc' },
						setPaginationConfig,
					})}
				/>,
			);
			await userEvent.click(screen.getByText('Reports'));
			const updateFn = setPaginationConfig.mock.calls[0][0];
			const result = updateFn({ sort_by: 'reports', sort_dir: 'desc' });
			expect(result.sort_dir).toBeNull();
			expect(result.sort_by).toBeNull();
		});
	});

	// ─── Row click / VideoModal ───────────────────────────────────────────────
	describe('Row click / VideoModal', () => {
		it('clicking a Post row (content_type=2) opens the VideoModal', async () => {
			render(<QueuedDataTable {...buildProps()} />);
			const flagCountCell = screen.getByText('42');
			await act(async () => {
				await userEvent.click(flagCountCell);
			});
			expect(screen.getByTestId('video-modal')).toBeInTheDocument();
		});

		it('clicking a Post row calls reportedContentsDataAPI with content_id', async () => {
			render(<QueuedDataTable {...buildProps()} />);
			const flagCountCell = screen.getByText('42');
			await act(async () => {
				await userEvent.click(flagCountCell);
			});
			expect(reportedContentsDataAPI).toHaveBeenCalledWith({
				content_id: 123,
				content_type: 2,
			});
		});

		it('clicking a Post row calls moderationVideoDetailsAPI with content_id', async () => {
			render(<QueuedDataTable {...buildProps()} />);
			await act(async () => {
				await userEvent.click(screen.getByText('42'));
			});
			expect(moderationVideoDetailsAPI).toHaveBeenCalledWith({ conversation_video_id: 123 });
		});

		it('clicking a Post row calls reportedCountsAPI with content_id', async () => {
			render(<QueuedDataTable {...buildProps()} />);
			await act(async () => {
				await userEvent.click(screen.getByText('42'));
			});
			expect(reportedCountsAPI).toHaveBeenCalledWith({ video_id: 123 });
		});

		it('VideoModal onResponse closes the modal and calls onResponse prop', async () => {
			const onResponse = vi.fn();
			render(<QueuedDataTable {...buildProps({ onResponse })} />);
			// Open the modal
			await act(async () => {
				await userEvent.click(screen.getByText('42'));
			});
			expect(screen.getByTestId('video-modal')).toBeInTheDocument();
			// Trigger onResponse
			await act(async () => {
				capturedVideoModalOnResponse!();
			});
			expect(screen.queryByTestId('video-modal')).not.toBeInTheDocument();
			expect(onResponse).toHaveBeenCalled();
		});

		it('clicking Approve button does NOT open VideoModal (stops propagation)', async () => {
			render(<QueuedDataTable {...buildProps()} />);
			const approveBtn = screen.getByTestId('icon-Check').closest('button')!;
			await userEvent.click(approveBtn);
			expect(screen.queryByTestId('video-modal')).not.toBeInTheDocument();
		});
	});

	// ─── Permission gating ────────────────────────────────────────────────────
	describe('Permission gating', () => {
		it('row checkbox is disabled when hasPermission returns false', () => {
			(hasPermission as ReturnType<typeof vi.fn>).mockReturnValue(false);
			render(<QueuedDataTable {...buildProps()} />);
			const rowCheckboxes = screen.getAllByRole('checkbox').filter((el) => el.closest('td'));
			expect(rowCheckboxes[0]).toBeDisabled();
		});

		it('Approve button is disabled when hasPermission returns false for create/edit', () => {
			(hasPermission as ReturnType<typeof vi.fn>).mockImplementation(
				(_res: string, action: string | string[]) => {
					if (Array.isArray(action) && action.includes('create')) return false;
					return true;
				},
			);
			render(<QueuedDataTable {...buildProps()} />);
			const approveBtn = screen.getByTestId('icon-Check').closest('button')!;
			expect(approveBtn).toBeDisabled();
		});

		it('header checkbox is disabled when hasPermission returns false', () => {
			(hasPermission as ReturnType<typeof vi.fn>).mockReturnValue(false);
			render(<QueuedDataTable {...buildProps()} />);
			const headerCheckbox = screen.getAllByRole('checkbox').find((el) => el.closest('th'))!;
			expect(headerCheckbox).toBeDisabled();
		});
	});
});
