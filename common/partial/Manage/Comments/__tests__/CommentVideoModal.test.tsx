import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import CommentVideoModal from '../CommentVideoModal';
import { CommentData } from '../type';

// ─── Bootstrap Modal mocks ────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Modal', () => ({
	__esModule: true,
	default: ({
		children,
		isOpen,
	}: {
		children: React.ReactNode;
		isOpen: boolean;
		setIsOpen?: any;
		titleId?: string;
		isCentered?: boolean;
		isAnimation?: boolean;
	}) => (isOpen ? <div data-testid='modal'>{children}</div> : null),
	ModalHeader: ({
		children,
		setIsOpen,
	}: {
		children: React.ReactNode;
		setIsOpen?: (v: boolean) => void;
		className?: string;
	}) => (
		<div data-testid='modal-header'>
			<button data-testid='close-modal' onClick={() => setIsOpen?.(false)}>
				Close
			</button>
			{children}
		</div>
	),
	ModalBody: ({ children }: { children: React.ReactNode; className?: string }) => (
		<div data-testid='modal-body'>{children}</div>
	),
	ModalTitle: ({ children }: { children: React.ReactNode; id?: string; className?: string }) => (
		<div data-testid='modal-title'>{children}</div>
	),
}));

// ─── Avatar mock ──────────────────────────────────────────────────────────────
vi.mock('@components/Avatar', () => ({
	__esModule: true,
	default: ({ src }: { src: string; size?: number; placeholder?: string; onError?: any }) => (
		<img data-testid='avatar' src={src} alt='avatar' />
	),
}));

// ─── Utility mocks ────────────────────────────────────────────────────────────
vi.mock('@common/function/onImageError', () => ({
	__esModule: true,
	defaultImg: vi.fn(() => 'default-img.jpg'),
	onImageError: vi.fn(),
}));

// ─── Bootstrap Button mock ────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({
		children,
		onClick,
		icon,
	}: {
		children?: React.ReactNode;
		onClick?: (e?: any) => void;
		icon?: string;
		color?: string;
		size?: string;
		rounded?: number;
		className?: string;
		isLight?: boolean;
	}) => {
		const label =
			typeof children === 'string' && children.trim()
				? children.trim()
				: (icon ?? 'icon-btn');
		return (
			<button data-testid={`button-${label}`} onClick={onClick}>
				{children}
			</button>
		);
	},
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
const makeSelectedComment = (overrides: Partial<CommentData> = {}): CommentData => ({
	brand: {
		brand_seq_id: 1,
		logo: 'http://example.com/logo.jpg',
		master_user_uuid: 'uuid-1',
		name: 'Test Brand',
		nickname: 'testbrand',
		_id: 'brand-1',
		subdomain: 'test',
	},
	comment: {
		id: 'comment-1',
		comment_text: 'Test video comment',
		comment: [],
		created_at: '2024-01-01T00:00:00Z',
		no_of_sparks: 5,
		type: 1,
		video_url_m3u8: null,
		url: 'http://example.com/video.mp4',
		thumbnail: 'http://example.com/thumb.jpg',
		metadata: null,
	},
	comment_owner: {
		id: 'user-1',
		name: 'Jane Smith',
		nickname: 'janesmith',
		is_avatar: false,
		profile_image: 'http://example.com/profile.jpg',
		profile_image_s: 'http://example.com/profile_s.jpg',
		is_brand_system_user: false,
		brand: { brand_id: 1, brand_slug: 'test' },
	},
	conversation_video: {
		id: 'video-1',
		description_text: 'Test video',
		description_data: null,
		created_at: '2024-01-01T00:00:00Z',
		thumbnail_url: 'http://example.com/thumb.jpg',
		thumbnail_url_s: 'http://example.com/thumb_s.jpg',
		thumbnail_url_l: 'http://example.com/thumb_l.jpg',
	},
	group: {
		id: 'group-1',
		name: 'Test Group',
		description: 'Group description',
	},
	community: {
		community_id: 'community-1',
		name: 'Test Community',
		handle: 'testcommunity',
		color_code: '#000',
		text_color_code: '#fff',
		dp: null,
		dp_s: null,
		dp_m: null,
		dp_l: null,
	},
	...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('CommentVideoModal', () => {
	const mockSetIsOpen = vi.fn();

	const defaultProps = {
		isOpen: true,
		setIsOpen: mockSetIsOpen,
		selectedComment: makeSelectedComment(),
	};

	beforeEach(() => {
		vi.clearAllMocks();
		vi.stubGlobal(
			'requestAnimationFrame',
			vi.fn(() => 1),
		);
		vi.stubGlobal('cancelAnimationFrame', vi.fn());
		Object.defineProperty(HTMLVideoElement.prototype, 'play', {
			configurable: true,
			value: vi.fn().mockResolvedValue(undefined),
		});
		Object.defineProperty(HTMLVideoElement.prototype, 'pause', {
			configurable: true,
			value: vi.fn(),
		});
	});

	// ─── Rendering ────────────────────────────────────────────────────────────
	describe('Rendering', () => {
		it('renders modal when isOpen is true', () => {
			render(<CommentVideoModal {...defaultProps} />);
			expect(screen.getByTestId('modal')).toBeInTheDocument();
		});

		it('does not render modal when isOpen is false', () => {
			render(<CommentVideoModal {...defaultProps} isOpen={false} />);
			expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
		});

		it('renders comment owner name when name is present', () => {
			render(<CommentVideoModal {...defaultProps} />);
			expect(screen.getByText('Jane Smith')).toBeInTheDocument();
		});

		it('renders comment owner nickname when name is absent', () => {
			const comment = makeSelectedComment({
				comment_owner: {
					...makeSelectedComment().comment_owner,
					name: '',
				},
			});
			render(<CommentVideoModal {...defaultProps} selectedComment={comment} />);
			expect(screen.getByText('janesmith')).toBeInTheDocument();
		});

		it('renders avatar for the comment owner', () => {
			render(<CommentVideoModal {...defaultProps} />);
			expect(screen.getByTestId('avatar')).toBeInTheDocument();
		});

		it('renders video element with correct src', () => {
			const { container } = render(<CommentVideoModal {...defaultProps} />);
			const video = container.querySelector('video');
			expect(video).toBeInTheDocument();
			expect(video?.getAttribute('src')).toBe('http://example.com/video.mp4');
		});

		it('renders video with correct poster/thumbnail', () => {
			const { container } = render(<CommentVideoModal {...defaultProps} />);
			const video = container.querySelector('video');
			expect(video?.getAttribute('poster')).toBe('http://example.com/thumb.jpg');
		});

		it('renders without crashing when selectedComment is null', () => {
			render(
				<CommentVideoModal
					isOpen={true}
					setIsOpen={mockSetIsOpen}
					selectedComment={null}
				/>,
			);
			expect(screen.getByTestId('modal')).toBeInTheDocument();
		});

		it('calls setIsOpen when modal header close button is clicked', () => {
			render(<CommentVideoModal {...defaultProps} />);
			fireEvent.click(screen.getByTestId('close-modal'));
			expect(mockSetIsOpen).toHaveBeenCalledWith(false);
		});
	});

	// ─── Play/Pause controls ──────────────────────────────────────────────────
	describe('Play/Pause controls', () => {
		it('renders Play button when modal is not playing', () => {
			render(<CommentVideoModal {...defaultProps} />);
			expect(screen.getByText('Play')).toBeInTheDocument();
		});

		it('calls video.play() when Play button is clicked', () => {
			render(<CommentVideoModal {...defaultProps} />);
			fireEvent.click(screen.getByText('Play'));
			expect(HTMLVideoElement.prototype.play).toHaveBeenCalled();
		});

		it('hides Play button after clicking play (video is now playing)', () => {
			render(<CommentVideoModal {...defaultProps} />);
			fireEvent.click(screen.getByText('Play'));
			expect(screen.queryByText('Play')).not.toBeInTheDocument();
		});

		it('calls video.pause() when video area is clicked while playing', () => {
			const { container } = render(<CommentVideoModal {...defaultProps} />);
			// Start playing
			fireEvent.click(screen.getByText('Play'));
			// Click the video area to pause
			const videoArea = container.querySelector('.position-relative');
			if (videoArea) fireEvent.click(videoArea);
			expect(HTMLVideoElement.prototype.pause).toHaveBeenCalled();
		});

		it('shows Play button again after video ends', () => {
			const { container } = render(<CommentVideoModal {...defaultProps} />);
			fireEvent.click(screen.getByText('Play'));
			const video = container.querySelector('video');
			fireEvent.ended(video!);
			expect(screen.getByText('Play')).toBeInTheDocument();
		});
	});

	// ─── Mute controls ────────────────────────────────────────────────────────
	describe('Mute controls', () => {
		it('shows "Tap to unmute" button initially (video starts muted)', () => {
			render(<CommentVideoModal {...defaultProps} />);
			expect(screen.getByText('Tap to unmute')).toBeInTheDocument();
		});

		it('toggles to "Tap to mute" after clicking unmute button', () => {
			render(<CommentVideoModal {...defaultProps} />);
			fireEvent.click(screen.getByText('Tap to unmute'));
			expect(screen.getByText('Tap to mute')).toBeInTheDocument();
		});

		it('toggles back to "Tap to unmute" after clicking mute button', () => {
			render(<CommentVideoModal {...defaultProps} />);
			fireEvent.click(screen.getByText('Tap to unmute'));
			fireEvent.click(screen.getByText('Tap to mute'));
			expect(screen.getByText('Tap to unmute')).toBeInTheDocument();
		});

		it('mute button click does not trigger play/pause on the video', () => {
			render(<CommentVideoModal {...defaultProps} />);
			fireEvent.click(screen.getByText('Tap to unmute'));
			expect(HTMLVideoElement.prototype.play).not.toHaveBeenCalled();
			expect(HTMLVideoElement.prototype.pause).not.toHaveBeenCalled();
		});
	});

	// ─── Modal state reset ────────────────────────────────────────────────────
	describe('Modal state reset', () => {
		it('shows Play button when modal reopens (resets isPlaying)', () => {
			const { rerender } = render(<CommentVideoModal {...defaultProps} isOpen={false} />);
			rerender(<CommentVideoModal {...defaultProps} isOpen={true} />);
			expect(screen.getByText('Play')).toBeInTheDocument();
		});

		it('shows "Tap to unmute" when modal reopens (resets isMuted)', () => {
			const { rerender } = render(<CommentVideoModal {...defaultProps} isOpen={false} />);
			rerender(<CommentVideoModal {...defaultProps} isOpen={true} />);
			expect(screen.getByText('Tap to unmute')).toBeInTheDocument();
		});

		it('resets to muted state when modal reopens after being unmuted', () => {
			const { rerender } = render(<CommentVideoModal {...defaultProps} />);
			// Unmute first
			fireEvent.click(screen.getByText('Tap to unmute'));
			expect(screen.getByText('Tap to mute')).toBeInTheDocument();
			// Close and reopen modal
			rerender(<CommentVideoModal {...defaultProps} isOpen={false} />);
			rerender(<CommentVideoModal {...defaultProps} isOpen={true} />);
			// Should be back to muted
			expect(screen.getByText('Tap to unmute')).toBeInTheDocument();
		});
	});
});
