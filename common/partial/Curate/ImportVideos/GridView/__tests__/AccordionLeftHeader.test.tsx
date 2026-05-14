import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { SocialImportHeader, UploadHeader, ClipItHeader } from '../AccordionLeftHeader';

// ─── dayjs mock ───────────────────────────────────────────────────────────────
vi.mock('dayjs', () => {
	const mockDayjs = () => ({
		format: () => 'Jan 01, 2024, 10:00 AM',
	});
	mockDayjs.extend = vi.fn();
	return { __esModule: true, default: mockDayjs };
});

// ─── Icon mock ────────────────────────────────────────────────────────────────
vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon, className, size }: { icon?: string; className?: string; size?: string }) => (
		<span data-testid={`icon-${icon}`} className={className} data-size={size} />
	),
}));

// ─── Avatar mock ──────────────────────────────────────────────────────────────
vi.mock('@components/Avatar', () => ({
	__esModule: true,
	default: ({
		src,
		size,
		className,
	}: {
		src?: string;
		size?: number;
		className?: string;
		placeholder?: string;
		onError?: any;
	}) => <img data-testid='avatar' src={src} data-size={size} className={className} alt='' />,
}));

// ─── Utility mocks ────────────────────────────────────────────────────────────
vi.mock('@common/function/getWebpUrlForImage', () => ({
	__esModule: true,
	getWebpUrlForImage: (url: string) => url,
}));

vi.mock('@common/function/onImageError', () => ({
	__esModule: true,
	defaultImg: (type: string) => `/default-${type}.png`,
	onImageError: vi.fn(),
}));

vi.mock('@common/partial/DataLogs/getSource', () => ({
	__esModule: true,
	getSourceIconAndText: () => ({ icon: 'CloudUpload', text: 'Upload' }),
}));

// ─── HeaderWrapper mock — renders leftContent + exposes forwarded props ───────
vi.mock('../AccordionHeaderWrapper', () => ({
	__esModule: true,
	HeaderWrapper: ({
		label,
		leftContent,
		videosCount,
		isFailed,
		isViewed,
		isOpen,
		status,
		onToggle,
		onRetry,
	}: any) => (
		<div
			data-testid='header-wrapper'
			data-label={label}
			data-videos-count={videosCount}
			data-is-failed={String(isFailed)}
			data-is-viewed={String(isViewed)}
			data-is-open={String(isOpen)}
			data-status={status}>
			{leftContent}
			<button data-testid='toggle-btn' onClick={onToggle}>
				Toggle
			</button>
			<button data-testid='retry-btn' onClick={onRetry}>
				Retry
			</button>
		</div>
	),
}));

// ─── Shared mock fns ──────────────────────────────────────────────────────────
const mockOnToggle = vi.fn();
const mockOnRetry = vi.fn();

const makeSection = (overrides: Record<string, any> = {}) =>
	({
		task_id: 'task-1',
		name: 'My Video',
		url: 'https://example.com/video',
		task_name: 'uploads_file',
		source: 'url' as const,
		status: 'completed',
		created_at: '2024-01-01T10:00:00Z',
		total_count: 5,
		approved_count: 5,
		note: null,
		is_viewed: true,
		thumbnail: 'https://example.com/thumb.jpg',
		source_brand: {
			brand_id: 1,
			name: 'Acme Corp',
			logo: 'https://example.com/logo.png',
			subdomain: 'acme',
			nickname: 'acmecorp',
		},
		social_count: 2,
		...overrides,
	}) as any;

const baseProps = {
	status: 'pending',
	isOpen: false,
	onToggle: mockOnToggle,
	onRetry: mockOnRetry,
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('AccordionLeftHeader', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	// ─── SocialImportHeader ───────────────────────────────────────────────────
	describe('SocialImportHeader', () => {
		it('renders avatar with brand logo', () => {
			render(<SocialImportHeader section={makeSection()} {...baseProps} />);
			expect(screen.getByTestId('avatar')).toBeInTheDocument();
		});

		it('renders brand name', () => {
			render(<SocialImportHeader section={makeSection()} {...baseProps} />);
			expect(screen.getByText('Acme Corp')).toBeInTheDocument();
		});

		it('renders @nickname for the brand', () => {
			render(<SocialImportHeader section={makeSection()} {...baseProps} />);
			expect(screen.getByText('@acmecorp')).toBeInTheDocument();
		});

		it('does not render @nickname when nickname is absent', () => {
			const section = makeSection();
			section.source_brand.nickname = '';
			render(<SocialImportHeader section={section} {...baseProps} />);
			expect(screen.queryByText(/@/)).not.toBeInTheDocument();
		});

		it('renders formatted date string', () => {
			render(<SocialImportHeader section={makeSection()} {...baseProps} />);
			expect(screen.getByText('Jan 01, 2024, 10:00 AM')).toBeInTheDocument();
		});

		it('passes "Social Import" as label to HeaderWrapper', () => {
			render(<SocialImportHeader section={makeSection()} {...baseProps} />);
			expect(screen.getByTestId('header-wrapper')).toHaveAttribute(
				'data-label',
				'Social Import',
			);
		});

		it('passes total_count as videosCount to HeaderWrapper', () => {
			render(<SocialImportHeader section={makeSection({ total_count: 7 })} {...baseProps} />);
			expect(screen.getByTestId('header-wrapper')).toHaveAttribute('data-videos-count', '7');
		});

		it('passes isFailed=true when section status is "failed"', () => {
			render(
				<SocialImportHeader section={makeSection({ status: 'failed' })} {...baseProps} />,
			);
			expect(screen.getByTestId('header-wrapper')).toHaveAttribute('data-is-failed', 'true');
		});

		it('passes isFailed=false when section status is not "failed"', () => {
			render(<SocialImportHeader section={makeSection()} {...baseProps} />);
			expect(screen.getByTestId('header-wrapper')).toHaveAttribute('data-is-failed', 'false');
		});

		it('calls onToggle when toggle button is clicked', () => {
			render(<SocialImportHeader section={makeSection()} {...baseProps} />);
			screen.getByTestId('toggle-btn').click();
			expect(mockOnToggle).toHaveBeenCalledOnce();
		});

		it('calls onRetry when retry button is clicked', () => {
			render(<SocialImportHeader section={makeSection()} {...baseProps} />);
			screen.getByTestId('retry-btn').click();
			expect(mockOnRetry).toHaveBeenCalledOnce();
		});
	});

	// ─── UploadHeader ─────────────────────────────────────────────────────────
	describe('UploadHeader', () => {
		it('renders thumbnail image', () => {
			render(<UploadHeader section={makeSection()} {...baseProps} />);
			const img = screen.getByAltText('community-banner');
			expect(img).toBeInTheDocument();
		});

		it('renders the section name', () => {
			render(<UploadHeader section={makeSection({ name: 'My Upload' })} {...baseProps} />);
			expect(screen.getByText('My Upload')).toBeInTheDocument();
		});

		it('renders formatted date string', () => {
			render(<UploadHeader section={makeSection()} {...baseProps} />);
			expect(screen.getByText('Jan 01, 2024, 10:00 AM')).toBeInTheDocument();
		});

		it('renders source icon when section has a source', () => {
			render(<UploadHeader section={makeSection({ source: 'url' })} {...baseProps} />);
			expect(screen.getByTestId('icon-CloudUpload')).toBeInTheDocument();
		});

		it('does not render source icon when source is absent', () => {
			render(<UploadHeader section={makeSection({ source: '' })} {...baseProps} />);
			expect(screen.queryByTestId('icon-CloudUpload')).not.toBeInTheDocument();
		});

		it('passes "Direct Import" as label to HeaderWrapper', () => {
			render(<UploadHeader section={makeSection()} {...baseProps} />);
			expect(screen.getByTestId('header-wrapper')).toHaveAttribute(
				'data-label',
				'Direct Import',
			);
		});

		it('passes isFailed=true when section status is "failed"', () => {
			render(<UploadHeader section={makeSection({ status: 'failed' })} {...baseProps} />);
			expect(screen.getByTestId('header-wrapper')).toHaveAttribute('data-is-failed', 'true');
		});

		it('calls onToggle when toggle button is clicked', () => {
			render(<UploadHeader section={makeSection()} {...baseProps} />);
			screen.getByTestId('toggle-btn').click();
			expect(mockOnToggle).toHaveBeenCalledOnce();
		});

		it('calls onRetry when retry button is clicked', () => {
			render(<UploadHeader section={makeSection()} {...baseProps} />);
			screen.getByTestId('retry-btn').click();
			expect(mockOnRetry).toHaveBeenCalledOnce();
		});
	});

	// ─── ClipItHeader ─────────────────────────────────────────────────────────
	describe('ClipItHeader', () => {
		it('renders thumbnail image', () => {
			render(<ClipItHeader section={makeSection()} {...baseProps} />);
			expect(screen.getByAltText('community-banner')).toBeInTheDocument();
		});

		it('renders the section URL', () => {
			render(
				<ClipItHeader
					section={makeSection({ url: 'https://example.com/clip' })}
					{...baseProps}
				/>,
			);
			expect(screen.getByText('https://example.com/clip')).toBeInTheDocument();
		});

		it('renders formatted date string', () => {
			render(<ClipItHeader section={makeSection()} {...baseProps} />);
			expect(screen.getByText('Jan 01, 2024, 10:00 AM')).toBeInTheDocument();
		});

		it('renders source icon when section has a source', () => {
			render(<ClipItHeader section={makeSection({ source: 'url' })} {...baseProps} />);
			expect(screen.getByTestId('icon-CloudUpload')).toBeInTheDocument();
		});

		it('does not render source icon when source is absent', () => {
			render(<ClipItHeader section={makeSection({ source: '' })} {...baseProps} />);
			expect(screen.queryByTestId('icon-CloudUpload')).not.toBeInTheDocument();
		});

		it('passes "Clip it" as label to HeaderWrapper', () => {
			render(<ClipItHeader section={makeSection()} {...baseProps} />);
			expect(screen.getByTestId('header-wrapper')).toHaveAttribute('data-label', 'Clip it');
		});

		it('passes isFailed=true when section status is "failed"', () => {
			render(<ClipItHeader section={makeSection({ status: 'failed' })} {...baseProps} />);
			expect(screen.getByTestId('header-wrapper')).toHaveAttribute('data-is-failed', 'true');
		});

		it('calls onToggle when toggle button is clicked', () => {
			render(<ClipItHeader section={makeSection()} {...baseProps} />);
			screen.getByTestId('toggle-btn').click();
			expect(mockOnToggle).toHaveBeenCalledOnce();
		});

		it('calls onRetry when retry button is clicked', () => {
			render(<ClipItHeader section={makeSection()} {...baseProps} />);
			screen.getByTestId('retry-btn').click();
			expect(mockOnRetry).toHaveBeenCalledOnce();
		});
	});
});
