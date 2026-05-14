import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
	plugins: [react()],
	test: {
		environment: 'jsdom',
		globals: true,
		setupFiles: ['./vitest.setup.tsx'],
		css: true,
		coverage: {
			provider: 'v8',
			reporter: ['text', 'json', 'html', 'lcov'],
			exclude: [
				'node_modules/',
				'packages/',
				'dist/',
				'.next/',
				'coverage/',
				'**/*.d.ts',
				'**/*.config.*',
				'**/mockData/**',
				'**/__tests__/**',
			],
			thresholds: {
				lines: 70,
				functions: 70,
				branches: 70,
				statements: 70,
			},
		},
		include: [
			'**/__tests__/**/*.{test,spec}.{js,jsx,ts,tsx}',
			'**/*.{test,spec}.{js,jsx,ts,tsx}',
		],
		exclude: [
			'node_modules',
			'packages',
			'dist',
			'.next',
			'coverage',
			'**/*.security.test.{js,jsx,ts,tsx}',
		],
	},
	resolve: {
		alias: {
			'@': path.resolve(__dirname, './'),
			'@components': path.resolve(__dirname, './components'),
			'@common': path.resolve(__dirname, './common'),
			'@lib': path.resolve(__dirname, './lib'),
			'@assets': path.resolve(__dirname, './assets'),
			'@hooks': path.resolve(__dirname, './hooks'),
			'@helpers': path.resolve(__dirname, './helpers'),
			'@context': path.resolve(__dirname, './context'),
			'@config': path.resolve(__dirname, './config'),
			'@type': path.resolve(__dirname, './type'),
			'@types': path.resolve(__dirname, './types'),
			'@providers': path.resolve(__dirname, './providers'),
			'@routes': path.resolve(__dirname, './routes'),
			'@styles': path.resolve(__dirname, './styles'),
			'@layout': path.resolve(__dirname, './layout'),
			'@pages': path.resolve(__dirname, './pages'),
		},
	},
});
