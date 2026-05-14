import React, { useEffect, useMemo, useState } from 'react';
import type { Preview, Decorator } from '@storybook/react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import ThemeContext, { IThemeContextProps } from '../context/themeContext';
import { setAuthTokenInApiObject } from '../lib/axios-middleware';
import '../styles/styles.scss';

dayjs.extend(relativeTime);

// Bootstrap axios with auth token at module load time (before any story renders)
const STORYBOOK_AUTH_TOKEN = process.env.STORYBOOK_AUTH_TOKEN ?? '';

if (STORYBOOK_AUTH_TOKEN) {
	// Strip "Bearer " prefix — setAuthTokenInApiObject adds it internally
	const token = STORYBOOK_AUTH_TOKEN.replace(/^Bearer\s+/i, '');
	setAuthTokenInApiObject(token);
}

const buildThemeValue = (
	darkModeStatus: boolean,
	setDarkModeStatus: (v: boolean) => void,
): IThemeContextProps => ({
	darkModeStatus,
	setDarkModeStatus: setDarkModeStatus as IThemeContextProps['setDarkModeStatus'],
	fullScreenStatus: false,
	setFullScreenStatus: () => {},
	asideStatus: true,
	setAsideStatus: () => {},
	leftMenuStatus: false,
	setLeftMenuStatus: () => {},
	rightMenuStatus: false,
	setRightMenuStatus: () => {},
	rightPanel: false,
	setRightPanel: () => {},
	mobileDesign: false,
});

const withTheme: Decorator = (Story, context) => {
	const initialDark = context.globals.theme === 'dark';
	const [darkModeStatus, setDarkModeStatus] = useState(initialDark);

	useEffect(() => {
		setDarkModeStatus(context.globals.theme === 'dark');
	}, [context.globals.theme]);

	const value = useMemo(
		() => buildThemeValue(darkModeStatus, setDarkModeStatus),
		[darkModeStatus],
	);

	return (
		<ThemeContext.Provider value={value}>
			<div
				data-theme={darkModeStatus ? 'dark' : 'light'}
				style={{
					padding: '1.5rem',
					background: darkModeStatus ? '#212529' : '#ffffff',
					color: darkModeStatus ? '#ffffff' : '#212529',
					minHeight: '100vh',
				}}>
				<Story />
			</div>
		</ThemeContext.Provider>
	);
};

const preview: Preview = {
	tags: ['autodocs'],
	decorators: [withTheme],
	globalTypes: {
		theme: {
			name: 'Theme',
			description: 'Light/dark mode (mocks ThemeContext.darkModeStatus)',
			defaultValue: 'light',
			toolbar: {
				icon: 'paintbrush',
				items: [
					{ value: 'light', title: 'Light', icon: 'sun' },
					{ value: 'dark', title: 'Dark', icon: 'moon' },
				],
				dynamicTitle: true,
			},
		},
	},
	parameters: {
		layout: 'centered',
		controls: {
			matchers: {
				color: /(background|color)$/i,
				date: /Date$/i,
			},
		},
		options: {
			storySort: {
				order: [
					'UI',
					['Bootstrap', 'Forms', 'Icon'],
					'Components',
					['Common', 'Forms', 'Feature'],
				],
			},
		},
	},
};

export default preview;
