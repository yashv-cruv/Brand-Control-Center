import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── dayjs mock ───────────────────────────────────────────────────────────────
vi.mock('dayjs', () => ({
	default: vi.fn(() => ({
		format: vi.fn(() => 'Jan 1 2024, 10:00 AM'),
	})),
}));

// ─── Avatar mock ──────────────────────────────────────────────────────────────
vi.mock('@components/Avatar', () => ({
	default: ({ src, size }: { src: string; size?: number }) => (
		<img data-testid='avatar' src={src} alt='avatar' data-size={size} />
	),
}));

// ─── Icon mock ────────────────────────────────────────────────────────────────
vi.mock('@components/icon/Icon', () => ({
	default: ({ icon, size }: { icon: string; size?: string }) => (
		<span data-testid='icon' data-icon={icon} data-size={size} />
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

// ─── functions mock ───────────────────────────────────────────────────────────
vi.mock('../../functions', () => ({
	getContentTypeDetails: vi.fn(() => ({ iconName: 'Vibration', label: 'Post' })),
	getStyleByAction: vi.fn(() => ({
		backgroundColor: '#EDF0FF',
		border: '1px solid #DBE1FE',
		color: '#4D69FA',
	})),
}));

// ─── Lazy imports (after mocks) ───────────────────────────────────────────────
import HistoryDataTable from '../HistoryDataTable';
import { getContentTypeDetails, getStyleByAction } from '../../functions';
import { getWebpUrlForImage } from '@common/function/getWebpUrlForImage';
import { defaultImg } from '@common/function/onImageError';
import dayjs from 'dayjs';

// ─── Fixtures ─────────────────────────────────────────────────────────────────
const mockColumns = [
	{ key: 'reviewed_at', label: 'Reviewed At', style: {}, isSort: false },
	{ key: 'action_by', label: 'Action By', style: {}, isSort: false },
	{ key: 'action', label: 'Action', style: {}, isSort: true },
	{ key: 'content_type', label: 'Content Type', style: {}, isSort: false },
	{ key: 'content', label: 'Content', style: {}, isSort: false },
	{ key: 'all_violation_list', label: 'Violations', style: {}, isSort: false },
];

const makePostItem = (overrides = {}) => ({
	reviewed_at: '2024-01-01T10:00:00Z',
	action_by: 'admin@example.com',
	action: 'approved',
	content_type: 2,
	all_violation_list: 'spam, hate speech',
	content: {
		thumbail_url: 'https://example.com/thumb.jpg',
		created_at: '2024-01-01T09:00:00Z',
		description_text: 'This is a post',
		group_name: 'My Group',
		community_name: 'My Community',
	},
	...overrides,
});

const makeCommentVideoItem = () => ({
	reviewed_at: '2024-01-01T10:00:00Z',
	action_by: 'mod@example.com',
	action: 'deleted',
	content_type: 3,
	all_violation_list: 'violence',
	content: {
		type: 1,
		thumbail_url: 'https://example.com/video-thumb.jpg',
	},
});

const makeCommentAudioItem = () => ({
	reviewed_at: '2024-01-01T10:00:00Z',
	action_by: 'mod@example.com',
	action: 'deleted',
	content_type: 3,
	all_violation_list: null,
	content: {
		type: 2,
	},
});

const makeCommentTextItem = () => ({
	reviewed_at: '2024-01-01T10:00:00Z',
	action_by: 'mod@example.com',
	action: 'deleted',
	content_type: 3,
	all_violation_list: null,
	content: {
		type: 3,
		text: 'Comment text here',
	},
});

const makeUserItem = () => ({
	reviewed_at: '2024-01-01T10:00:00Z',
	action_by: 'admin@example.com',
	action: 'approved',
	content_type: 4,
	all_violation_list: null,
	content: {
		dp: 'https://example.com/user.jpg',
		name: 'John Doe',
		handle: 'johndoe',
	},
});

const makeGroupItem = () => ({
	reviewed_at: '2024-01-01T10:00:00Z',
	action_by: 'admin@example.com',
	action: 'approved',
	content_type: 5,
	all_violation_list: null,
	content: {
		name: 'Cool Group',
		community_name: 'Cool Community',
	},
});

const makeCommunityItem = () => ({
	reviewed_at: '2024-01-01T10:00:00Z',
	action_by: 'admin@example.com',
	action: 'approved',
	content_type: 6,
	all_violation_list: null,
	content: {
		dp: 'https://example.com/community.jpg',
		name: 'Cool Community',
		handle: 'coolcommunity',
	},
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ContentModeration HistoryDataTable', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		(getContentTypeDetails as ReturnType<typeof vi.fn>).mockReturnValue({
			iconName: 'Vibration',
			label: 'Post',
		});
		(getStyleByAction as ReturnType<typeof vi.fn>).mockReturnValue({
			backgroundColor: '#EDF0FF',
			border: '1px solid #DBE1FE',
			color: '#4D69FA',
		});
		(getWebpUrlForImage as ReturnType<typeof vi.fn>).mockImplementation(
			(url?: string | null) => url ?? '',
		);
		(defaultImg as ReturnType<typeof vi.fn>).mockImplementation(
			(type: string) => `https://default.img/${type}`,
		);
	});

	// ─── Table structure ──────────────────────────────────────────────────────
	describe('Table structure', () => {
		it('renders a table element', () => {
			render(<HistoryDataTable columns={mockColumns} data={[] as any} noOfRecords={0} />);
			expect(screen.getByRole('table')).toBeInTheDocument();
		});

		it('renders a column header for each entry in columns prop', () => {
			render(<HistoryDataTable columns={mockColumns} data={[] as any} noOfRecords={0} />);
			const headers = screen.getAllByRole('columnheader');
			expect(headers).toHaveLength(mockColumns.length);
		});

		it('renders the correct label text for each column header', () => {
			render(<HistoryDataTable columns={mockColumns} data={[] as any} noOfRecords={0} />);
			mockColumns.forEach(({ label }) => {
				expect(screen.getByText(label)).toBeInTheDocument();
			});
		});

		it('applies cursor-pointer class to sortable columns', () => {
			render(<HistoryDataTable columns={mockColumns} data={[] as any} noOfRecords={0} />);
			const headers = screen.getAllByRole('columnheader');
			const actionHeader = headers[2]; // 'Action' column has isSort: true
			expect(actionHeader).toHaveClass('cursor-pointer');
		});

		it('does not apply cursor-pointer to non-sortable columns', () => {
			render(<HistoryDataTable columns={mockColumns} data={[] as any} noOfRecords={0} />);
			const headers = screen.getAllByRole('columnheader');
			expect(headers[0]).not.toHaveClass('cursor-pointer');
		});

		it('renders no column headers when columns is empty', () => {
			render(<HistoryDataTable columns={[]} data={[] as any} noOfRecords={0} />);
			expect(screen.queryAllByRole('columnheader')).toHaveLength(0);
		});
	});

	// ─── noOfRecords gate ─────────────────────────────────────────────────────
	describe('noOfRecords gate', () => {
		it('does not render any rows when noOfRecords is 0', () => {
			const data = [makePostItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={0} />);
			expect(screen.queryByTestId('icon')).not.toBeInTheDocument();
			expect(screen.queryByTestId('avatar')).not.toBeInTheDocument();
		});

		it('renders rows when noOfRecords is greater than 0', () => {
			const data = [makePostItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getByTestId('icon')).toBeInTheDocument();
		});

		it('renders one row per data item when noOfRecords > 0', () => {
			const data = [makePostItem(), makeUserItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={2} />);
			expect(screen.getAllByTestId('icon')).toHaveLength(2);
		});
	});

	// ─── reviewed_at column ───────────────────────────────────────────────────
	describe('reviewed_at column', () => {
		it('renders the formatted date', () => {
			// Use a non-Post content type to avoid the second dayjs call inside Post preview
			const data = [makeUserItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getByText('Jan 1 2024, 10:00 AM')).toBeInTheDocument();
		});

		it('calls dayjs with the reviewed_at value', () => {
			const data = [makeUserItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(dayjs).toHaveBeenCalledWith('2024-01-01T10:00:00Z');
		});

		it('renders at least one formatted date for Post type (reviewed_at + content.created_at)', () => {
			const data = [makePostItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getAllByText('Jan 1 2024, 10:00 AM')).toHaveLength(2);
		});
	});

	// ─── action_by column ─────────────────────────────────────────────────────
	describe('action_by column', () => {
		it('renders the action_by text', () => {
			const data = [makePostItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getByText('admin@example.com')).toBeInTheDocument();
		});

		it('renders different action_by values per row', () => {
			const data = [makePostItem(), makeCommentVideoItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={2} />);
			expect(screen.getByText('admin@example.com')).toBeInTheDocument();
			expect(screen.getByText('mod@example.com')).toBeInTheDocument();
		});
	});

	// ─── action column ────────────────────────────────────────────────────────
	describe('action column', () => {
		it('renders action text when action is present', () => {
			const data = [makePostItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getByText('approved')).toBeInTheDocument();
		});

		it('calls getStyleByAction with the action value', () => {
			const data = [makePostItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(getStyleByAction).toHaveBeenCalledWith('approved');
		});

		it('renders "-" when action is absent', () => {
			const data = [makePostItem({ action: null })] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getByText('-')).toBeInTheDocument();
		});

		it('does not call getStyleByAction when action is absent', () => {
			const data = [makePostItem({ action: null })] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(getStyleByAction).not.toHaveBeenCalled();
		});

		it('applies the returned style to the action span', () => {
			(getStyleByAction as ReturnType<typeof vi.fn>).mockReturnValue({
				backgroundColor: '#FEEEE9',
				border: '1px solid #FDDDD3',
				color: '#F35421',
			});
			const data = [makePostItem({ action: 'deleted' })] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			const actionSpan = screen.getByText('deleted');
			expect(actionSpan).toHaveStyle({ backgroundColor: '#FEEEE9', color: '#F35421' });
		});
	});

	// ─── content_type column ─────────────────────────────────────────────────
	describe('content_type column', () => {
		it('calls getContentTypeDetails with the content_type value', () => {
			const data = [makePostItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(getContentTypeDetails).toHaveBeenCalledWith(2);
		});

		it('renders the Icon with the iconName from getContentTypeDetails', () => {
			const data = [makePostItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getByTestId('icon')).toHaveAttribute('data-icon', 'Vibration');
		});

		it('renders the label from getContentTypeDetails', () => {
			const data = [makePostItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getByText('Post')).toBeInTheDocument();
		});

		it('renders different content type labels for each row', () => {
			(getContentTypeDetails as ReturnType<typeof vi.fn>)
				.mockReturnValueOnce({ iconName: 'Vibration', label: 'Post' })
				.mockReturnValueOnce({ iconName: 'InsertComment', label: 'Comment' });
			const data = [makePostItem(), makeCommentTextItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={2} />);
			expect(screen.getByText('Post')).toBeInTheDocument();
			expect(screen.getByText('Comment')).toBeInTheDocument();
		});

		it('does not render Icon when iconName is absent', () => {
			(getContentTypeDetails as ReturnType<typeof vi.fn>).mockReturnValue({
				iconName: undefined,
				label: 'Unknown',
			});
			const data = [makePostItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.queryByTestId('icon')).not.toBeInTheDocument();
		});
	});

	// ─── Content preview: Post (content_type=2) ───────────────────────────────
	describe('Content preview — Post (content_type=2)', () => {
		it('calls getWebpUrlForImage with the thumbnail URL', () => {
			const data = [makePostItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(getWebpUrlForImage).toHaveBeenCalledWith('https://example.com/thumb.jpg');
		});

		it('renders an img with src from getWebpUrlForImage', () => {
			(getWebpUrlForImage as ReturnType<typeof vi.fn>).mockReturnValue(
				'https://example.com/thumb.jpg',
			);
			const data = [makePostItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			const img = screen.getByAltText('post');
			expect(img).toHaveAttribute('src', 'https://example.com/thumb.jpg');
		});

		it('falls back to defaultImg when getWebpUrlForImage returns empty string', () => {
			(getWebpUrlForImage as ReturnType<typeof vi.fn>).mockReturnValue('');
			(defaultImg as ReturnType<typeof vi.fn>).mockReturnValue(
				'https://default.img/communityBanner',
			);
			const data = [makePostItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			const img = screen.getByAltText('post');
			expect(img).toHaveAttribute('src', 'https://default.img/communityBanner');
		});

		it('renders the post description_text', () => {
			const data = [makePostItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getByText('This is a post')).toBeInTheDocument();
		});

		it('renders "-" when description_text is absent', () => {
			const data = [
				makePostItem({ content: { thumbail_url: '', description_text: null } }),
			] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getAllByText('-').length).toBeGreaterThan(0);
		});

		it('renders group_name and community_name', () => {
			const data = [makePostItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getByText(/My Group/)).toBeInTheDocument();
			expect(screen.getByText(/My Community/)).toBeInTheDocument();
		});
	});

	// ─── Content preview: Comment (content_type=3) ───────────────────────────
	describe('Content preview — Comment (content_type=3)', () => {
		it('renders video thumbnail img for comment type=1', () => {
			const data = [makeCommentVideoItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			const img = screen.getByAltText('video');
			expect(img).toHaveAttribute('src', 'https://example.com/video-thumb.jpg');
		});

		it('renders AudioPlayer img for comment type=2', () => {
			const data = [makeCommentAudioItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			const img = screen.getByAltText('audio');
			expect(img).toHaveAttribute('src', 'audio-player-mock.png');
		});

		it('renders comment text for comment type=3', () => {
			const data = [makeCommentTextItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getByText('Comment text here')).toBeInTheDocument();
		});

		it('renders "-" when comment type=3 text is absent', () => {
			const data = [
				{
					...makeCommentTextItem(),
					content: { type: 3, text: null },
				},
			] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getAllByText('-').length).toBeGreaterThan(0);
		});

		it('does not render video img when comment type is not 1', () => {
			const data = [makeCommentTextItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.queryByAltText('video')).not.toBeInTheDocument();
		});

		it('does not render audio img when comment type is not 2', () => {
			const data = [makeCommentVideoItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.queryByAltText('audio')).not.toBeInTheDocument();
		});
	});

	// ─── Content preview: User (content_type=4) ──────────────────────────────
	describe('Content preview — User (content_type=4)', () => {
		it('renders Avatar with the user dp', () => {
			const data = [makeUserItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			const avatar = screen.getByTestId('avatar');
			expect(avatar).toHaveAttribute('src', 'https://example.com/user.jpg');
		});

		it('renders Avatar with defaultImg when dp is absent', () => {
			(defaultImg as ReturnType<typeof vi.fn>).mockReturnValue(
				'https://default.img/community',
			);
			const data = [
				{ ...makeUserItem(), content: { dp: '', name: 'Jane', handle: 'jane' } },
			] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			const avatar = screen.getByTestId('avatar');
			expect(avatar).toHaveAttribute('src', 'https://default.img/community');
		});

		it('renders the user name', () => {
			const data = [makeUserItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getByText('John Doe')).toBeInTheDocument();
		});

		it('renders @handle for the user', () => {
			const data = [makeUserItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getByText('@johndoe')).toBeInTheDocument();
		});

		it('renders "-" when user name is absent', () => {
			const data = [
				{ ...makeUserItem(), content: { dp: '', name: null, handle: 'jane' } },
			] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getAllByText('-').length).toBeGreaterThan(0);
		});
	});

	// ─── Content preview: Group (content_type=5) ─────────────────────────────
	describe('Content preview — Group (content_type=5)', () => {
		it('renders the group name', () => {
			const data = [makeGroupItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getByText('Cool Group')).toBeInTheDocument();
		});

		it('renders the group community_name', () => {
			const data = [makeGroupItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getByText('Cool Community')).toBeInTheDocument();
		});

		it('renders "-" when group name is absent', () => {
			const data = [
				{ ...makeGroupItem(), content: { name: null, community_name: 'My Community' } },
			] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getAllByText('-').length).toBeGreaterThan(0);
		});

		it('does not render Avatar for group content', () => {
			const data = [makeGroupItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.queryByTestId('avatar')).not.toBeInTheDocument();
		});
	});

	// ─── Content preview: Community (content_type=6) ─────────────────────────
	describe('Content preview — Community (content_type=6)', () => {
		it('renders Avatar with the community dp', () => {
			const data = [makeCommunityItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			const avatar = screen.getByTestId('avatar');
			expect(avatar).toHaveAttribute('src', 'https://example.com/community.jpg');
		});

		it('renders the community name', () => {
			const data = [makeCommunityItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getByText('Cool Community')).toBeInTheDocument();
		});

		it('renders @handle for the community', () => {
			const data = [makeCommunityItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getByText('@coolcommunity')).toBeInTheDocument();
		});

		it('renders Avatar with defaultImg when dp is absent', () => {
			(defaultImg as ReturnType<typeof vi.fn>).mockReturnValue(
				'https://default.img/community',
			);
			const data = [
				{
					...makeCommunityItem(),
					content: { dp: '', name: 'No Logo Comm', handle: 'nologocomm' },
				},
			] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			const avatar = screen.getByTestId('avatar');
			expect(avatar).toHaveAttribute('src', 'https://default.img/community');
		});
	});

	// ─── all_violation_list column ────────────────────────────────────────────
	describe('all_violation_list column', () => {
		it('renders violation text when present', () => {
			const data = [makePostItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getByText('spam, hate speech')).toBeInTheDocument();
		});

		it('renders "-" when all_violation_list is null', () => {
			const data = [makeUserItem()] as any; // all_violation_list: null
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={1} />);
			expect(screen.getByText('-')).toBeInTheDocument();
		});
	});

	// ─── Multiple rows ────────────────────────────────────────────────────────
	describe('Multiple rows', () => {
		it('calls getContentTypeDetails once per row', () => {
			const data = [makePostItem(), makeUserItem(), makeGroupItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={3} />);
			expect(getContentTypeDetails).toHaveBeenCalledTimes(3);
		});

		it('calls getStyleByAction for each row that has an action', () => {
			const data = [makePostItem(), makeCommentVideoItem()] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={2} />);
			expect(getStyleByAction).toHaveBeenCalledTimes(2);
		});

		it('does not call getStyleByAction for rows with no action', () => {
			const data = [makePostItem({ action: null }), makePostItem({ action: null })] as any;
			render(<HistoryDataTable columns={mockColumns} data={data} noOfRecords={2} />);
			expect(getStyleByAction).not.toHaveBeenCalled();
		});
	});
});
