import React from 'react';
import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// Cleanup after each test
afterEach(() => {
	cleanup();
});

// Mock next/image
vi.mock('next/image', () => ({
	__esModule: true,
	// eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
	default: (props: any) => React.createElement('img', props),
}));

// Mock next/router
vi.mock('next/router', () => ({
	useRouter: vi.fn(() => ({
		route: '/',
		pathname: '/',
		query: {},
		asPath: '/',
		push: vi.fn(),
		replace: vi.fn(),
		reload: vi.fn(),
		back: vi.fn(),
		prefetch: vi.fn(),
		beforePopState: vi.fn(),
		events: {
			on: vi.fn(),
			off: vi.fn(),
			emit: vi.fn(),
		},
		isFallback: false,
		isLocaleDomain: false,
		isReady: true,
		isPreview: false,
	})),
}));

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
	writable: true,
	value: vi.fn().mockImplementation((query) => ({
		matches: false,
		media: query,
		onchange: null,
		addListener: vi.fn(),
		removeListener: vi.fn(),
		addEventListener: vi.fn(),
		removeEventListener: vi.fn(),
		dispatchEvent: vi.fn(),
	})),
});

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
	constructor() {}
	disconnect() {}
	observe() {}
	takeRecords() {
		return [];
	}
	unobserve() {}
} as any;

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
	constructor() {}
	disconnect() {}
	observe() {}
	unobserve() {}
} as any;
