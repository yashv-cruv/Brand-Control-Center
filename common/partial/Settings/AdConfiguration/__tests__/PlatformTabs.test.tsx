import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import PlatformTabs, { PLATFORMS } from '../PlatformTabs';

// ─── Mocks ────────────────────────────────────────────────────────────────────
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

// SVG asset imports used by PlatformTabs
vi.mock('@assets/icons/embed.svg', () => ({ default: 'embed.svg' }));
vi.mock('@assets/icons/ios.svg', () => ({ default: 'ios.svg' }));
vi.mock('@assets/icons/android.svg', () => ({ default: 'android.svg' }));
vi.mock('@assets/icons/mobile-web.svg', () => ({ default: 'mobile-web.svg' }));

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('PlatformTabs', () => {
	const onTabChange = vi.fn();

	describe('PLATFORMS constant', () => {
		it('exports all four platform entries', () => {
			expect(PLATFORMS).toHaveLength(4);
		});

		it('includes web, mobileweb, ios, android', () => {
			const ids = PLATFORMS.map((p) => p.id);
			expect(ids).toContain('web');
			expect(ids).toContain('mobileweb');
			expect(ids).toContain('ios');
			expect(ids).toContain('android');
		});

		it('every platform has a label and renderIcon function', () => {
			PLATFORMS.forEach((platform) => {
				expect(platform.label).toBeTruthy();
				expect(typeof platform.renderIcon).toBe('function');
			});
		});
	});

	describe('Rendering', () => {
		it('renders all four platform tab buttons', () => {
			render(<PlatformTabs activeTab='web' onTabChange={onTabChange} />);

			expect(screen.getByText('Web')).toBeInTheDocument();
			expect(screen.getByText('Mobile Web')).toBeInTheDocument();
			expect(screen.getByText('iOS')).toBeInTheDocument();
			expect(screen.getByText('Android')).toBeInTheDocument();
		});

		it('renders platform icons', () => {
			render(<PlatformTabs activeTab='web' onTabChange={onTabChange} />);
			const images = screen.getAllByRole('img');
			expect(images).toHaveLength(4);
		});
	});

	describe('Active tab highlighting', () => {
		it('applies "active" class to the active tab button', () => {
			render(<PlatformTabs activeTab='ios' onTabChange={onTabChange} />);

			const iosButton = screen.getByText('iOS').closest('button')!;
			expect(iosButton.className).toContain('active');
		});

		it('does not apply "active" class to inactive tab buttons', () => {
			render(<PlatformTabs activeTab='web' onTabChange={onTabChange} />);

			const mobileWebButton = screen.getByText('Mobile Web').closest('button')!;
			expect(mobileWebButton.className).not.toContain('active');
		});
	});

	describe('Tab click interaction', () => {
		it('calls onTabChange with the clicked platform id', () => {
			const handler = vi.fn();
			render(<PlatformTabs activeTab='web' onTabChange={handler} />);

			fireEvent.click(screen.getByText('Android'));

			expect(handler).toHaveBeenCalledWith('android');
		});

		it('calls onTabChange with "mobileweb" when Mobile Web is clicked', () => {
			const handler = vi.fn();
			render(<PlatformTabs activeTab='web' onTabChange={handler} />);

			fireEvent.click(screen.getByText('Mobile Web'));

			expect(handler).toHaveBeenCalledWith('mobileweb');
		});

		it('calls onTabChange with "ios" when iOS is clicked', () => {
			const handler = vi.fn();
			render(<PlatformTabs activeTab='web' onTabChange={handler} />);

			fireEvent.click(screen.getByText('iOS'));

			expect(handler).toHaveBeenCalledWith('ios');
		});
	});
});
