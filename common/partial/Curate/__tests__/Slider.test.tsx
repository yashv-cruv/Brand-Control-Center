import React from 'react';
import { act, render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

import ActivitySlider from '../Activity/Slider';

// ─── JSS mock ─────────────────────────────────────────────────────────────────
vi.mock('react-jss', () => ({
	__esModule: true,
	createUseStyles: () => () => ({
		sliderWrapper: '',
		slider: '',
		sliderInner: '',
		slide: '',
		title: '',
		description: '',
		dotsContainer: '',
		dot: '',
	}),
}));

// ─── Asset mocks ──────────────────────────────────────────────────────────────
vi.mock('@assets/img/clip-and-convert.png', () => ({ default: 'clip-and-convert.png' }));
vi.mock('@assets/img/repurpose-content.png', () => ({ default: 'repurpose-content.png' }));

// ─── next/link mock ───────────────────────────────────────────────────────────
vi.mock('next/link', () => ({
	__esModule: true,
	default: ({ href, children }: { href: string; children?: React.ReactNode }) => (
		<a href={href} data-testid='import-videos-link'>
			{children}
		</a>
	),
}));

// ─── Router hook mock ─────────────────────────────────────────────────────────
vi.mock('@hooks/useBrandRouter', () => ({
	__esModule: true,
	generatePath: (path: string) => path,
}));

// ─── Button mock ──────────────────────────────────────────────────────────────
vi.mock('@components/bootstrap/Button', () => ({
	__esModule: true,
	default: ({ children, icon, color }: any) => (
		<button data-testid='import-videos-btn' data-icon={icon} data-color={color}>
			{children}
		</button>
	),
}));

// ─── Menu mock ────────────────────────────────────────────────────────────────
vi.mock('../../../../menu', () => ({
	__esModule: true,
	dashboardPagesMenu: {
		curate: {
			subMenu: {
				importVideo: { path: '/curate/import-video' },
			},
		},
	},
}));

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('ActivitySlider', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	// ─── Initial render ────────────────────────────────────────────────────────
	describe('Initial render', () => {
		it('renders the "Clip and Convert" slide title', () => {
			render(<ActivitySlider />);
			expect(screen.getByText('Clip and Convert')).toBeInTheDocument();
		});

		it('renders the "Repurpose Content" slide title', () => {
			render(<ActivitySlider />);
			expect(screen.getByText('Repurpose Content')).toBeInTheDocument();
		});

		it('renders the Clip and Convert description', () => {
			render(<ActivitySlider />);
			expect(screen.getByText(/Turn longer videos into short clips/)).toBeInTheDocument();
		});

		it('renders the Repurpose Content description', () => {
			render(<ActivitySlider />);
			expect(
				screen.getByText(/Aggregate your branded content from all sources/),
			).toBeInTheDocument();
		});

		it('renders two video elements (one per slide)', () => {
			render(<ActivitySlider />);
			const videos = document.querySelectorAll('video');
			expect(videos).toHaveLength(2);
		});

		it('renders the Import Videos button', () => {
			render(<ActivitySlider />);
			expect(screen.getByTestId('import-videos-btn')).toBeInTheDocument();
			expect(screen.getByText('Import Videos')).toBeInTheDocument();
		});

		it('renders the Import Videos link wrapping the button', () => {
			render(<ActivitySlider />);
			expect(screen.getByTestId('import-videos-link')).toBeInTheDocument();
		});
	});

	// ─── Dot navigation ────────────────────────────────────────────────────────
	describe('Dot navigation', () => {
		it('renders two dot navigation buttons', () => {
			render(<ActivitySlider />);
			expect(screen.getByRole('button', { name: 'Go to slide 1' })).toBeInTheDocument();
			expect(screen.getByRole('button', { name: 'Go to slide 2' })).toBeInTheDocument();
		});

		it('first dot is active by default', () => {
			render(<ActivitySlider />);
			const firstDot = screen.getByRole('button', { name: 'Go to slide 1' });
			expect(firstDot.className).toContain('active');
		});

		it('second dot is not active by default', () => {
			render(<ActivitySlider />);
			const secondDot = screen.getByRole('button', { name: 'Go to slide 2' });
			expect(secondDot.className).not.toContain('active');
		});

		it('clicking the second dot makes it active', () => {
			render(<ActivitySlider />);
			const secondDot = screen.getByRole('button', { name: 'Go to slide 2' });
			fireEvent.click(secondDot);
			expect(secondDot.className).toContain('active');
		});

		it('clicking the second dot removes active from the first dot', () => {
			render(<ActivitySlider />);
			const firstDot = screen.getByRole('button', { name: 'Go to slide 1' });
			const secondDot = screen.getByRole('button', { name: 'Go to slide 2' });
			fireEvent.click(secondDot);
			expect(firstDot.className).not.toContain('active');
		});

		it('clicking first dot after second dot restores first as active', () => {
			render(<ActivitySlider />);
			const firstDot = screen.getByRole('button', { name: 'Go to slide 1' });
			const secondDot = screen.getByRole('button', { name: 'Go to slide 2' });
			fireEvent.click(secondDot);
			fireEvent.click(firstDot);
			expect(firstDot.className).toContain('active');
		});

		it('clicking active dot again keeps it active', () => {
			render(<ActivitySlider />);
			const firstDot = screen.getByRole('button', { name: 'Go to slide 1' });
			fireEvent.click(firstDot);
			expect(firstDot.className).toContain('active');
		});
	});

	// ─── Keyboard navigation ───────────────────────────────────────────────────
	describe('Keyboard navigation on dots', () => {
		it('pressing Enter on the second dot activates it', () => {
			render(<ActivitySlider />);
			const secondDot = screen.getByRole('button', { name: 'Go to slide 2' });
			fireEvent.keyDown(secondDot, { key: 'Enter' });
			expect(secondDot.className).toContain('active');
		});

		it('pressing Space on the second dot activates it', () => {
			render(<ActivitySlider />);
			const secondDot = screen.getByRole('button', { name: 'Go to slide 2' });
			fireEvent.keyDown(secondDot, { key: ' ' });
			expect(secondDot.className).toContain('active');
		});

		it('pressing Tab on the second dot does not activate it', () => {
			render(<ActivitySlider />);
			const firstDot = screen.getByRole('button', { name: 'Go to slide 1' });
			const secondDot = screen.getByRole('button', { name: 'Go to slide 2' });
			fireEvent.keyDown(secondDot, { key: 'Tab' });
			expect(firstDot.className).toContain('active');
			expect(secondDot.className).not.toContain('active');
		});

		it('pressing ArrowRight on the second dot does not activate it', () => {
			render(<ActivitySlider />);
			const secondDot = screen.getByRole('button', { name: 'Go to slide 2' });
			fireEvent.keyDown(secondDot, { key: 'ArrowRight' });
			expect(secondDot.className).not.toContain('active');
		});
	});

	// ─── Auto-rotation ─────────────────────────────────────────────────────────
	describe('Auto-rotation', () => {
		it('advances to the second slide after 10 seconds', () => {
			render(<ActivitySlider />);
			const secondDot = screen.getByRole('button', { name: 'Go to slide 2' });
			expect(secondDot.className).not.toContain('active');

			act(() => {
				vi.advanceTimersByTime(10000);
			});

			expect(secondDot.className).toContain('active');
		});

		it('wraps back to the first slide after both slides rotate', () => {
			render(<ActivitySlider />);
			const firstDot = screen.getByRole('button', { name: 'Go to slide 1' });
			const secondDot = screen.getByRole('button', { name: 'Go to slide 2' });

			act(() => {
				vi.advanceTimersByTime(10000); // slide 1 → slide 2
			});
			expect(secondDot.className).toContain('active');

			act(() => {
				vi.advanceTimersByTime(10000); // slide 2 → slide 1 (wrap)
			});
			expect(firstDot.className).toContain('active');
		});

		it('resets the auto-rotation timer when a dot is clicked', () => {
			render(<ActivitySlider />);
			const firstDot = screen.getByRole('button', { name: 'Go to slide 1' });
			const secondDot = screen.getByRole('button', { name: 'Go to slide 2' });

			// Advance 9 seconds then click the second dot (timer should reset)
			act(() => {
				vi.advanceTimersByTime(9000);
			});
			fireEvent.click(secondDot);

			// Advance 9 more seconds – should not have wrapped back yet
			act(() => {
				vi.advanceTimersByTime(9000);
			});
			expect(secondDot.className).toContain('active');
			expect(firstDot.className).not.toContain('active');
		});
	});

	// ─── Accessibility ─────────────────────────────────────────────────────────
	describe('Accessibility', () => {
		it('first dot has aria-label "Go to slide 1"', () => {
			render(<ActivitySlider />);
			expect(screen.getByRole('button', { name: 'Go to slide 1' })).toHaveAttribute(
				'aria-label',
				'Go to slide 1',
			);
		});

		it('second dot has aria-label "Go to slide 2"', () => {
			render(<ActivitySlider />);
			expect(screen.getByRole('button', { name: 'Go to slide 2' })).toHaveAttribute(
				'aria-label',
				'Go to slide 2',
			);
		});

		it('dots have tabIndex 0 for keyboard focus', () => {
			render(<ActivitySlider />);
			[
				screen.getByRole('button', { name: 'Go to slide 1' }),
				screen.getByRole('button', { name: 'Go to slide 2' }),
			].forEach((dot) => {
				expect(dot).toHaveAttribute('tabindex', '0');
			});
		});

		it('videos have muted property set for autoplay compliance', () => {
			render(<ActivitySlider />);
			document.querySelectorAll('video').forEach((video) => {
				// jsdom sets the muted DOM property (not HTML attribute) when React renders muted
				expect((video as HTMLVideoElement).muted).toBe(true);
			});
		});

		it('videos have autoPlay attribute', () => {
			render(<ActivitySlider />);
			document.querySelectorAll('video').forEach((video) => {
				expect(video).toHaveAttribute('autoplay');
			});
		});

		it('videos have loop attribute', () => {
			render(<ActivitySlider />);
			document.querySelectorAll('video').forEach((video) => {
				expect(video).toHaveAttribute('loop');
			});
		});
	});

	// ─── Import Videos button ──────────────────────────────────────────────────
	describe('Import Videos button', () => {
		it('Import Videos button has the Add icon', () => {
			render(<ActivitySlider />);
			expect(screen.getByTestId('import-videos-btn')).toHaveAttribute('data-icon', 'Add');
		});

		it('Import Videos button has info color', () => {
			render(<ActivitySlider />);
			expect(screen.getByTestId('import-videos-btn')).toHaveAttribute('data-color', 'info');
		});

		it('Import Videos link points to the importVideo menu path', () => {
			render(<ActivitySlider />);
			expect(screen.getByTestId('import-videos-link')).toHaveAttribute(
				'href',
				'/curate/import-video',
			);
		});
	});
});
