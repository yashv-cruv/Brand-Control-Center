import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';

vi.mock('@common/data/externalLinks', () => ({
	EXTERNAL_LINKS: {
		SOCIAL: {
			YOUTUBE: 'https://youtube.com',
			INSTAGRAM: 'https://instagram.com',
			TIKTOK: 'https://tiktok.com',
		},
	},
}));

vi.mock('@components/icon/svg-icons', () => ({
	CustomYoutube: ({ className }: any) => (
		<span data-testid='icon-youtube' className={className} />
	),
	CustomInstagram: ({ className }: any) => (
		<span data-testid='icon-instagram' className={className} />
	),
	CustomTiktok: ({ className }: any) => <span data-testid='icon-tiktok' className={className} />,
}));

import { staticSocialMedia, getIconAndUrlByPlatform } from '../SocialComponent';

// ─── staticSocialMedia ────────────────────────────────────────────────────────
describe('staticSocialMedia', () => {
	it('exports an array of 3 platform entries', () => {
		expect(staticSocialMedia).toHaveLength(3);
	});

	it('contains youtube, instagram, and tiktok entries', () => {
		const ids = staticSocialMedia.map((s) => s.id);
		expect(ids).toContain('youtube');
		expect(ids).toContain('instagram');
		expect(ids).toContain('tiktok');
	});

	it('every entry has id, icon, and urlTemplate properties', () => {
		staticSocialMedia.forEach((s) => {
			expect(s).toHaveProperty('id');
			expect(s).toHaveProperty('icon');
			expect(s).toHaveProperty('urlTemplate');
		});
	});

	it('youtube urlTemplate uses @{username} pattern', () => {
		const yt = staticSocialMedia.find((s) => s.id === 'youtube');
		expect(yt?.urlTemplate).toContain('/@{username}');
	});

	it('instagram urlTemplate uses /{username} pattern', () => {
		const ig = staticSocialMedia.find((s) => s.id === 'instagram');
		expect(ig?.urlTemplate).toContain('/{username}');
	});

	it('tiktok urlTemplate uses @{username} pattern', () => {
		const tt = staticSocialMedia.find((s) => s.id === 'tiktok');
		expect(tt?.urlTemplate).toContain('/@{username}');
	});

	it('urlTemplate strings contain the base URL for each platform', () => {
		const yt = staticSocialMedia.find((s) => s.id === 'youtube');
		const ig = staticSocialMedia.find((s) => s.id === 'instagram');
		const tt = staticSocialMedia.find((s) => s.id === 'tiktok');
		expect(yt?.urlTemplate).toContain('youtube.com');
		expect(ig?.urlTemplate).toContain('instagram.com');
		expect(tt?.urlTemplate).toContain('tiktok.com');
	});

	it('all ids are unique', () => {
		const ids = staticSocialMedia.map((s) => s.id);
		expect(new Set(ids).size).toBe(ids.length);
	});
});

// ─── getIconAndUrlByPlatform ──────────────────────────────────────────────────
describe('getIconAndUrlByPlatform', () => {
	it('returns null for an unrecognised platform', () => {
		expect(getIconAndUrlByPlatform('facebook', 'handle')).toBeNull();
	});

	it('returns null for empty string platform', () => {
		expect(getIconAndUrlByPlatform('', 'handle')).toBeNull();
	});

	it('renders the youtube icon for youtube platform', () => {
		render(<>{getIconAndUrlByPlatform('youtube', 'testuser')}</>);
		expect(screen.getByTestId('icon-youtube')).toBeInTheDocument();
	});

	it('renders the instagram icon for instagram platform', () => {
		render(<>{getIconAndUrlByPlatform('instagram', 'testuser')}</>);
		expect(screen.getByTestId('icon-instagram')).toBeInTheDocument();
	});

	it('renders the tiktok icon for tiktok platform', () => {
		render(<>{getIconAndUrlByPlatform('tiktok', 'testuser')}</>);
		expect(screen.getByTestId('icon-tiktok')).toBeInTheDocument();
	});

	it('replaces {username} with the provided handle in the rendered URL', () => {
		const { container } = render(<>{getIconAndUrlByPlatform('youtube', 'myhandle')}</>);
		expect(container.textContent).toContain('myhandle');
	});

	it('does not leave the literal {username} placeholder in the URL', () => {
		const { container } = render(<>{getIconAndUrlByPlatform('instagram', 'realuser')}</>);
		expect(container.textContent).not.toContain('{username}');
	});

	it('constructs correct youtube URL with @ prefix', () => {
		const { container } = render(<>{getIconAndUrlByPlatform('youtube', 'channelname')}</>);
		expect(container.textContent).toContain('@channelname');
	});

	it('constructs correct tiktok URL with @ prefix', () => {
		const { container } = render(<>{getIconAndUrlByPlatform('tiktok', 'tikuser')}</>);
		expect(container.textContent).toContain('@tikuser');
	});

	it('constructs instagram URL without @ prefix', () => {
		const { container } = render(<>{getIconAndUrlByPlatform('instagram', 'iguser')}</>);
		expect(container.textContent).toContain('iguser');
		expect(container.textContent).not.toContain('@iguser');
	});

	it('returns a non-null value for each known platform', () => {
		['youtube', 'instagram', 'tiktok'].forEach((platform) => {
			expect(getIconAndUrlByPlatform(platform, 'handle')).not.toBeNull();
		});
	});
});
