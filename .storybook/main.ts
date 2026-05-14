import type { StorybookConfig } from '@storybook/react-vite';
import path from 'path';
import { loadEnv } from 'vite';

const config: StorybookConfig = {
	stories: ['../stories/**/*.mdx', '../stories/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
	addons: ['@storybook/addon-essentials', '@storybook/addon-a11y'],
	framework: {
		name: '@storybook/react-vite',
		options: {},
	},
	docs: {
		autodocs: 'tag',
	},
	async viteFinal(config) {
		const { mergeConfig, loadEnv } = await import('vite');
		const env = loadEnv('development', path.resolve(__dirname, '..'), 'NEXT_PUBLIC_');
		const processEnvDefine = Object.fromEntries(
			Object.entries(env).map(([key, val]) => [`process.env.${key}`, JSON.stringify(val)]),
		);
		return mergeConfig(config, {
			define: {
				...processEnvDefine,
				'process.env.NEXT_PUBLIC_API_URL': JSON.stringify(env.NEXT_PUBLIC_API_URL ?? ''),
				'process.env.STORYBOOK_AUTH_TOKEN': JSON.stringify(env.STORYBOOK_AUTH_TOKEN ?? ''),
			},
			esbuild: {
				// Use automatic JSX runtime — no need to import React in every file
				jsx: 'automatic',
			},
			resolve: {
				alias: {
					// Next.js mocks
					'next/head': path.resolve(__dirname, './mocks/next-head.tsx'),
					'next/link': path.resolve(__dirname, './mocks/next-link.tsx'),
					'next/router': path.resolve(__dirname, './mocks/next-router.ts'),
					'next/image': path.resolve(__dirname, './mocks/next-image.tsx'),
					'next/navigation': path.resolve(__dirname, './mocks/next-navigation.ts'),
					'next/dynamic': path.resolve(__dirname, './mocks/next-dynamic.tsx'),
					// Node built-ins not available in browser
					crypto: path.resolve(__dirname, './mocks/crypto-stub.ts'),
					// cropperjs not installed — stub its CSS
					'cropperjs/dist/cropper.css': path.resolve(
						__dirname,
						'./mocks/cropper-css-stub.css',
					),
					// Project path aliases (mirror tsconfig.json)
					'@assets': path.resolve(__dirname, '../assets'),
					'@common': path.resolve(__dirname, '../common'),
					'@components': path.resolve(__dirname, '../components'),
					'@layout': path.resolve(__dirname, '../layout'),
					'@lib': path.resolve(__dirname, '../lib'),
					'@type': path.resolve(__dirname, '../type'),
					'@styles': path.resolve(__dirname, '../styles'),
					'@providers': path.resolve(__dirname, '../providers'),
					'@hooks': path.resolve(__dirname, '../hooks'),
				},
			},
		});
	},
};

export default config;
