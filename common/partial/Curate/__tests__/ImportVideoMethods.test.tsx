import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { useRouter } from 'next/router';

import ImportVideoMethods from '../ImportVideoMethods';

// ─── JSS mock ─────────────────────────────────────────────────────────────────
vi.mock('react-jss', () => ({
	__esModule: true,
	createUseStyles: () => () => ({ iconBox: '', cardBody: '', cardHover: '' }),
}));

// ─── Router helper mock ───────────────────────────────────────────────────────
vi.mock('@hooks/useBrandRouter', () => ({
	__esModule: true,
	generatePath: (path: string) => path,
}));

// ─── Menu mock ────────────────────────────────────────────────────────────────
vi.mock('../../../../menu', () => ({
	__esModule: true,
	dashboardPagesMenu: {
		curate: {
			path: '/curate',
			subMenu: {
				socialImport: { path: '/curate/social-import' },
				upload: { path: '/curate/upload' },
				clipIt: { path: '/curate/clip-it' },
			},
		},
	},
}));

// ─── Bootstrap component mocks ────────────────────────────────────────────────
vi.mock('@components/bootstrap/Card', () => ({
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
		<div data-testid='import-card' onClick={onClick} className={className}>
			{children}
		</div>
	),
	CardBody: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid='import-card-body'>{children}</div>
	),
}));

vi.mock('@components/icon/Icon', () => ({
	__esModule: true,
	default: ({ icon, className }: { icon?: string; className?: string }) => (
		<span data-testid={`icon-${icon}`} className={className} />
	),
}));

// ─── Shared mock push ─────────────────────────────────────────────────────────
const mockPush = vi.fn();

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ImportVideoMethods', () => {
	beforeEach(() => {
		vi.clearAllMocks();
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

	// ─── Initial render ────────────────────────────────────────────────────────
	describe('Initial render', () => {
		it('renders three import method cards', () => {
			render(<ImportVideoMethods qCommunityId='' qGroupId='' />);
			expect(screen.getAllByTestId('import-card')).toHaveLength(3);
		});

		it('renders the Social Import card title', () => {
			render(<ImportVideoMethods qCommunityId='' qGroupId='' />);
			expect(screen.getByText('Social Import')).toBeInTheDocument();
		});

		it('renders the Direct Import card title', () => {
			render(<ImportVideoMethods qCommunityId='' qGroupId='' />);
			expect(screen.getByText('Direct Import')).toBeInTheDocument();
		});

		it('renders the Clip it card title', () => {
			render(<ImportVideoMethods qCommunityId='' qGroupId='' />);
			expect(screen.getByText('Clip it')).toBeInTheDocument();
		});

		it('renders the Social Import description', () => {
			render(<ImportVideoMethods qCommunityId='' qGroupId='' />);
			expect(screen.getByText('Fetch videos from your social handles')).toBeInTheDocument();
		});

		it('renders the Direct Import description', () => {
			render(<ImportVideoMethods qCommunityId='' qGroupId='' />);
			expect(screen.getByText('Drop a link or upload from any source')).toBeInTheDocument();
		});

		it('renders the Clip it description', () => {
			render(<ImportVideoMethods qCommunityId='' qGroupId='' />);
			expect(screen.getByText('Viral clips from long form video')).toBeInTheDocument();
		});

		it('renders an icon for each card', () => {
			render(<ImportVideoMethods qCommunityId='' qGroupId='' />);
			expect(screen.getByTestId('icon-ImportantDevices')).toBeInTheDocument();
			expect(screen.getByTestId('icon-CloudUpload')).toBeInTheDocument();
			expect(screen.getByTestId('icon-ContentCut')).toBeInTheDocument();
		});
	});

	// ─── Navigation – no query params ─────────────────────────────────────────
	describe('Navigation without community or group IDs', () => {
		it('navigates to the social import path when Social Import card is clicked', () => {
			render(<ImportVideoMethods qCommunityId='' qGroupId='' />);
			const [socialCard] = screen.getAllByTestId('import-card');
			fireEvent.click(socialCard);
			expect(mockPush).toHaveBeenCalledWith('/curate/social-import');
		});

		it('navigates to the upload path when Direct Import card is clicked', () => {
			render(<ImportVideoMethods qCommunityId='' qGroupId='' />);
			const [, directCard] = screen.getAllByTestId('import-card');
			fireEvent.click(directCard);
			expect(mockPush).toHaveBeenCalledWith('/curate/upload');
		});

		it('navigates to the clip-it path when Clip it card is clicked', () => {
			render(<ImportVideoMethods qCommunityId='' qGroupId='' />);
			const [, , clipCard] = screen.getAllByTestId('import-card');
			fireEvent.click(clipCard);
			expect(mockPush).toHaveBeenCalledWith('/curate/clip-it');
		});
	});

	// ─── Navigation – with query params ───────────────────────────────────────
	describe('Navigation with community ID', () => {
		it('appends communityId query param to the path', () => {
			render(<ImportVideoMethods qCommunityId='comm-123' qGroupId='' />);
			const [socialCard] = screen.getAllByTestId('import-card');
			fireEvent.click(socialCard);
			expect(mockPush).toHaveBeenCalledWith('/curate/social-import?communityId=comm-123');
		});

		it('appends groupId query param to the path when provided', () => {
			render(<ImportVideoMethods qCommunityId='comm-123' qGroupId='grp-456' />);
			const [socialCard] = screen.getAllByTestId('import-card');
			fireEvent.click(socialCard);
			expect(mockPush).toHaveBeenCalledWith(
				'/curate/social-import?communityId=comm-123&groupId=grp-456',
			);
		});

		it('appends only groupId when communityId is empty', () => {
			render(<ImportVideoMethods qCommunityId='' qGroupId='grp-456' />);
			const [socialCard] = screen.getAllByTestId('import-card');
			fireEvent.click(socialCard);
			expect(mockPush).toHaveBeenCalledWith('/curate/social-import?groupId=grp-456');
		});

		it('does not append empty params to the URL', () => {
			render(<ImportVideoMethods qCommunityId='' qGroupId='' />);
			const [socialCard] = screen.getAllByTestId('import-card');
			fireEvent.click(socialCard);
			const call = mockPush.mock.calls[0][0] as string;
			expect(call).not.toContain('communityId');
			expect(call).not.toContain('groupId');
		});
	});

	// ─── Navigation – communityId + groupId for all cards ─────────────────────
	describe('All cards respect communityId and groupId params', () => {
		it('Direct Import card appends communityId and groupId', () => {
			render(<ImportVideoMethods qCommunityId='comm-1' qGroupId='grp-1' />);
			const [, directCard] = screen.getAllByTestId('import-card');
			fireEvent.click(directCard);
			expect(mockPush).toHaveBeenCalledWith(
				'/curate/upload?communityId=comm-1&groupId=grp-1',
			);
		});

		it('Clip it card appends communityId and groupId', () => {
			render(<ImportVideoMethods qCommunityId='comm-1' qGroupId='grp-1' />);
			const [, , clipCard] = screen.getAllByTestId('import-card');
			fireEvent.click(clipCard);
			expect(mockPush).toHaveBeenCalledWith(
				'/curate/clip-it?communityId=comm-1&groupId=grp-1',
			);
		});
	});
});
